// Controlled lower-deps diagnostics probe.
//
// Reproduces a historical lower-dependency failure shape end-to-end without
// touching the real product working tree or the live release ledger: the fleet
// closure is copied exactly as in `deep` mode, one direct dependency line is
// removed from the disposable copy's pubspec.yaml only, and then the real
// lower-deps lane runs on the mutated copy. The mutation never leaves the
// temporary root.
//
// Use this probe before changing diagnostic heuristics — the reproduction is
// the evidence that machine diagnostics still match a known failure shape.
//
//   node scripts/probe-lower-deps-diagnostics.mjs --product cross_file_manager --remove-dependency platform
//
// Exit code is 0 whenever the probe machinery itself ran; the lane outcome is
// data inside the JSON report on stdout. Progress and warnings go to stderr.
//
// test-adjacency: exercised manually; expensive Dart/Flutter lanes remain
// explicit local runs and are not part of the root test suite.

import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import { copyFleetClosure, loadFleet, runLowerDependenciesLane } from "./fleet-verify.mjs";

function failFast(message) {
  console.error(`probe-lower-deps-diagnostics: ${message}`);
  process.exit(2);
}

function parseArgs(argv) {
  const options = { product: null, removeDependency: null, keepTemp: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const inlineValue = arg.includes("=") ? arg.slice(arg.indexOf("=") + 1) : null;
    const name = arg.split("=")[0];
    const value = () => {
      if (inlineValue !== null) {
        return inlineValue;
      }
      index += 1;
      return argv[index];
    };
    if (name === "--product") {
      options.product = value();
    } else if (name === "--remove-dependency") {
      options.removeDependency = value();
    } else if (name === "--keep-temp") {
      options.keepTemp = true;
    } else {
      failFast(`unknown argument ${arg}`);
    }
  }
  if (!options.product) {
    failFast("--product is required");
  }
  if (!/^[a-z0-9_]+$/.test(options.removeDependency ?? "")) {
    failFast("--remove-dependency must be a lowercase pub package name");
  }
  return options;
}

// Removes exactly one direct dependency line from a pubspec.yaml text.
// Line-oriented surgery preserves every other byte of the file; a YAML
// round-trip would reformat unrelated content. Refuses missing entries,
// ambiguous matches, and multiline entries instead of guessing.
export function removeDirectDependencyLine(text, name) {
  const lines = text.split("\n");
  let section = null;
  const matches = [];
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (/^\S/.test(line)) {
      // A non-indented line either opens a new section or ends the scan state.
      section = /^([^\s#][^:]*):\s*$/.test(line) ? line.slice(0, line.indexOf(":")) : null;
      continue;
    }
    if (section !== "dependencies") {
      continue;
    }
    if (new RegExp(`^\\s+${name}\\s*:`).test(line)) {
      matches.push(index);
    }
  }
  if (matches.length === 0) {
    throw new Error(`no direct dependency line for ${name} found in the dependencies section`);
  }
  if (matches.length > 1) {
    throw new Error(`ambiguous: ${matches.length} lines declare ${name}`);
  }
  const removed = lines[matches[0]];
  if (/:\s*$/.test(removed)) {
    throw new Error(`${name} is a multiline dependency entry; refusing partial removal`);
  }
  lines.splice(matches[0], 1);
  return { text: lines.join("\n"), removedLine: removed.trim() };
}

function removeTempRoot(root) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      rmSync(root, { recursive: true, force: true });
      if (!existsSync(root)) {
        return true;
      }
    } catch {
      // Windows can keep a child-process working directory locked briefly
      // after process exit; retrying absorbs that latency.
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  }
  return !existsSync(root);
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const root = resolve(process.cwd());
  const fleet = loadFleet(root);
  const product = fleet.products.find((candidate) => candidate.id === options.product);
  if (!product) {
    failFast(`unknown product ${options.product}`);
  }
  if (!product.pubspec) {
    failFast(`product ${options.product} has no root pubspec.yaml`);
  }
  const constraint = product.pubspec.dependencies?.[options.removeDependency];
  if (constraint == null) {
    failFast(
      `${options.removeDependency} is not a direct dependency of ${options.product}; ` +
        "removing a non-direct entry cannot reproduce a lower-deps failure shape",
    );
  }
  if (typeof constraint !== "string") {
    failFast(`${options.removeDependency} is not a plain hosted constraint; refusing to probe it`);
  }

  const tempRoot = mkdtempSync(join(tmpdir(), "lower-deps-probe-"));
  console.error(`probe: copying ${options.product} closure into ${tempRoot}`);
  try {
    const copy = copyFleetClosure(fleet, options.product, join(tempRoot, "products"));
    const pubspecPath = join(copy.target.destination, "pubspec.yaml");
    const before = readFileSync(pubspecPath, "utf8");
    const mutation = removeDirectDependencyLine(before, options.removeDependency);
    writeFileSync(pubspecPath, mutation.text, "utf8");
    const after = readFileSync(pubspecPath, "utf8");
    if (after.includes(mutation.removedLine)) {
      failFast("mutation verification failed: the dependency line is still present in the copy");
    }
    console.error(
      `probe: removed direct dependency line "${mutation.removedLine}" in the disposable copy only`,
    );
    console.error("probe: running the real lower-deps lane on the mutated copy");

    const lane = runLowerDependenciesLane(copy);
    lane.copiedDependencies = copy.dependencies.map((entry) => entry.product.id);

    const report = {
      probe: {
        product: options.product,
        packageManager: product.pubspec.dependencies?.flutter ? "flutter" : "dart",
        removedDependency: options.removeDependency,
        removedLine: mutation.removedLine,
        realProductTouched: false,
        liveLedgerTouched: false,
      },
      lane,
    };
    process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  } finally {
    if (options.keepTemp) {
      console.error(`probe: keeping temporary root ${tempRoot}`);
    } else if (!removeTempRoot(tempRoot)) {
      console.error(`probe: warning — could not fully remove ${tempRoot}; remove it manually`);
    }
  }
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(2);
  });
}
