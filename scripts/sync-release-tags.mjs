// Implements the local release-navigation policy: every proven controlled
// pub.dev release in system/products-releases.generated.yaml has an annotated
// git tag in its product repository. Tags are created locally only; pushing
// them remains an explicit fleet-push operation.
//
//   node scripts/sync-release-tags.mjs           — offline tag validation
//   node scripts/sync-release-tags.mjs --create  — create missing annotated tags locally
//
// test-adjacency: covered by test/release-tags.test.mjs
// (regression release-tag-provenance-drift)

import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parse as parseYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const CATALOG_PATH = "system/products-catalog.yaml";
const LEDGER_PATH = "system/products-releases.generated.yaml";
const LEDGER_SCHEMA = "warpgogol/products-releases@1";

const createMode = process.argv.includes("--create");

function fail(message) {
  console.error(`sync-release-tags: ${message}`);
  process.exit(1);
}

function readYaml(path, description) {
  try {
    return parseYaml(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`cannot read ${description} ${path}: ${error.message}`);
  }
}

function loadControlPlane() {
  const roster = readYaml(ROSTER_PATH, "roster");
  const catalog = readYaml(CATALOG_PATH, "catalog");
  if (roster?.schema !== "forge/business-roster@1" || !Array.isArray(roster.products)) {
    fail(`${ROSTER_PATH} is not a forge/business-roster@1 document`);
  }
  if (catalog?.schema !== "warpgogol/products-catalog@1") {
    fail(`${CATALOG_PATH} schema is not warpgogol/products-catalog@1`);
  }
  return {
    roster: new Map(roster.products.map((product) => [product.id, product])),
    catalog: catalog.products ?? {},
  };
}

function controlledProducts({ roster, catalog }) {
  return [...roster.values()]
    .filter(
      (product) => product.status === "active" && catalog[product.id]?.publication === "controlled",
    )
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function gitText(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
}

function gitOk(args, cwd) {
  return spawnSync("git", args, { cwd, stdio: "ignore" }).status === 0;
}

export function releaseTagName(release) {
  return `v${release.version}`;
}

export function requiredReleaseTags(ledger) {
  if (ledger?.schema !== LEDGER_SCHEMA || !Array.isArray(ledger.releases)) {
    throw new Error(`${LEDGER_PATH} is not a ${LEDGER_SCHEMA} document`);
  }
  return ledger.releases.map((release) => ({
    product: release.product,
    package: release.package,
    version: release.version,
    commit: release.commit,
    tag: releaseTagName(release),
  }));
}

export function inspectReleaseTag(productPath, expected) {
  const ref = `refs/tags/${expected.tag}`;
  if (!gitOk(["rev-parse", "--verify", ref], productPath)) {
    return { status: "missing", problem: `tag ${expected.tag} is absent` };
  }
  const objectType = gitText(["cat-file", "-t", ref], productPath);
  if (objectType !== "tag") {
    return { status: "invalid", problem: `tag ${expected.tag} is not annotated` };
  }
  const peeled = gitText(["rev-parse", `${ref}^{}`], productPath);
  if (peeled !== expected.commit) {
    return {
      status: "invalid",
      problem: `tag ${expected.tag} points at ${peeled}, not proven release commit ${expected.commit}`,
    };
  }
  return { status: "ok", problem: null };
}

function commitCarriesReleasePubspec(productPath, expected) {
  try {
    const pubspec = parseYaml(gitText(["show", `${expected.commit}:pubspec.yaml`], productPath));
    return pubspec?.name === expected.package && pubspec?.version === expected.version;
  } catch {
    return false;
  }
}

function createAnnotatedTag(productPath, expected) {
  if (!commitCarriesReleasePubspec(productPath, expected)) {
    return `release commit does not carry ${expected.package}@${expected.version}`;
  }
  const result = spawnSync(
    "git",
    ["tag", "-a", expected.tag, expected.commit, "-m", `${expected.package} ${expected.version}`],
    { cwd: productPath, encoding: "utf8" },
  );
  if (result.status !== 0) {
    return (result.stderr || result.stdout || `git tag exited ${result.status}`).trim();
  }
  return null;
}

function syncTags(controlPlane, { create }) {
  const ledger = readYaml(LEDGER_PATH, "release ledger");
  const required = requiredReleaseTags(ledger);
  const errors = [];
  let okCount = 0;
  let createdCount = 0;
  let missingCount = 0;

  for (const expected of required) {
    const product = controlPlane.roster.get(expected.product);
    if (!product) {
      errors.push(`${expected.product}: product is absent from ${ROSTER_PATH}`);
      continue;
    }
    const productPath = join(process.cwd(), product.path);
    let inspection = inspectReleaseTag(productPath, expected);
    if (inspection.status === "missing" && create) {
      const createError = createAnnotatedTag(productPath, expected);
      if (createError === null) {
        createdCount += 1;
        inspection = inspectReleaseTag(productPath, expected);
      } else {
        inspection = { status: "invalid", problem: createError };
      }
    }

    if (inspection.status === "ok") {
      okCount += 1;
    } else {
      if (inspection.status === "missing") {
        missingCount += 1;
      }
      errors.push(`${expected.product}@${expected.version}: ${inspection.problem}`);
    }
  }

  return { requiredCount: required.length, okCount, createdCount, missingCount, errors };
}

function main() {
  const controlPlane = loadControlPlane();
  const controlled = controlledProducts(controlPlane);
  const result = syncTags(controlPlane, { create: createMode });
  if (result.errors.length > 0) {
    fail(`release tag validation failed:\n- ${result.errors.join("\n- ")}`);
  }
  const action = createMode ? `, ${result.createdCount} created` : "";
  console.log(
    `sync-release-tags: ${result.okCount}/${result.requiredCount} proven releases have annotated tags across ${controlled.length} controlled products${action}`,
  );
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  main();
}
