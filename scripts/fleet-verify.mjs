// Local fleet verification harness.
//
// This module is intentionally local-only: it adds no GitHub Actions jobs and
// its expensive lanes run in disposable copies of product repositories. The
// fast `static` mode is suitable for the root test suite. `presentation` is an
// explicit online audit against GitHub's public API. `deep` runs product-native
// verification lanes such as lower-dependency probes, coverage measurement, and
// WebAssembly smoke compilation.
//
//   node scripts/fleet-verify.mjs static
//   node scripts/fleet-verify.mjs presentation
//   node scripts/fleet-verify.mjs deep --product uni_color_model --lanes baseline,coverage,wasm
//
// test-adjacency: covered by test/fleet-verify.test.mjs.

import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { spawnSync } from "node:child_process";
import { parse as parseYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const CATALOG_PATH = "system/products-catalog.yaml";
const CONTROLLED_SCHEMA = "warpgogol/products-catalog@1";
const RELEASES_LEDGER_PATH = "system/products-releases.generated.yaml";
const LOWER_DEPS_DIAGNOSTICS_SCHEMA = "warpgogol/fleet-verify-lower-deps-diagnostics@1";

// WebAssembly smoke compilation is a deliberate product capability, not a
// fleet-wide requirement. Each policy entry is a curated probe under
// system/wasm-probes that exercises a real public API path; an import-only
// probe is invalid because tree shaking can erase even dart:io imports.
const WASM_PROBES_DIR = "system/wasm-probes";
const WASM_MIN_ARTIFACT_BYTES = 10_000;

// Measured coverage ratchets. A product enters this map only after its local
// coverage lane has been measured honestly; do not use aspirational values.
// Floors measured on 2026-12-16 and 2026-12-18 carry slack for instrumentation
// noise: they are regression floors, not coverage targets.
const COVERAGE_MINIMUMS = new Map([
  ["dart_tiledmap", 80],
  ["flutter_image_converter", 60],
  ["id_gen", 65],
  ["pure_dart_ui", 65],
  ["replace_palette", 90],
  ["thematic_images", 75],
  ["uni_color_model", 70],
  ["uni_color_palette", 95],
  ["uni_color_name", 60],
]);

// Presentation topics that cannot be derived from pubspec.yaml because these
// products are not controlled PubDev packages. Controlled package topics are
// always read from pubspec.yaml instead of being duplicated here.
const PRESENTATION_TOPIC_OVERRIDES = new Map([
  ["ai_gen", ["generator", "ai", "prompt", "generative", "rpg"]],
  ["dart_helpers", ["dart", "helpers", "utilities", "tools"]],
  ["flutter_helpers", ["flutter", "helpers", "widgets", "utilities"]],
  ["dart_flutter_fresher", ["dart", "flutter", "templates", "maintenance", "automation"]],
  ["flutter_grpc_demo", ["flutter", "dart", "grpc", "protobuf", "demo"]],
  ["publish_tools", ["dart", "flutter", "publishing", "pubdev", "homebrew"]],
  ["stacked_card_carousel", ["flutter", "widget", "carousel", "cards", "animation"]],
  ["tiled_dart", ["dart", "tiled", "maps", "games", "flame"]],
]);

const PRESENTATION_HOMEPAGE_OVERRIDES = new Map([
  ["publish_tools", "https://pub.dev/packages/publish_tools"],
  ["stacked_card_carousel", "https://pub.dev/packages/stacked_card_carousel"],
  ["tiled_dart", "https://flame-engine.org/"],
]);

const PRESENTATION_DESCRIPTION_OVERRIDES = new Map([
  ["stacked_card_carousel", "Animated carousel widget with stacked cards."],
  [
    "tiled_dart",
    "A Dart Tiled library. Parse your TMX files into useful representations. Compatible with Flame.",
  ],
]);

function failFast(message) {
  throw new Error(message);
}

function readYamlFile(path) {
  return parseYaml(readFileSync(path, "utf8"));
}

function readYamlIfExists(path) {
  if (!existsSync(path)) {
    return null;
  }
  return parseYaml(readFileSync(path, "utf8"));
}

export function loadFleet(root = process.cwd()) {
  const rosterPath = join(root, ROSTER_PATH);
  const catalogPath = join(root, CATALOG_PATH);
  const roster = readYamlFile(rosterPath);
  const catalog = readYamlFile(catalogPath);
  if (roster?.schema !== "forge/business-roster@1" || !Array.isArray(roster.products)) {
    failFast(`${ROSTER_PATH} is not a forge/business-roster@1 document`);
  }
  if (catalog?.schema !== CONTROLLED_SCHEMA) {
    failFast(`${CATALOG_PATH} schema is not ${CONTROLLED_SCHEMA}`);
  }

  const products = roster.products.map((product) => {
    const absolutePath = resolve(root, product.path);
    const pubspecPath = join(absolutePath, "pubspec.yaml");
    return {
      ...product,
      root,
      absolutePath,
      catalog: catalog.products[product.id] ?? null,
      pubspec: existsSync(pubspecPath) ? readYamlFile(pubspecPath) : null,
    };
  });

  return { root: resolve(root), roster, catalog, products };
}

export function githubHttpsUrl(remote) {
  const ssh = /^git@github\.com:(.+)$/.exec(remote ?? "");
  const https = /^https?:\/\/github\.com\/(.+)$/.exec(remote ?? "");
  const path = (ssh ?? https)?.[1];
  if (!path) {
    return null;
  }
  return `https://github.com/${path.replace(/\.git$/, "")}`;
}

export function githubRepoName(remote) {
  const url = githubHttpsUrl(remote);
  return url?.split("/").at(-1) ?? null;
}

export function githubOwner(remote) {
  const url = githubHttpsUrl(remote);
  return url?.split("/").at(-2) ?? null;
}

function finding(product, check, message) {
  return { severity: "error", product, check, message };
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim() !== "";
}

export function isFlutterPackage(pubspec) {
  return Boolean(pubspec?.dependencies?.flutter);
}

export function readWasmSmokeProbes(root) {
  const directory = join(root, WASM_PROBES_DIR);
  const probes = new Map();
  for (const name of readdirSorted(directory)) {
    if (!name.endsWith(".dart")) {
      continue;
    }
    probes.set(name.slice(0, -".dart".length), readFileSync(join(directory, name), "utf8"));
  }
  return probes;
}

export function isNontrivialWasmProbe(source) {
  return (
    /void\s+main\s*\([^)]*\)\s*(?:async\s*)?\{/.test(source) &&
    source.includes("throw StateError('probe')")
  );
}

function workflowText(product) {
  const workflowDir = join(product.absolutePath, ".github", "workflows");
  if (!existsSync(workflowDir)) {
    return { files: [], text: "" };
  }
  const files = [];
  const parts = [];
  for (const name of readdirSorted(workflowDir)) {
    if (!/\.(ya?ml)$/.test(name)) {
      continue;
    }
    files.push(name);
    parts.push(readFileSync(join(workflowDir, name), "utf8"));
  }
  return { files, text: parts.join("\n").toLowerCase() };
}

function readdirSorted(path) {
  try {
    return readdirSync(path).sort();
  } catch {
    return [];
  }
}

function sdkLowerBound(constraint) {
  const match = /^>=(\d+)\.(\d+)\.(\d+)\s+/.exec(constraint ?? "");
  if (!match) {
    return null;
  }
  return match.slice(1).map(Number);
}

function compareVersions(left, right) {
  for (let index = 0; index < 3; index += 1) {
    if (left[index] !== right[index]) {
      return left[index] - right[index];
    }
  }
  return 0;
}

function versionText(version) {
  return version?.join(".") ?? "<unknown>";
}

export function auditStaticFleet(fleet) {
  const findings = [];
  const controlled = fleet.products.filter(
    (product) => product.status === "active" && product.catalog?.publication === "controlled",
  );

  for (const product of controlled) {
    const id = product.id;
    const pubspec = product.pubspec;
    if (!pubspec) {
      findings.push(finding(id, "pubspec", "controlled package has no root pubspec.yaml"));
      continue;
    }

    if (pubspec.publish_to === "none") {
      findings.push(finding(id, "pubspec", "controlled package must not declare publish_to: none"));
    }

    const repository = githubHttpsUrl(product.remote);
    if (!repository) {
      findings.push(
        finding(id, "pubspec", `roster remote is not a GitHub remote: ${product.remote}`),
      );
    } else if (pubspec.repository !== repository) {
      findings.push(
        finding(
          id,
          "pubspec",
          `pubspec repository ${pubspec.repository ?? "<missing>"} must match canonical roster remote ${repository}`,
        ),
      );
    }

    const description = pubspec.description ?? "";
    if (
      !isNonEmptyString(description) ||
      /[\r\n]/.test(description) ||
      description.length < 60 ||
      description.length > 180
    ) {
      findings.push(
        finding(
          id,
          "pubspec",
          `description must be a PubDev-ready single line of 60..180 characters; got ${description.length}`,
        ),
      );
    }

    if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(pubspec.version ?? "")) {
      findings.push(
        finding(
          id,
          "pubspec",
          `version must be ordinary semver major.minor.patch; got ${pubspec.version}`,
        ),
      );
    }

    const sdk = pubspec.environment?.sdk ?? "";
    if (!/^>=\d+\.\d+\.\d+\s+<4\.0\.0$/.test(sdk)) {
      findings.push(
        finding(
          id,
          "pubspec",
          `Dart SDK constraint must be an explicit lower bound below 4.0.0; got ${sdk}`,
        ),
      );
    }

    const productSdkLower = sdkLowerBound(sdk);
    if (productSdkLower) {
      try {
        for (const dependency of internalDependencyClosure(fleet, id, {
          sections: ["dependencies"],
        })) {
          const dependencySdk = dependency.pubspec?.environment?.sdk;
          const dependencySdkLower = sdkLowerBound(dependencySdk);
          if (dependencySdkLower && compareVersions(dependencySdkLower, productSdkLower) > 0) {
            findings.push(
              finding(
                id,
                "sdk-closure",
                `SDK lower bound ${versionText(productSdkLower)} is below internal dependency ${dependency.id} floor ${versionText(dependencySdkLower)}; consumers at the advertised floor cannot resolve the closure`,
              ),
            );
          }
        }
      } catch (error) {
        findings.push(
          finding(id, "sdk-closure", `cannot inspect internal SDK closure: ${error.message}`),
        );
      }
    }

    const topics = pubspec.topics ?? [];
    const validTopic = /^[a-z0-9][a-z0-9-]{0,49}$/;
    if (!Array.isArray(topics) || topics.length === 0 || topics.length > 5) {
      findings.push(finding(id, "pubspec", "topics must contain between 1 and 5 entries"));
    } else {
      const invalid = topics.filter(
        (topic) => typeof topic !== "string" || !validTopic.test(topic),
      );
      if (invalid.length > 0) {
        findings.push(
          finding(id, "pubspec", `invalid lowercase GitHub/PubDev topic(s): ${invalid.join(", ")}`),
        );
      }
      if (new Set(topics).size !== topics.length) {
        findings.push(finding(id, "pubspec", "topics must not contain duplicates"));
      }
    }

    for (const section of ["dependencies", "dev_dependencies"]) {
      for (const [name, constraint] of Object.entries(pubspec[section] ?? {})) {
        if (typeof constraint === "object" && constraint !== null && "path" in constraint) {
          findings.push(
            finding(
              id,
              "dependencies",
              `controlled package has publish-blocking path dependency ${section}.${name}: ${constraint.path}`,
            ),
          );
        }
      }
    }

    for (const required of ["LICENSE", "README.md", "CHANGELOG.md"]) {
      if (!existsSync(join(product.absolutePath, required))) {
        findings.push(finding(id, "documents", `controlled package is missing ${required}`));
      }
    }

    const workflow = workflowText(product);
    if (workflow.files.length === 0) {
      findings.push(finding(id, "workflow", "controlled package has no CI workflow"));
    } else {
      for (const [needle, label] of [
        ["pub get", "dependency installation"],
        ["format", "format verification"],
        ["analyze", "static analysis"],
      ]) {
        if (!workflow.text.includes(needle)) {
          findings.push(finding(id, "workflow", `CI workflow does not show ${label} (${needle})`));
        }
      }
      const hasTests = existsSync(join(product.absolutePath, "test"));
      if (
        hasTests &&
        !workflow.text.includes("dart test") &&
        !workflow.text.includes("flutter test")
      ) {
        findings.push(
          finding(id, "workflow", "package has a test directory but CI does not run tests"),
        );
      }

      if (isFlutterPackage(pubspec)) {
        for (const os of ["ubuntu", "macos", "windows"]) {
          if (!workflow.text.includes(os)) {
            findings.push(finding(id, "workflow", `Flutter CI matrix does not include ${os}`));
          }
        }
        if (!/channel:\s*["']?stable\b/.test(workflow.text)) {
          findings.push(finding(id, "workflow", "Flutter CI does not pin the stable channel"));
        }
      } else if (!/sdk:\s*["']?stable\b/.test(workflow.text)) {
        findings.push(finding(id, "workflow", "Dart CI does not use the stable SDK"));
      }
    }
  }

  const wasmProbes = readWasmSmokeProbes(fleet.root);
  if (wasmProbes.size === 0) {
    findings.push(finding("fleet", "wasm-policy", `${WASM_PROBES_DIR} contains no Dart probes`));
  }
  for (const [id, probeSource] of wasmProbes) {
    const product = fleet.products.find((candidate) => candidate.id === id);
    if (!product) {
      findings.push(finding(id, "wasm-policy", "Wasm smoke product is not present in the roster"));
      continue;
    }
    if (!product.pubspec || isFlutterPackage(product.pubspec)) {
      findings.push(
        finding(id, "wasm-policy", "Wasm smoke product must be a non-Flutter Dart package"),
      );
    }
    if (product.catalog?.publication !== "controlled") {
      findings.push(finding(id, "wasm-policy", "Wasm smoke product must be a controlled package"));
    }
    if (
      product.pubspec?.name &&
      !probeSource.includes(`package:${product.pubspec.name}/${product.pubspec.name}.dart`)
    ) {
      findings.push(
        finding(id, "wasm-policy", "Wasm probe does not import the package public entrypoint"),
      );
    }
    if (!isNontrivialWasmProbe(probeSource)) {
      findings.push(
        finding(
          id,
          "wasm-policy",
          "Wasm probe must exercise a public API and use the probe failure sentinel",
        ),
      );
    }
  }

  return findings;
}

export function internalDependencyClosure(
  fleet,
  targetId,
  { sections = ["dependencies", "dev_dependencies"] } = {},
) {
  const byId = new Map(fleet.products.map((product) => [product.id, product]));
  const byPackageName = new Map();
  for (const product of fleet.products) {
    const name = product.pubspec?.name;
    if (!name) {
      continue;
    }
    if (byPackageName.has(name) && byPackageName.get(name).id !== product.id) {
      throw new Error(
        `duplicate fleet package name ${name}: ${byPackageName.get(name).id} and ${product.id}`,
      );
    }
    byPackageName.set(name, product);
  }

  const target = byId.get(targetId);
  if (!target) {
    throw new Error(`unknown product ${targetId}`);
  }

  const result = new Map();
  const visiting = new Set();
  function visit(product) {
    if (visiting.has(product.id)) {
      return;
    }
    visiting.add(product.id);
    for (const section of sections) {
      for (const dependencyName of Object.keys(product.pubspec?.[section] ?? {})) {
        const dependency = byPackageName.get(dependencyName);
        if (!dependency || dependency.id === targetId) {
          continue;
        }
        result.set(dependency.id, dependency);
        visit(dependency);
      }
    }
    visiting.delete(product.id);
  }
  visit(target);
  result.delete(targetId);
  return [...result.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

export function renderPubspecOverrides(products) {
  if (products.length === 0) {
    return "";
  }
  return [
    "dependency_overrides:",
    ...products.map((product) => `  ${product.pubspec.name}:\n    path: ../${product.id}`),
    "",
  ].join("\n");
}

function gitFiles(product) {
  const result = spawnSync(
    "git",
    ["-C", product.absolutePath, "ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  if (result.status !== 0) {
    throw new Error(
      `cannot enumerate product files for ${product.id}: ${result.stderr || result.stdout || result.error?.message}`,
    );
  }
  return result.stdout.split("\0").filter(Boolean);
}

export function copyProductTree(product, destination) {
  const files = gitFiles(product);
  for (const relative of files) {
    const source = join(product.absolutePath, relative);
    if (!existsSync(source) || !statSync(source).isFile()) {
      continue;
    }
    const target = join(destination, relative);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(source, target);
  }
  return files.length;
}

export function copyGitMetadata(sourceRoot, destinationRoot) {
  const sourceGit = join(sourceRoot, ".git");
  if (!existsSync(sourceGit)) {
    return "missing";
  }
  if (!statSync(sourceGit).isDirectory()) {
    return "gitfile";
  }

  cpSync(sourceGit, join(destinationRoot, ".git"), {
    recursive: true,
    filter: (source) => !source.endsWith(".lock"),
  });
  return "copied";
}

function initializeSyntheticGitRepository(cwd) {
  const init = runCommand("git", ["init"], cwd);
  if (!init.ok) {
    throw new Error(`cannot initialize verification git repository in ${cwd}: ${init.outputTail}`);
  }
  const commit = runCommand(
    "git",
    [
      "-c",
      "user.name=fleet-verify",
      "-c",
      "user.email=fleet-verify@localhost",
      "commit",
      "--allow-empty",
      "-m",
      "fleet-verification-baseline",
    ],
    cwd,
  );
  if (!commit.ok) {
    throw new Error(`cannot commit verification git baseline in ${cwd}: ${commit.outputTail}`);
  }
}

export function copyFleetClosure(fleet, targetId, destinationProductsRoot) {
  const target = fleet.products.find((product) => product.id === targetId);
  if (!target) {
    throw new Error(`unknown product ${targetId}`);
  }
  const dependencies = internalDependencyClosure(fleet, targetId);
  const copied = new Map();
  for (const product of [target, ...dependencies]) {
    const destination = join(destinationProductsRoot, product.id);
    const record = {
      product,
      destination,
      fileCount: copyProductTree(product, destination),
    };
    if (product.id === targetId) {
      const gitState = copyGitMetadata(product.absolutePath, destination);
      if (gitState !== "copied") {
        initializeSyntheticGitRepository(destination);
        record.gitMetadata = `synthetic-${gitState}`;
      } else {
        record.gitMetadata = gitState;
      }
    }
    copied.set(product.id, record);
  }

  if (dependencies.length > 0) {
    writeFileSync(
      join(destinationProductsRoot, targetId, "pubspec_overrides.yaml"),
      renderPubspecOverrides(dependencies),
      "utf8",
    );
  }

  return {
    target: copied.get(targetId),
    dependencies: dependencies.map((product) => copied.get(product.id)),
  };
}

function runCommandDetailed(command, args, cwd, timeoutMs = 180_000) {
  const started = Date.now();
  let result;
  if (process.platform === "win32") {
    // cmd.exe does not search PATH correctly when the executable itself is
    // quoted as a standalone first token. Lane arguments are controlled and
    // relative, so the shell line is deliberately simple.
    const line = [command, ...args].join(" ");
    result = spawnSync(line, {
      cwd,
      encoding: "utf8",
      shell: true,
      timeout: timeoutMs,
      maxBuffer: 16 * 1024 * 1024,
    });
  } else {
    result = spawnSync(command, args, {
      cwd,
      encoding: "utf8",
      timeout: timeoutMs,
      maxBuffer: 16 * 1024 * 1024,
    });
  }
  const stdout = result.stdout ?? "";
  const stderr = result.stderr ?? "";
  const output = `${stdout}\n${stderr}`.trim();
  return {
    command: [command, ...args].join(" "),
    cwd,
    status: result.status,
    signal: result.signal,
    error: result.error?.message,
    durationMs: Date.now() - started,
    stdout,
    stderr,
    output,
    outputTail: output.slice(-4_000),
  };
}

function summarizeCommandResult(detailed) {
  const { stdout: _stdout, stderr: _stderr, output: _output, ...summary } = detailed;
  return summary;
}

export function runCommand(command, args, cwd, timeoutMs = 180_000) {
  return summarizeCommandResult(runCommandDetailed(command, args, cwd, timeoutMs));
}

function step(name, command, args, cwd, timeoutMs, options = {}) {
  const detailed = runCommandDetailed(command, args, cwd, timeoutMs);
  const result = summarizeCommandResult(detailed);
  const publicResult = { name, ...result, ok: result.status === 0 };
  if (!options.captureOutput) {
    return publicResult;
  }
  Object.defineProperties(publicResult, {
    stdout: { value: detailed.stdout, enumerable: false },
    stderr: { value: detailed.stderr, enumerable: false },
    output: { value: detailed.output, enumerable: false },
  });
  return publicResult;
}

function packageManagerFor(product) {
  return isFlutterPackage(product.pubspec) ? "flutter" : "dart";
}

function hasTestDirectory(path) {
  return existsSync(join(path, "test"));
}

// Fleet lanes are local verification evidence. A product-owned `network` test
// tag marks live-service smoke coverage, so it is excluded from hermetic lanes;
// product CI or an operator can still opt into those tests explicitly.
export function productTestArguments(cwd, extraArgs = []) {
  const tags = readYamlIfExists(join(cwd, "dart_test.yaml"))?.tags;
  const hasNetworkTag =
    typeof tags === "object" &&
    tags !== null &&
    Object.prototype.hasOwnProperty.call(tags, "network");
  return ["test", ...extraArgs, ...(hasNetworkTag ? ["--exclude-tags", "network"] : [])];
}

function runBaselineLane(copy) {
  const cwd = copy.target.destination;
  const pm = packageManagerFor(copy.target.product);
  const steps = [step("resolve", pm, ["pub", "get"], cwd)];
  if (steps.at(-1).ok) {
    steps.push(step("analyze", pm, ["analyze"], cwd));
  }
  if (steps.at(-1).ok && hasTestDirectory(cwd)) {
    steps.push(step("test", pm, productTestArguments(cwd), cwd, 300_000));
  }
  return { lane: "baseline", ok: steps.every((candidate) => candidate.ok), steps };
}

function lockfilePackages(cwd) {
  const path = join(cwd, "pubspec.lock");
  if (!existsSync(path)) {
    return new Set();
  }
  const lock = readYamlIfExists(path);
  return new Set(Object.keys(lock?.packages ?? {}));
}

export function extractFailurePackageEvidence(text) {
  const hosted = [];
  const packageUris = [];
  const seenHosted = new Set();
  const seenUris = new Set();
  const hostedPattern =
    /(?:hosted[\\/]pub\.dev[\\/]|pub\.dev[\\/])([a-z0-9_]+)-(\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?)[\\/]/gi;
  const uriPattern = /package:([a-z0-9_]+)\//g;

  for (const match of text.matchAll(hostedPattern)) {
    const name = match[1].toLowerCase();
    const version = match[2];
    const key = `${name}@${version}`;
    if (!seenHosted.has(key)) {
      seenHosted.add(key);
      hosted.push({ name, version });
    }
  }
  for (const match of text.matchAll(uriPattern)) {
    const name = match[1].toLowerCase();
    if (!seenUris.has(name)) {
      seenUris.add(name);
      packageUris.push(name);
    }
  }
  return { hosted, packageUris };
}

export function parsePubDepsDocument(text) {
  const trimmed = text.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) {
    throw new Error("pub deps output does not contain a JSON object");
  }
  const document = JSON.parse(trimmed.slice(start, end + 1));
  if (!isNonEmptyString(document.root) || !Array.isArray(document.packages)) {
    throw new Error("pub deps JSON does not have the expected root/packages shape");
  }
  return document;
}

function dependencyPackageInfo(entry) {
  return {
    name: entry?.name ?? null,
    version: entry?.version ?? null,
    kind: entry?.kind ?? null,
    source: entry?.source ?? null,
  };
}

export function shortestDependencyChain(document, targetPackage) {
  const packages = new Map((document?.packages ?? []).map((entry) => [entry.name, entry]));
  const root = document?.root;
  if (!root || !packages.has(root) || !packages.has(targetPackage)) {
    return null;
  }

  const visited = new Set([root]);
  const queue = [[root]];
  while (queue.length > 0) {
    const path = queue.shift();
    const current = path.at(-1);
    if (current === targetPackage) {
      return path.map((name) => dependencyPackageInfo(packages.get(name)));
    }
    for (const dependency of packages.get(current)?.dependencies ?? []) {
      if (!packages.has(dependency) || visited.has(dependency)) {
        continue;
      }
      visited.add(dependency);
      queue.push([...path, dependency]);
    }
  }
  return null;
}

export function selectFailingPackage(evidence, document) {
  const packages = new Map((document?.packages ?? []).map((entry) => [entry.name, entry]));
  const root = document?.root;
  for (const candidate of evidence.hosted ?? []) {
    if (candidate.name !== root && packages.has(candidate.name)) {
      return { ...candidate, evidence: "hosted-cache-path" };
    }
  }
  for (const name of evidence.packageUris ?? []) {
    if (name !== root && packages.has(name)) {
      return { name, version: packages.get(name)?.version ?? null, evidence: "package-uri" };
    }
  }
  const unresolvedHosted = (evidence.hosted ?? []).find((candidate) => candidate.name !== root);
  if (unresolvedHosted) {
    return { ...unresolvedHosted, evidence: "hosted-cache-path" };
  }
  return null;
}

function dependencyConstraintText(constraint) {
  if (typeof constraint === "string") {
    return constraint;
  }
  if (constraint && typeof constraint === "object" && typeof constraint.version === "string") {
    return constraint.version;
  }
  return null;
}

export function directDependencyLowerBound(constraint) {
  const text = dependencyConstraintText(constraint)?.trim();
  if (!text) {
    return null;
  }
  const version = "\\d+\\.\\d+\\.\\d+(?:[-+][0-9A-Za-z.-]+)?";
  const patterns = [
    new RegExp(`^\\^\\s*(${version})`),
    new RegExp(`^>=\\s*(${version})`),
    new RegExp(`^>\\s*(${version})`),
    new RegExp(`^(${version})\\s*$`),
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) {
      return match[1];
    }
  }
  return null;
}

function versionTriple(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version ?? "");
  return match ? match.slice(1).map(Number) : null;
}

export function compareDirectLowerBounds(beforePubspec, afterPubspec) {
  const changes = [];
  for (const section of ["dependencies", "dev_dependencies"]) {
    const beforeDependencies = beforePubspec?.[section] ?? {};
    const afterDependencies = afterPubspec?.[section] ?? {};
    const names = [
      ...new Set([...Object.keys(beforeDependencies), ...Object.keys(afterDependencies)]),
    ].sort();
    for (const name of names) {
      const beforeConstraint = dependencyConstraintText(beforeDependencies[name]);
      const afterConstraint = dependencyConstraintText(afterDependencies[name]);
      if (beforeConstraint === null && afterConstraint === null) {
        continue;
      }
      const before = directDependencyLowerBound(beforeConstraint);
      const after = directDependencyLowerBound(afterConstraint);
      let kind = null;
      if (beforeConstraint === null) {
        kind = "added";
      } else if (afterConstraint === null) {
        kind = "removed";
      } else if (before && after) {
        const comparison = compareVersions(versionTriple(before), versionTriple(after));
        if (comparison < 0) {
          kind = "raised";
        } else if (comparison > 0) {
          kind = "lowered";
        }
      } else if (beforeConstraint !== afterConstraint) {
        kind = "changed";
      }
      if (!kind) {
        continue;
      }
      changes.push({
        section,
        package: name,
        before,
        after,
        beforeConstraint,
        afterConstraint,
        kind,
      });
    }
  }
  return changes;
}

function unavailableLowerBoundComparison(error, baseline = null) {
  return { status: "unavailable", baseline, changes: [], error };
}

export function compareLowerBoundsWithPublishedBaseline({
  controlPlaneRoot,
  productRoot,
  productId,
  currentPubspec,
}) {
  try {
    const ledgerPath = join(controlPlaneRoot, RELEASES_LEDGER_PATH);
    if (!existsSync(ledgerPath)) {
      return unavailableLowerBoundComparison("release provenance ledger is absent");
    }
    const ledger = readYamlFile(ledgerPath);
    if (ledger?.schema !== "warpgogol/products-releases@1") {
      return unavailableLowerBoundComparison("release provenance ledger schema is unsupported");
    }
    const release = (ledger.releases ?? []).find((entry) => entry.product === productId);
    if (!release?.commit) {
      return unavailableLowerBoundComparison("product has no proven release commit in the ledger");
    }
    const baseline = {
      version: release.version == null ? null : String(release.version),
      commit: String(release.commit),
      publishedAt: release.publishedAt == null ? null : String(release.publishedAt),
    };
    const shown = runCommandDetailed(
      "git",
      ["show", `${release.commit}:pubspec.yaml`],
      productRoot,
      60_000,
    );
    if (shown.status !== 0) {
      return unavailableLowerBoundComparison(
        `cannot read pubspec.yaml at proven release commit: ${shown.outputTail || shown.error || "git show failed"}`,
        baseline,
      );
    }
    const beforePubspec = parseYaml(shown.stdout);
    const changes = compareDirectLowerBounds(beforePubspec, currentPubspec);
    return {
      status: changes.length > 0 ? "changed" : "unchanged",
      baseline,
      changes,
      error: null,
    };
  } catch (error) {
    return unavailableLowerBoundComparison(error instanceof Error ? error.message : String(error));
  }
}

export function classifyLowerDepsFailure({ failingPackage, dependencyChain, directLowerBounds }) {
  if (directLowerBounds.status === "unchanged") {
    return {
      classification: "legacy-debt",
      reason:
        "direct lower bounds are unchanged since the latest proven release baseline, so the failure is not a candidate direct-bound regression of the current wave",
    };
  }
  if (directLowerBounds.status !== "changed") {
    return {
      classification: "inconclusive",
      reason: `direct lower-bound comparison is unavailable: ${directLowerBounds.error ?? "unknown cause"}`,
    };
  }

  const chainNames = new Set((dependencyChain ?? []).map((entry) => entry.name));
  if (failingPackage?.name) {
    chainNames.add(failingPackage.name);
  }
  const related = directLowerBounds.changes.filter((change) => chainNames.has(change.package));
  if (related.length > 0) {
    return {
      classification: "candidate-regression",
      reason: `direct lower bounds changed for packages in the failing resolution chain: ${related
        .map((change) => change.package)
        .join(", ")}`,
    };
  }
  return {
    classification: "inconclusive",
    reason:
      "direct lower bounds changed since the latest proven release baseline, but the isolated failing chain does not intersect those changes",
  };
}

function diagnoseLowerDependenciesFailure(copy, steps) {
  const cwd = copy.target.destination;
  const product = copy.target.product;
  const failingStep = steps.find((candidate) => !candidate.ok) ?? null;
  const currentPubspec = readYamlIfExists(join(cwd, "pubspec.yaml")) ?? product.pubspec;
  const directLowerBounds = compareLowerBoundsWithPublishedBaseline({
    controlPlaneRoot: product.root,
    productRoot: cwd,
    productId: product.id,
    currentPubspec,
  });

  let depsDocument = null;
  let depsError = null;
  const pm = packageManagerFor(product);
  const deps = runCommandDetailed(pm, ["pub", "deps", "--json"], cwd, 120_000);
  if (deps.status === 0) {
    try {
      depsDocument = parsePubDepsDocument(deps.stdout);
    } catch (error) {
      depsError = error instanceof Error ? error.message : String(error);
    }
  } else {
    depsError = deps.outputTail || deps.error || "pub deps --json failed";
  }

  const evidence = extractFailurePackageEvidence(
    failingStep?.output ?? failingStep?.outputTail ?? "",
  );
  const failingPackage = selectFailingPackage(
    evidence,
    depsDocument ?? { root: null, packages: [] },
  );
  const dependencyChain =
    depsDocument && failingPackage
      ? shortestDependencyChain(depsDocument, failingPackage.name)
      : null;
  const classification = classifyLowerDepsFailure({
    failingPackage,
    dependencyChain,
    directLowerBounds,
  });

  return {
    schema: LOWER_DEPS_DIAGNOSTICS_SCHEMA,
    classification: classification.classification,
    classificationReason: classification.reason,
    failingStep: failingStep?.name ?? null,
    failingPackage,
    minimalDependencyChain: dependencyChain,
    directLowerBounds,
    resolution: {
      status: depsDocument ? "captured" : "unavailable",
      error: depsError,
    },
  };
}

function unavailableLowerDepsDiagnostics(error, failingStep = null) {
  const message = error instanceof Error ? error.message : String(error);
  return {
    schema: LOWER_DEPS_DIAGNOSTICS_SCHEMA,
    classification: "inconclusive",
    classificationReason: `lower-deps diagnostics are unavailable: ${message}`,
    failingStep,
    failingPackage: null,
    minimalDependencyChain: null,
    directLowerBounds: {
      status: "unavailable",
      baseline: null,
      changes: [],
      error: message,
    },
    resolution: { status: "unavailable", error: message },
  };
}

export function runLowerDependenciesLane(copy) {
  const cwd = copy.target.destination;
  const pm = packageManagerFor(copy.target.product);
  const steps = [step("downgrade", pm, ["pub", "downgrade"], cwd, 240_000)];

  if (steps.at(-1).ok) {
    const packages = lockfilePackages(cwd);
    const repair = ["test", "frontend_server_client", "vm_service"].filter((name) =>
      packages.has(name),
    );
    if (repair.length > 0) {
      steps.push(step("repair-test-harness", pm, ["pub", "upgrade", ...repair], cwd, 240_000));
    }
  }
  if (steps.at(-1).ok) {
    steps.push(step("analyze", pm, ["analyze"], cwd, 180_000, { captureOutput: true }));
  }
  if (steps.at(-1).ok && hasTestDirectory(cwd)) {
    steps.push(step("test", pm, productTestArguments(cwd), cwd, 300_000, { captureOutput: true }));
  }
  const ok = steps.every((candidate) => candidate.ok);
  const result = { lane: "lower-deps", ok, steps };
  if (!ok) {
    const failingStep = steps.find((candidate) => !candidate.ok)?.name ?? null;
    try {
      result.diagnostics = diagnoseLowerDependenciesFailure(copy, steps);
    } catch (error) {
      result.diagnostics = unavailableLowerDepsDiagnostics(error, failingStep);
    }
  }
  return result;
}

export function parseLcovCoverage(text) {
  let linesHit = 0;
  let linesFound = 0;
  let files = 0;
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("SF:")) {
      files += 1;
    } else if (line.startsWith("LH:")) {
      linesHit += Number(line.slice(3));
    } else if (line.startsWith("LF:")) {
      linesFound += Number(line.slice(3));
    }
  }
  return {
    files,
    linesHit,
    linesFound,
    percent: linesFound === 0 ? 0 : (linesHit / linesFound) * 100,
  };
}

