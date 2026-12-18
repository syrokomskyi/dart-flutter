// requirement verification-depth-local-only (operator direction 2026-12-16):
// deepen fleet verification without adding GitHub CI load. These tests cover
// the local verifier's static policy, metadata comparisons, closure planning,
// and coverage parsing; expensive Dart/Flutter lanes remain explicit local runs.

import { afterEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import {
  auditStaticFleet,
  classifyLowerDepsFailure,
  compareDirectLowerBounds,
  compareGitHubPresentation,
  compareLowerBoundsWithPublishedBaseline,
  copyGitMetadata,
  expectedGitHubPresentation,
  extractFailurePackageEvidence,
  internalDependencyClosure,
  isNontrivialWasmProbe,
  loadFleet,
  parseDartVmCoverageDocuments,
  parseLcovCoverage,
  parsePubDepsDocument,
  productTestArguments,
  readWasmSmokeProbes,
  renderPubspecOverrides,
  selectFailingPackage,
  shortestDependencyChain,
} from "../scripts/fleet-verify.mjs";
import { fleetCheckoutState } from "./fleet-checkout.mjs";

const SCRIPT = resolve("scripts/fleet-verify.mjs");
const tempRoots = [];
const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function makeProduct(id, name, dependencies = {}, devDependencies = {}) {
  return {
    id,
    path: `products/${id}`,
    remote: `git@github.com:example/${id}.git`,
    status: "active",
    pubspec: {
      name,
      dependencies,
      dev_dependencies: devDependencies,
    },
    catalog: {
      publication: "controlled",
    },
  };
}

function writeFleetFixture(root) {
  mkdirSync(join(root, "system"), { recursive: true });
  mkdirSync(join(root, "products", "alpha"), { recursive: true });
  writeFileSync(
    join(root, "system", "products.yaml"),
    [
      "schema: forge/business-roster@1",
      "products:",
      "  - id: alpha",
      "    path: products/alpha",
      "    remote: git@github.com:example/alpha.git",
      "    profile: forge-shell",
      "    status: active",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "system", "products-catalog.yaml"),
    [
      "schema: warpgogol/products-catalog@1",
      "products:",
      "  alpha:",
      '    description: "Alpha package"',
      "    kind: package",
      "    lifecycle: active",
      "    ownership: original",
      "    publication: controlled",
      "    maintenance: manual",
      "",
    ].join("\n"),
  );
  writeFileSync(
    join(root, "products", "alpha", "pubspec.yaml"),
    [
      "name: alpha",
      'description: "too short\\nline"',
      "version: 1.0",
      "repository: https://github.com/stale/alpha",
      "environment:",
      '  sdk: ">=2.19.0"',
      "topics:",
      "  - INVALID_TOPIC",
      "dependencies:",
      "  beta:",
      "    path: ../beta",
      "",
    ].join("\n"),
  );
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("fleet verification harness", () => {
  fleetIt("keeps the committed controlled fleet within the offline static policy", () => {
    const fleet = loadFleet(process.cwd());
    expect(
      auditStaticFleet(fleet),
      "Static fleet verification must stay green; inspect the named product/check before changing either the product or the policy.",
    ).toEqual([]);
  });

  fleetIt("exposes a passing static CLI contract for the root test suite", () => {
    const result = spawnSync(process.execPath, [SCRIPT, "static"], {
      cwd: process.cwd(),
      encoding: "utf8",
    });
    expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
    expect(result.stdout).toContain("fleet-verify static: pass");
  });

  it("excludes a product-declared network tag from hermetic test lanes", () => {
    const root = mkdtempSync(join(tmpdir(), "fleet-verify-test-tags-"));
    tempRoots.push(root);
    writeFileSync(join(root, "dart_test.yaml"), "tags:\n  network:\n");

    expect(productTestArguments(root)).toEqual(["test", "--exclude-tags", "network"]);
    expect(productTestArguments(root, ["--coverage=coverage/vm"])).toEqual([
      "test",
      "--coverage=coverage/vm",
      "--exclude-tags",
      "network",
    ]);
  });

  it("leaves product test arguments unchanged without a network tag declaration", () => {
    const root = mkdtempSync(join(tmpdir(), "fleet-verify-test-tags-"));
    tempRoots.push(root);

    expect(productTestArguments(root)).toEqual(["test"]);
    writeFileSync(join(root, "dart_test.yaml"), "tags:\n  integration:\n");
    expect(productTestArguments(root)).toEqual(["test"]);
  });

  it("rejects missing or vacuous CLI values instead of failing ambiguously", () => {
    const missingProduct = spawnSync(process.execPath, [SCRIPT, "deep", "--product"], {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 10_000,
    });
    expect(missingProduct.status).toBe(1);
    expect(missingProduct.stderr).toContain("--product requires a non-empty value");

    const vacuousLanes = spawnSync(
      process.execPath,
      [SCRIPT, "deep", "--product", "alpha", "--lanes", ",,,"],
      { cwd: process.cwd(), encoding: "utf8", timeout: 10_000 },
    );
    expect(vacuousLanes.status).toBe(1);
    expect(vacuousLanes.stderr).toContain("--lanes must name at least one lane");
  }, 15_000);

  fleetIt("keeps curated Wasm probes tied to controlled package entrypoints", () => {
    const fleet = loadFleet(process.cwd());
    const probes = readWasmSmokeProbes(process.cwd());
    expect([...probes.keys()].sort()).toEqual(
      [
        "astronomical_measurements",
        "dart_tiledmap",
        "domain_aim",
        "domain_available",
        "domain_price",
        "id_gen",
        "json_dart",
        "pure_dart_ui",
        "thematic_images",
        "thematic_names",
        "uni_color_model",
        "uni_color_name",
        "uni_color_palette",
      ].sort(),
    );

    for (const [productId, source] of probes) {
      const product = fleet.products.find((candidate) => candidate.id === productId);
      expect(product, productId).toBeDefined();
      expect(source, productId).toContain(
        `package:${product.pubspec.name}/${product.pubspec.name}.dart`,
      );
      expect(isNontrivialWasmProbe(source), productId).toBe(true);
    }
  });

  fleetIt("keeps the Uni Color Wasm probe consistent with documented alpha discard", () => {
    const probe = readWasmSmokeProbes(process.cwd()).get("uni_color_model");
    expect(probe).toContain("hsl.channel0 != null");
    expect(probe).not.toContain("hsl.channel0 == null");
  });

  it("rejects import-only Wasm probes because tree shaking makes them vacuous", () => {
    expect(isNontrivialWasmProbe("import 'package:alpha/alpha.dart';\n\nvoid main() {}\n")).toBe(
      false,
    );
    expect(
      isNontrivialWasmProbe(
        "import 'package:alpha/alpha.dart';\n\nvoid main() {\n  if (alpha() == null) throw StateError('probe');\n}\n",
      ),
    ).toBe(true);
  });

  it("reports concrete static violations instead of a generic failure", () => {
    const root = mkdtempSync(join(tmpdir(), "fleet-verify-fixture-"));
    tempRoots.push(root);
    writeFleetFixture(root);

    const errors = auditStaticFleet(loadFleet(root));
    const messages = errors.map((error) => `${error.check}: ${error.message}`).join("\n");
    expect(messages).toContain("pubspec repository");
    expect(messages).toContain("single line");
    expect(messages).toContain("60..180 characters");
    expect(messages).toContain("ordinary semver");
    expect(messages).toContain("Dart SDK constraint");
    expect(messages).toContain("invalid lowercase");
    expect(messages).toContain("publish-blocking path dependency dependencies.beta");
    expect(messages).toContain("missing LICENSE");
    expect(messages).toContain("no CI workflow");
  });

  it("copies target git metadata without stale lock files", () => {
    const root = mkdtempSync(join(tmpdir(), "fleet-verify-git-copy-"));
    tempRoots.push(root);
    const source = join(root, "source");
    const destination = join(root, "destination");
    mkdirSync(join(source, ".git", "refs"), { recursive: true });
    writeFileSync(join(source, ".git", "HEAD"), "ref: refs/heads/main\n");
    writeFileSync(join(source, ".git", "index.lock"), "stale concurrent lock\n");

    expect(copyGitMetadata(source, destination)).toBe("copied");
    expect(existsSync(join(destination, ".git", "HEAD"))).toBe(true);
    expect(existsSync(join(destination, ".git", "index.lock"))).toBe(false);
    expect(copyGitMetadata(join(root, "absent"), join(root, "other"))).toBe("missing");
  });

  it("resolves internal dependencies transitively by package name", () => {
    const target = makeProduct("target", "target", { dep_one: "^1.0.0" }, { dep_two: "^1.0.0" });
    const depOne = makeProduct("dep_one", "dep_one", { dep_leaf: "^1.0.0" });
    const depTwo = makeProduct("dep_two", "dep_two");
    const depLeaf = makeProduct("dep_leaf", "dep_leaf");
    const externalOnly = makeProduct("external_only", "external_only");
    const fleet = { products: [target, depOne, depTwo, depLeaf, externalOnly] };

    const closure = internalDependencyClosure(fleet, "target");
    expect(closure.map((product) => product.id)).toEqual(["dep_leaf", "dep_one", "dep_two"]);

    const runtimeClosure = internalDependencyClosure(fleet, "target", {
      sections: ["dependencies"],
    });
    expect(runtimeClosure.map((product) => product.id)).toEqual(["dep_leaf", "dep_one"]);
  });

  it("renders local pubspec overrides for copied fleet dependency closures", () => {
    const dependency = makeProduct("uni_color_model", "uni_color_model");
    expect(renderPubspecOverrides([dependency])).toBe(
      "dependency_overrides:\n  uni_color_model:\n    path: ../uni_color_model\n",
    );
  });

  it("parses aggregate line coverage from lcov records", () => {
    const coverage = parseLcovCoverage(
      [
        "SF:lib/a.dart",
        "DA:1,1",
        "DA:2,0",
        "LF:2",
        "LH:1",
        "end_of_record",
        "SF:lib/b.dart",
        "DA:1,3",
        "DA:2,1",
        "LF:2",
        "LH:2",
        "end_of_record",
        "",
      ].join("\n"),
    );
    expect(coverage).toEqual({ files: 2, linesHit: 3, linesFound: 4, percent: 75 });
  });

  it("merges Dart VM coverage by source line and ignores non-product libraries", () => {
    const productRoot = resolve("products", "alpha");
    const fileSource = pathToFileURL(join(productRoot, "lib", "b.dart")).href;
    const coverage = parseDartVmCoverageDocuments(
      [
        {
          coverage: [
            { source: "package:alpha/src/a.dart", hits: [1, 1, 2, 0] },
            { source: "package:beta/src/ignored.dart", hits: [1, 1] },
            { source: fileSource, hits: [1, 1, 2, 0] },
          ],
        },
        {
          coverage: [{ source: "package:alpha/src/a.dart", hits: [2, 2] }],
        },
      ],
      "alpha",
      productRoot,
    );

    expect(coverage).toEqual({ files: 2, linesHit: 3, linesFound: 4, percent: 75 });
  });

  fleetIt("derives controlled GitHub presentation from pubspec metadata", () => {
    const fleet = loadFleet(process.cwd());
    const expected = expectedGitHubPresentation(fleet);

    expect(expected.size).toBe(30);
    expect(expected.has("thematic_images")).toBe(false);
    expect(expected.has("base_server")).toBe(false);
    expect(expected.get("wfile")).toEqual({
      product: "wfile",
      repo: "wfile",
      description:
        "Read and write JSON, image, text, binary, and XML files with one-line calls in Dart: typed content accessors, MIME type detection, and platform-independent path handling.",
      homepage: "https://pub.dev/packages/wfile",
      topics: ["crossplatform", "files", "filesystem", "image", "xml"],
    });
  });

  it("compares GitHub presentation exactly while normalizing absent remote fields", () => {
    const fleet = {
      products: [
        {
          id: "alpha",
          status: "active",
          remote: "git@github.com:example/alpha.git",
        },
      ],
    };
    const expected = new Map([
      [
        "alpha",
        {
          product: "alpha",
          repo: "alpha",
          description: "Alpha description",
          homepage: "https://pub.dev/packages/alpha",
          topics: ["alpha", "tools"],
        },
      ],
    ]);

    const passing = compareGitHubPresentation(
      expected,
      [
        {
          name: "alpha",
          description: "Alpha description",
          homepage: "https://pub.dev/packages/alpha",
          topics: ["tools", "alpha"],
        },
      ],
      fleet,
    );
    expect(passing.errors).toEqual([]);

    const failing = compareGitHubPresentation(
      expected,
      [{ name: "alpha", description: null, homepage: null, topics: ["alpha"] }],
      fleet,
    );
    expect(failing.errors.join("\n")).toContain("description differs");
    expect(failing.errors.join("\n")).toContain("homepage is <empty>");
    expect(failing.errors.join("\n")).toContain("topics are [alpha]");
  });

  it("extracts hosted-cache and package-uri evidence from compiler output", () => {
    const evidence = extractFailurePackageEvidence(
      [
        "C:\\Users\\x\\AppData\\Local\\Pub\\Cache\\hosted\\pub.dev\\platform-3.0.0\\lib\\src\\interface\\platform.dart:61:67: Error: The getter 'packageRoot' isn't defined.",
        "/home/x/.pub-cache/hosted/pub.dev/process-5.0.0/lib/src/process.dart:12:3: Error: example.",
        "package:platform/src/interface/platform.dart",
      ].join("\n"),
    );

    expect(evidence).toEqual({
      hosted: [
        { name: "platform", version: "3.0.0" },
        { name: "process", version: "5.0.0" },
      ],
      packageUris: ["platform"],
    });
  });

  it("parses pub deps JSON and derives the shortest dependency chain", () => {
    const document = parsePubDepsDocument(
      JSON.stringify({
        root: "alpha",
        packages: [
          {
            name: "alpha",
            version: "1.0.0",
            kind: "root",
            source: "root",
            dependencies: ["process"],
          },
          {
            name: "process",
            version: "5.0.0",
            kind: "direct",
            source: "hosted",
            dependencies: ["platform"],
          },
          {
            name: "platform",
            version: "3.0.0",
            kind: "transitive",
            source: "hosted",
            dependencies: [],
          },
        ],
      }),
    );

    expect(shortestDependencyChain(document, "platform")).toEqual([
      { name: "alpha", version: "1.0.0", kind: "root", source: "root" },
      { name: "process", version: "5.0.0", kind: "direct", source: "hosted" },
      { name: "platform", version: "3.0.0", kind: "transitive", source: "hosted" },
    ]);
    expect(shortestDependencyChain(document, "absent")).toBeNull();
  });

  it("selects the strongest failing package candidate present in the resolution", () => {
    const document = parsePubDepsDocument(
      JSON.stringify({
        root: "alpha",
        packages: [
          { name: "alpha", version: "1.0.0", kind: "root", source: "root", dependencies: [] },
          {
            name: "platform",
            version: "3.0.0",
            kind: "transitive",
            source: "hosted",
            dependencies: [],
          },
        ],
      }),
    );

    expect(
      selectFailingPackage(
        { hosted: [{ name: "platform", version: "3.0.0" }], packageUris: [] },
        document,
      ),
    ).toEqual({ name: "platform", version: "3.0.0", evidence: "hosted-cache-path" });
    expect(selectFailingPackage({ hosted: [], packageUris: ["platform"] }, document)).toEqual({
      name: "platform",
      version: "3.0.0",
      evidence: "package-uri",
    });
  });

  it("compares direct lower bounds without reporting upper-bound-only edits", () => {
    const before = {
      dependencies: {
        meta: "^1.18.0",
        process: "^5.0.0",
      },
      dev_dependencies: {
        test: "^1.29.0",
      },
    };
    const after = {
      dependencies: {
        meta: "^1.19.0",
        platform: "^3.2.0",
        process: ">=5.0.0 <6.0.0",
      },
      dev_dependencies: {
        test: "^1.29.0",
      },
    };

    expect(compareDirectLowerBounds(before, after)).toEqual([
      {
        section: "dependencies",
        package: "meta",
        before: "1.18.0",
        after: "1.19.0",
        beforeConstraint: "^1.18.0",
        afterConstraint: "^1.19.0",
        kind: "raised",
      },
      {
        section: "dependencies",
        package: "platform",
        before: null,
        after: "3.2.0",
        beforeConstraint: null,
        afterConstraint: "^3.2.0",
        kind: "added",
      },
    ]);
  });

  it("classifies unchanged lower bounds as legacy debt and related changes as candidate regressions", () => {
    const chain = [{ name: "alpha" }, { name: "process" }, { name: "platform" }];

    expect(
      classifyLowerDepsFailure({
        failingPackage: null,
        dependencyChain: null,
        directLowerBounds: { status: "unchanged", changes: [] },
      }).classification,
    ).toBe("legacy-debt");
    expect(
      classifyLowerDepsFailure({
        failingPackage: { name: "platform" },
        dependencyChain: chain,
        directLowerBounds: {
          status: "changed",
          changes: [{ package: "process", kind: "lowered" }],
        },
      }).classification,
    ).toBe("candidate-regression");
    expect(
      classifyLowerDepsFailure({
        failingPackage: { name: "platform" },
        dependencyChain: chain,
        directLowerBounds: {
          status: "changed",
          changes: [{ package: "unrelated", kind: "lowered" }],
        },
      }).classification,
    ).toBe("inconclusive");
    expect(
      classifyLowerDepsFailure({
        failingPackage: { name: "platform" },
        dependencyChain: chain,
        directLowerBounds: { status: "unavailable", changes: [] },
      }).classification,
    ).toBe("inconclusive");
  });

  it("compares current direct lower bounds with the latest proven release commit", () => {
    const root = mkdtempSync(join(tmpdir(), "fleet-verify-lower-baseline-"));
    tempRoots.push(root);
    const productRoot = join(root, "repo");
    mkdirSync(join(root, "system"), { recursive: true });
    mkdirSync(productRoot, { recursive: true });

    const git = (args) => {
      const result = spawnSync("git", args, { cwd: productRoot, encoding: "utf8" });
      expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
      return result.stdout.trim();
    };
    git(["init"]);
    writeFileSync(
      join(productRoot, "pubspec.yaml"),
      ["name: alpha", "dependencies:", "  process: ^5.0.0", ""].join("\n"),
    );
    git(["add", "pubspec.yaml"]);
    git([
      "-c",
      "user.name=fleet-test",
      "-c",
      "user.email=fleet-test@localhost",
      "commit",
      "-m",
      "baseline",
    ]);
    const commit = git(["rev-parse", "HEAD"]);

    writeFileSync(
      join(root, "system", "products-releases.generated.yaml"),
      [
        "schema: warpgogol/products-releases@1",
        "releases:",
        '  - product: "alpha"',
        '    package: "alpha"',
        '    version: "1.0.0"',
        '    publishedAt: "2026-01-01T00:00:00Z"',
        `    commit: "${commit}"`,
        "",
      ].join("\n"),
    );
    writeFileSync(
      join(productRoot, "pubspec.yaml"),
      ["name: alpha", "dependencies:", "  process: ^5.0.0", "  platform: ^3.2.0", ""].join("\n"),
    );

    const comparison = compareLowerBoundsWithPublishedBaseline({
      controlPlaneRoot: root,
      productRoot,
      productId: "alpha",
      currentPubspec: {
        dependencies: {
          process: "^5.0.0",
          platform: "^3.2.0",
        },
      },
    });

    expect(comparison.status).toBe("changed");
    expect(comparison.baseline).toEqual({
      version: "1.0.0",
      commit,
      publishedAt: "2026-01-01T00:00:00Z",
    });
    expect(comparison.changes).toEqual([
      {
        section: "dependencies",
        package: "platform",
        before: null,
        after: "3.2.0",
        beforeConstraint: null,
        afterConstraint: "^3.2.0",
        kind: "added",
      },
    ]);
  });
});