function readCoverage(cwd) {
  const path = join(cwd, "coverage", "lcov.info");
  if (!existsSync(path)) {
    return null;
  }
  return parseLcovCoverage(readFileSync(path, "utf8"));
}

function isProductCoverageSource(source, packageName, productRoot) {
  if (source.startsWith(`package:${packageName}/`)) {
    return true;
  }
  if (!source.startsWith("file:") || !productRoot) {
    return false;
  }
  try {
    const sourcePath = resolve(fileURLToPath(source));
    const libPath = resolve(productRoot, "lib");
    const relativePath = relative(libPath, sourcePath);
    return relativePath !== "" && !relativePath.startsWith("..") && !isAbsolute(relativePath);
  } catch {
    return false;
  }
}

export function parseDartVmCoverageDocuments(documents, packageName, productRoot = null) {
  const files = new Map();
  for (const document of documents) {
    for (const entry of document?.coverage ?? []) {
      const source = entry?.source ?? "";
      if (!isProductCoverageSource(source, packageName, productRoot)) {
        continue;
      }
      const lines = files.get(source) ?? new Map();
      const hits = entry.hits ?? [];
      for (let index = 0; index + 1 < hits.length; index += 2) {
        const line = hits[index];
        const count = hits[index + 1];
        if (!Number.isInteger(line) || !Number.isInteger(count)) {
          continue;
        }
        lines.set(line, Math.max(lines.get(line) ?? 0, count));
      }
      files.set(source, lines);
    }
  }

  let linesHit = 0;
  let linesFound = 0;
  for (const lines of files.values()) {
    linesFound += lines.size;
    for (const count of lines.values()) {
      if (count > 0) {
        linesHit += 1;
      }
    }
  }
  return {
    files: files.size,
    linesHit,
    linesFound,
    percent: linesFound === 0 ? 0 : (linesHit / linesFound) * 100,
  };
}

function coverageJsonFiles(directory) {
  if (!existsSync(directory)) {
    return [];
  }
  const result = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      result.push(...coverageJsonFiles(path));
    } else if (entry.isFile() && entry.name.endsWith(".vm.json")) {
      result.push(path);
    }
  }
  return result;
}

export function readDartVmCoverage(cwd, packageName) {
  const directory = join(cwd, "coverage", "vm");
  const documents = coverageJsonFiles(directory).map((path) =>
    JSON.parse(readFileSync(path, "utf8")),
  );
  return parseDartVmCoverageDocuments(documents, packageName, cwd);
}

function runCoverageLane(copy, minimumPercent) {
  const cwd = copy.target.destination;
  const product = copy.target.product;
  const pm = packageManagerFor(product);
  const flutter = pm === "flutter";
  const steps = [step("resolve", pm, ["pub", "get"], cwd)];

  if (steps.at(-1).ok) {
    steps.push(
      flutter
        ? step("test-coverage", pm, productTestArguments(cwd, ["--coverage"]), cwd, 300_000)
        : step(
            "test-coverage",
            pm,
            productTestArguments(cwd, ["--coverage=coverage/vm"]),
            cwd,
            300_000,
          ),
    );
  }

  let coverage = null;
  if (steps.every((candidate) => candidate.ok)) {
    coverage = flutter ? readCoverage(cwd) : readDartVmCoverage(cwd, product.pubspec.name);
  }
  const measured = coverage !== null && coverage.linesFound > 0;
  const meetsMinimum = minimumPercent === null || (coverage?.percent ?? 0) + 1e-9 >= minimumPercent;
  return {
    lane: "coverage",
    ok: steps.every((candidate) => candidate.ok) && measured && meetsMinimum,
    steps,
    coverage,
    minimumPercent,
    problem: !measured
      ? "coverage data contains no instrumented lib lines"
      : !meetsMinimum
        ? `line coverage ${coverage.percent.toFixed(2)}% is below the ratchet ${minimumPercent}%`
        : null,
  };
}

function runWasmLane(copy) {
  const cwd = copy.target.destination;
  const product = copy.target.product;
  const packageName = product.pubspec?.name;
  const steps = [];
  const probeSource = readWasmSmokeProbes(product.root).get(product.id);
  if (!probeSource) {
    return {
      lane: "wasm",
      ok: false,
      steps,
      problem: `${product.id} is not in the deliberate Wasm smoke policy`,
    };
  }
  if (isFlutterPackage(product.pubspec)) {
    return {
      lane: "wasm",
      ok: false,
      steps,
      problem: "Flutter packages are outside the pure-Dart Wasm lane",
    };
  }
  const entrypoint = join(cwd, "lib", `${packageName}.dart`);
  if (!existsSync(entrypoint)) {
    return {
      lane: "wasm",
      ok: false,
      steps,
      problem: `expected public entrypoint lib/${packageName}.dart does not exist`,
    };
  }

  steps.push(step("resolve", "dart", ["pub", "get"], cwd));
  if (steps.at(-1).ok) {
    mkdirSync(join(cwd, "tool"), { recursive: true });
    writeFileSync(join(cwd, "tool", "fleet_verify_wasm_probe.dart"), probeSource, "utf8");
    mkdirSync(join(cwd, ".dart_tool", "fleet-verify"), { recursive: true });
    steps.push(
      step("run-probe-vm", "dart", ["run", "tool/fleet_verify_wasm_probe.dart"], cwd, 180_000),
    );
    if (steps.at(-1).ok) {
      steps.push(
        step(
          "compile-wasm",
          "dart",
          [
            "compile",
            "wasm",
            "tool/fleet_verify_wasm_probe.dart",
            "-o",
            ".dart_tool/fleet-verify/probe.wasm",
          ],
          cwd,
          240_000,
        ),
      );
    }
  }

  const wasmPath = join(cwd, ".dart_tool", "fleet-verify", "probe.wasm");
  const artifactBytes = existsSync(wasmPath) ? statSync(wasmPath).size : 0;
  const produced = artifactBytes > 0;
  const substantial = artifactBytes >= WASM_MIN_ARTIFACT_BYTES;
  const failedStep = steps.find((candidate) => !candidate.ok);
  return {
    lane: "wasm",
    ok: !failedStep && produced && substantial,
    steps,
    artifact: produced ? wasmPath : null,
    artifactBytes,
    problem: failedStep
      ? `${failedStep.name} failed for the curated Wasm probe`
      : !produced
        ? "Wasm module was not produced"
        : !substantial
          ? `Wasm artifact is only ${artifactBytes} bytes; the probe was probably tree-shaken instead of exercising the package API`
          : null,
  };
}

export function runDeepVerification(fleet, productId, options = {}) {
  const lanes = options.lanes ?? ["baseline"];
  const keepTemp = Boolean(options.keepTemp);
  const coverageMinimum = options.coverageMinimum ?? COVERAGE_MINIMUMS.get(productId) ?? null;
  const product = fleet.products.find((candidate) => candidate.id === productId);
  if (!product) {
    throw new Error(`unknown product ${productId}`);
  }
  if (!product.pubspec) {
    throw new Error(`product ${productId} has no root pubspec.yaml`);
  }

  const tempRoot = mkdtempSync(join(tmpdir(), "fleet-verify-"));
  const laneResults = [];
  try {
    for (const lane of lanes) {
      const productsRoot = join(tempRoot, lane, "products");
      const copy = copyFleetClosure(fleet, productId, productsRoot);
      if (lane === "baseline") {
        laneResults.push(runBaselineLane(copy));
      } else if (lane === "lower-deps") {
        laneResults.push(runLowerDependenciesLane(copy));
      } else if (lane === "coverage") {
        laneResults.push(runCoverageLane(copy, coverageMinimum));
      } else if (lane === "wasm") {
        laneResults.push(runWasmLane(copy));
      } else {
        laneResults.push({ lane, ok: false, steps: [], problem: `unknown lane ${lane}` });
      }
      laneResults.at(-1).copiedDependencies = copy.dependencies.map((entry) => entry.product.id);
    }
  } finally {
    if (!keepTemp) {
      rmSync(tempRoot, { recursive: true, force: true });
    }
  }

  return {
    mode: "deep",
    product: productId,
    lanes: laneResults,
    temporaryRoot: keepTemp ? tempRoot : null,
    ok: laneResults.every((lane) => lane.ok),
  };
}

export function expectedGitHubPresentation(fleet) {
  const expected = new Map();
  for (const product of fleet.products) {
    if (
      product.status !== "active" ||
      product.id === "thematic_images" ||
      product.id === "base_server"
    ) {
      continue;
    }
    const entry = product.catalog;
    if (!entry) {
      continue;
    }

    if (entry.publication === "controlled") {
      expected.set(product.id, {
        product: product.id,
        repo: githubRepoName(product.remote),
        description: product.pubspec.description,
        homepage: `https://pub.dev/packages/${product.pubspec.name}`,
        topics: [...(product.pubspec.topics ?? [])].sort(),
      });
      continue;
    }

    const topics = PRESENTATION_TOPIC_OVERRIDES.get(product.id);
    if (!topics) {
      continue;
    }
    expected.set(product.id, {
      product: product.id,
      repo: githubRepoName(product.remote),
      description: PRESENTATION_DESCRIPTION_OVERRIDES.get(product.id) ?? entry.description,
      homepage: PRESENTATION_HOMEPAGE_OVERRIDES.get(product.id) ?? "",
      topics: [...topics].sort(),
    });
  }
  return expected;
}

function normalizeNullable(value) {
  return value ?? "";
}

export function compareGitHubPresentation(expected, repositories, fleet) {
  const byName = new Map(repositories.map((repo) => [repo.name, repo]));
  const errors = [];
  const skipped = [];

  for (const [id, wanted] of expected.entries()) {
    const actual = byName.get(wanted.repo);
    if (!actual) {
      errors.push(`${id}: public repository ${wanted.repo} is not visible through the GitHub API`);
      continue;
    }
    if (normalizeNullable(actual.description) !== wanted.description) {
      errors.push(`${id}: description differs from the fleet metadata source`);
    }
    if (normalizeNullable(actual.homepage) !== wanted.homepage) {
      errors.push(
        `${id}: homepage is ${normalizeNullable(actual.homepage) || "<empty>"}, expected ${wanted.homepage || "<empty>"}`,
      );
    }
    const actualTopics = [...(actual.topics ?? [])].sort();
    if (JSON.stringify(actualTopics) !== JSON.stringify(wanted.topics)) {
      errors.push(
        `${id}: topics are [${actualTopics.join(", ")}], expected [${wanted.topics.join(", ")}]`,
      );
    }
  }

  for (const product of fleet.products) {
    if (product.status !== "active") {
      continue;
    }
    const repo = githubRepoName(product.remote);
    if (product.id === "thematic_images") {
      skipped.push({ product: product.id, reason: "operator-scoped exclusion" });
      continue;
    }
    if (product.id === "base_server" && !byName.get(repo)) {
      skipped.push({ product: product.id, reason: "repository is not public" });
      continue;
    }
    if (!expected.has(product.id) && byName.get(repo)) {
      errors.push(`${product.id}: public roster repository ${repo} has no presentation policy`);
    }
  }

  return { errors, skipped };
}

async function fetchPublicRepositories(owner) {
  const repositories = [];
  for (let page = 1; page <= 10; page += 1) {
    const url = `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner&page=${page}`;
    const response = await fetch(url, {
      headers: {
        Accept: "application/vnd.github+json",
        "User-Agent": "dart-flutter-fleet-verify",
      },
    });
    if (!response.ok) {
      throw new Error(`GitHub public repository inventory failed with HTTP ${response.status}`);
    }
    const batch = await response.json();
    repositories.push(...batch);
    if (batch.length < 100) {
      break;
    }
  }
  return repositories;
}

function parseArgs(argv) {
  const mode = argv[0] ?? "static";
  const options = {
    mode,
    json: false,
    products: [],
    lanes: ["baseline"],
    coverageMinimum: undefined,
    keepTemp: false,
  };

  for (let index = 1; index < argv.length; index += 1) {
    const arg = argv[index];
    const [key, inlineValue] = arg.startsWith("--")
      ? arg.slice(2).split(/=(.*)/s, 2)
      : [arg, undefined];
    const value = inlineValue ?? argv[index + 1];
    const consumesValue = ["product", "products", "lanes", "coverage-min"].includes(key);
    if (consumesValue && (typeof value !== "string" || value.trim() === "")) {
      throw new Error(`--${key} requires a non-empty value`);
    }
    if (key === "json") {
      options.json = true;
    } else if (key === "keep-temp") {
      options.keepTemp = true;
    } else if (key === "product" || key === "products") {
      options.products.push(
        ...value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
      );
      if (inlineValue === undefined) index += 1;
    } else if (key === "lanes") {
      options.lanes = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      if (options.lanes.length === 0) {
        throw new Error("--lanes must name at least one lane");
      }
      if (inlineValue === undefined) index += 1;
    } else if (key === "coverage-min") {
      options.coverageMinimum = Number(value);
      if (!Number.isFinite(options.coverageMinimum)) {
        throw new Error(`--coverage-min must be numeric, got ${value}`);
      }
      if (inlineValue === undefined) index += 1;
    } else if (!consumesValue) {
      throw new Error(`unknown argument ${arg}`);
    }
  }
  options.products = [...new Set(options.products)];
  return options;
}

function printStaticResult(result) {
  if (result.errors.length === 0) {
    console.log(
      `fleet-verify static: pass (${result.controlledCount} controlled packages, 0 findings)`,
    );
    return;
  }
  console.error("fleet-verify static: fail");
  for (const error of result.errors) {
    console.error(`- ${error.product}/${error.check}: ${error.message}`);
  }
}

function printPresentationResult(result) {
  if (result.errors.length === 0) {
    console.log(
      `fleet-verify presentation: pass (${result.checkedCount} public repositories, ${result.skipped.length} deliberate exclusions)`,
    );
  } else {
    console.error("fleet-verify presentation: fail");
    for (const error of result.errors) {
      console.error(`- ${error}`);
    }
  }
  for (const skipped of result.skipped) {
    console.log(`  skipped ${skipped.product}: ${skipped.reason}`);
  }
}

function printDeepResult(result) {
  const state = result.ok ? "pass" : "fail";
  console.log(`fleet-verify deep ${result.product}: ${state}`);
  for (const lane of result.lanes) {
    console.log(`- ${lane.lane}: ${lane.ok ? "pass" : "fail"}`);
    if (lane.coverage) {
      console.log(
        `  coverage: ${lane.coverage.linesHit}/${lane.coverage.linesFound} lines (${lane.coverage.percent.toFixed(2)}%)`,
      );
    }
    if (lane.problem) {
      console.log(`  problem: ${lane.problem}`);
    }
    if (lane.diagnostics) {
      const diagnostics = lane.diagnostics;
      console.log(
        `  diagnosis: ${diagnostics.classification} - ${diagnostics.classificationReason}`,
      );
      if (diagnostics.failingPackage) {
        const chain = diagnostics.minimalDependencyChain?.map((entry) => entry.name).join(" -> ");
        console.log(
          `  failing package: ${diagnostics.failingPackage.name}@${diagnostics.failingPackage.version ?? "unknown"}; chain: ${chain || "<unresolved>"}`,
        );
      }
      const baseline = diagnostics.directLowerBounds.baseline;
      const baselineText = baseline
        ? ` since ${baseline.version ?? "unknown"} (${baseline.commit.slice(0, 7)})`
        : "";
      console.log(
        `  direct lower bounds: ${diagnostics.directLowerBounds.status}${baselineText}; changes: ${diagnostics.directLowerBounds.changes.length}`,
      );
    }
    for (const failed of lane.steps.filter((stepResult) => !stepResult.ok)) {
      console.log(`  failed step ${failed.name}: ${failed.command}`);
      if (failed.outputTail) {
        console.log(failed.outputTail.split("\n").slice(-12).join("\n"));
      }
    }
  }
  if (result.temporaryRoot) {
    console.log(`  temporary copy retained at ${result.temporaryRoot}`);
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const fleet = loadFleet(process.cwd());

  if (options.mode === "static") {
    const errors = auditStaticFleet(fleet);
    const result = {
      mode: "static",
      ok: errors.length === 0,
      controlledCount: fleet.products.filter(
        (product) => product.status === "active" && product.catalog?.publication === "controlled",
      ).length,
      errors,
    };
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      printStaticResult(result);
    }
    process.exitCode = result.ok ? 0 : 1;
    return;
  }

  if (options.mode === "presentation") {
    const owner = githubOwner(fleet.products.find((product) => product.remote)?.remote);
    if (!owner) {
      throw new Error("cannot derive GitHub owner from roster remotes");
    }
    const expected = expectedGitHubPresentation(fleet);
    const repositories = await fetchPublicRepositories(owner);
    const comparison = compareGitHubPresentation(expected, repositories, fleet);
    const result = {
      mode: "presentation",
      ok: comparison.errors.length === 0,
      checkedCount: expected.size,
      ...comparison,
    };
    if (options.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      printPresentationResult(result);
    }
    process.exitCode = result.ok ? 0 : 1;
    return;
  }

  if (options.mode === "deep") {
    if (options.products.length === 0) {
      throw new Error("deep mode requires --product <id> or --products <id,id>");
    }
    const results = options.products.map((product) =>
      runDeepVerification(fleet, product, {
        lanes: options.lanes,
        coverageMinimum: options.coverageMinimum,
        keepTemp: options.keepTemp,
      }),
    );
    const aggregate = { mode: "deep", ok: results.every((result) => result.ok), results };
    if (options.json) {
      console.log(JSON.stringify(aggregate, null, 2));
    } else {
      for (const result of results) {
        printDeepResult(result);
      }
    }
    process.exitCode = aggregate.ok ? 0 : 1;
    return;
  }

  throw new Error(`unknown mode ${options.mode}; expected static, presentation, or deep`);
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  main().catch((error) => {
    console.error(`fleet-verify: ${error.message}`);
    process.exitCode = 1;
  });
}
