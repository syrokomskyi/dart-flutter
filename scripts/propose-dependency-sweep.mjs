// Implements the local dependency-sweep workstream: produce an operator-reviewable
// report of direct hosted dependencies whose constraints exclude a newer stable
// pub.dev release. Products are copied to disposable directories and lockfiles are
// removed there so library lock state cannot masquerade as constraint drift.
//
//   node scripts/propose-dependency-sweep.mjs           — refresh the report from pub.dev
//   node scripts/propose-dependency-sweep.mjs --check   — offline report validation
//
// test-adjacency: covered by test/dependency-sweep.test.mjs
// (regression dependency-sweep-lockfile-noise)

import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parse as parseYaml, stringify as stringifyYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const CATALOG_PATH = "system/products-catalog.yaml";
const REPORT_PATH = "system/dependency-sweep.generated.yaml";
const REPORT_SCHEMA = "warpgogol/dependency-sweep@1";
const ADOPTION_FLOOR_DAYS = 7;
const COMMAND_TIMEOUT_MS = 180_000;

const checkMode = process.argv.includes("--check");

function fail(message) {
  console.error(`propose-dependency-sweep: ${message}`);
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

function readRootPubspec(product) {
  const path = join(product.path, "pubspec.yaml");
  if (!existsSync(path)) {
    return null;
  }
  return parseYaml(readFileSync(path, "utf8"));
}

function dependencyConstraint(pubspec, dependency, kind) {
  const section = kind === "dev" ? pubspec?.dev_dependencies : pubspec?.dependencies;
  const value = section?.[dependency];
  if (typeof value === "string") {
    return value;
  }
  if (typeof value?.version === "string") {
    return value.version;
  }
  return null;
}

function copyProductForSweep(product, destination) {
  mkdirSync(dirname(destination), { recursive: true });
  cpSync(product.path, destination, {
    recursive: true,
    filter(source) {
      const name = source.split(/[\\/]/).pop();
      return ![".git", ".dart_tool", "build", "coverage", ".pub"].includes(name);
    },
  });
  for (const lockfile of ["pubspec.lock", "pubspec_overrides.yaml"]) {
    const path = join(destination, lockfile);
    if (existsSync(path)) {
      rmSync(path);
    }
  }
}

function runDartPubOutdated(cwd) {
  const command = "dart pub outdated --json --no-prereleases --no-dependency-overrides";
  const result = spawnSync(command, {
    cwd,
    shell: true,
    encoding: "utf8",
    timeout: COMMAND_TIMEOUT_MS,
    maxBuffer: 32 * 1024 * 1024,
  });
  return {
    status: result.status,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
    error: result.error?.message ?? null,
  };
}

export function parseOutdatedDocument(text) {
  const document = JSON.parse(text);
  if (!Array.isArray(document?.packages)) {
    throw new Error("dart pub outdated JSON lacks a packages list");
  }
  return document.packages;
}

function versionOf(entry, field) {
  const version = entry?.[field]?.version;
  return typeof version === "string" ? version : null;
}

export function extractOutdatedDirectEntries(packages, pubspec) {
  const result = [];
  for (const entry of packages) {
    if (entry?.kind !== "direct" && entry?.kind !== "dev") {
      continue;
    }
    const dependency = entry.package;
    if (typeof dependency !== "string" || dependency.trim() === "") {
      continue;
    }
    const latest = versionOf(entry, "latest");
    const resolvable = versionOf(entry, "resolvable");
    const upgradable = versionOf(entry, "upgradable");
    if (latest === null || resolvable === null || upgradable === null || upgradable === latest) {
      continue;
    }
    result.push({
      dependency,
      kind: entry.kind,
      constraint: dependencyConstraint(pubspec, dependency, entry.kind),
      currentVersion: versionOf(entry, "current"),
      upgradableVersion: upgradable,
      resolvableVersion: resolvable,
      latestVersion: latest,
      isDiscontinued: entry.isDiscontinued === true,
      isCurrentRetracted: entry.isCurrentRetracted === true,
      isCurrentAffectedByAdvisory: entry.isCurrentAffectedByAdvisory === true,
    });
  }
  return result.sort((a, b) => a.dependency.localeCompare(b.dependency));
}

export function classifyOutdatedEntry(entry, publication, now, floorDays = ADOPTION_FLOOR_DAYS) {
  const publishedAt = publication?.publishedAt ?? null;
  const timestamp = publishedAt === null ? Number.NaN : Date.parse(publishedAt);
  if (!Number.isFinite(timestamp)) {
    return {
      ...entry,
      latestPublishedAt: publishedAt,
      status: "metadata-unavailable",
      reason: "pub.dev publication metadata for the latest stable version is unavailable",
    };
  }

  const floorMilliseconds = floorDays * 24 * 60 * 60 * 1000;
  const ageDays = (now.getTime() - timestamp) / (24 * 60 * 60 * 1000);
  const oldEnough = now.getTime() - timestamp >= floorMilliseconds;
  return {
    ...entry,
    latestPublishedAt: new Date(timestamp).toISOString(),
    ageDays: Number(ageDays.toFixed(2)),
    status: oldEnough ? "adoption-candidate" : "held-by-adoption-floor",
    reason: oldEnough
      ? `latest stable release is at least ${floorDays} days old`
      : `latest stable release is younger than the ${floorDays}-day dependency-adoption floor`,
  };
}

async function fetchPackagePublication(packageName, version, cache) {
  if (!cache.has(packageName)) {
    const response = await fetch(
      `https://pub.dev/api/packages/${encodeURIComponent(packageName)}`,
      {
        headers: { "user-agent": "dart-flutter-control-plane dependency sweep" },
      },
    );
    if (!response.ok) {
      cache.set(packageName, { error: `HTTP ${response.status}` });
    } else {
      cache.set(packageName, { document: await response.json() });
    }
  }
  const cached = cache.get(packageName);
  if (cached.error) {
    return { error: cached.error };
  }
  const versionEntry = (cached.document?.versions ?? []).find(
    (candidate) => candidate?.version === version,
  );
  if (typeof versionEntry?.published !== "string") {
    return { error: `version ${version} is absent from package metadata` };
  }
  return { publishedAt: versionEntry.published };
}

async function sweepProduct(product, pubspec, cache, now) {
  const tempRoot = mkdtempSync(join(tmpdir(), `dependency-sweep-${product.id}-`));
  const copyPath = join(tempRoot, "product");
  try {
    copyProductForSweep(product, copyPath);
    const command = runDartPubOutdated(copyPath);
    if (command.status !== 0) {
      return {
        product: product.id,
        package: pubspec.name,
        status: "error",
        error: `dart pub outdated exited ${command.status}: ${(command.stderr || command.stdout).trim().split("\n").slice(-3).join(" ")}`,
        candidates: [],
      };
    }
    const entries = extractOutdatedDirectEntries(parseOutdatedDocument(command.stdout), pubspec);
    const candidates = [];
    for (const entry of entries) {
      const publication = await fetchPackagePublication(
        entry.dependency,
        entry.latestVersion,
        cache,
      );
      candidates.push(classifyOutdatedEntry(entry, publication, now));
    }
    return {
      product: product.id,
      package: pubspec.name,
      status: "ok",
      candidates,
    };
  } catch (error) {
    return {
      product: product.id,
      package: pubspec.name,
      status: "error",
      error: error instanceof Error ? error.message : String(error),
      candidates: [],
    };
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}

async function refreshReport(controlPlane) {
  const now = new Date();
  const cache = new Map();
  const products = [];
  for (const product of controlledProducts(controlPlane)) {
    const pubspec = readRootPubspec(product);
    if (typeof pubspec?.name !== "string") {
      products.push({
        product: product.id,
        package: null,
        status: "error",
        error: "root pubspec.yaml is absent or lacks a package name",
        candidates: [],
      });
      continue;
    }
    const report = await sweepProduct(product, pubspec, cache, now);
    products.push(report);
    const candidateCount = report.candidates.filter(
      (candidate) => candidate.status === "adoption-candidate",
    ).length;
    console.log(
      `propose-dependency-sweep: ${product.id}: ${report.status}${candidateCount > 0 ? `, ${candidateCount} adoption candidate(s)` : ""}`,
    );
  }

  const candidateCount = products.reduce(
    (total, product) =>
      total +
      product.candidates.filter((candidate) => candidate.status === "adoption-candidate").length,
    0,
  );
  const heldCount = products.reduce(
    (total, product) =>
      total +
      product.candidates.filter((candidate) => candidate.status === "held-by-adoption-floor")
        .length,
    0,
  );
  const document = {
    schema: REPORT_SCHEMA,
    generatedAt: now.toISOString(),
    adoptionFloorDays: ADOPTION_FLOOR_DAYS,
    mode: "direct-hosted-dependencies-lockfiles-removed-stable-only",
    summary: {
      controlledProducts: products.length,
      errorProducts: products.filter((product) => product.status === "error").length,
      adoptionCandidates: candidateCount,
      heldByAdoptionFloor: heldCount,
    },
    products,
  };
  writeFileSync(REPORT_PATH, stringifyYaml(document, { lineWidth: 120 }));
  console.log(
    `propose-dependency-sweep: ${REPORT_PATH} updated (${candidateCount} adoption candidates, ${heldCount} held by floor)`,
  );
  return document;
}

function validateReport(controlPlane) {
  const report = readYaml(REPORT_PATH, "dependency sweep report");
  const errors = [];
  if (report?.schema !== REPORT_SCHEMA) {
    errors.push(`${REPORT_PATH} schema is not ${REPORT_SCHEMA}`);
  }
  if (report?.adoptionFloorDays !== ADOPTION_FLOOR_DAYS) {
    errors.push(`adoptionFloorDays is not ${ADOPTION_FLOOR_DAYS}`);
  }
  if (report?.mode !== "direct-hosted-dependencies-lockfiles-removed-stable-only") {
    errors.push("mode is unsupported");
  }
  if (Number.isNaN(Date.parse(report?.generatedAt ?? ""))) {
    errors.push("generatedAt is not a valid timestamp");
  }
  if (!Array.isArray(report?.products)) {
    errors.push("products is not a list");
  }

  if (errors.length > 0) {
    fail(`dependency sweep report validation failed:\n- ${errors.join("\n- ")}`);
  }

  const expectedProducts = controlledProducts(controlPlane).map((product) => product.id);
  const actualProducts = report.products.map((product) => product?.product);
  const duplicateProducts = actualProducts.filter(
    (productId, index) =>
      typeof productId === "string" && actualProducts.indexOf(productId) !== index,
  );
  for (const productId of new Set(duplicateProducts)) {
    errors.push(`controlled product ${productId} appears more than once in the report`);
  }
  for (const productId of expectedProducts) {
    if (!actualProducts.includes(productId)) {
      errors.push(`controlled product ${productId} is absent from the report`);
    }
  }
  for (const [index, product] of report.products.entries()) {
    const label = product?.product ?? `product[${index}]`;
    if (typeof product?.product !== "string") {
      errors.push(`${label}: missing product id`);
      continue;
    }
    if (!controlPlane.roster.has(product.product)) {
      errors.push(`${label}: product is not present in ${ROSTER_PATH}`);
    }
    if (!["ok", "error"].includes(product.status)) {
      errors.push(`${label}: unsupported status ${String(product.status)}`);
    }
    if (!Array.isArray(product.candidates)) {
      errors.push(`${label}: candidates is not a list`);
      continue;
    }
    for (const candidate of product.candidates) {
      const candidateLabel = `${label}/${candidate?.dependency ?? "<unknown>"}`;
      for (const field of [
        "dependency",
        "kind",
        "latestVersion",
        "resolvableVersion",
        "status",
        "reason",
      ]) {
        if (typeof candidate?.[field] !== "string" || candidate[field].trim() === "") {
          errors.push(`${candidateLabel}: missing non-empty string field ${field}`);
        }
      }
      if (!["direct", "dev"].includes(candidate?.kind)) {
        errors.push(`${candidateLabel}: kind is not direct or dev`);
      }
      if (
        !["adoption-candidate", "held-by-adoption-floor", "metadata-unavailable"].includes(
          candidate?.status,
        )
      ) {
        errors.push(`${candidateLabel}: unsupported status ${String(candidate?.status)}`);
      }
    }
  }

  const summary = report.summary;
  if (typeof summary !== "object" || summary === null || Array.isArray(summary)) {
    errors.push("summary is not a mapping");
  } else {
    for (const field of [
      "controlledProducts",
      "errorProducts",
      "adoptionCandidates",
      "heldByAdoptionFloor",
    ]) {
      if (!Number.isInteger(summary[field]) || summary[field] < 0) {
        errors.push(`summary.${field} is not a non-negative integer`);
      }
    }
    if (summary.controlledProducts !== expectedProducts.length) {
      errors.push(
        `summary.controlledProducts ${summary.controlledProducts} does not match roster count ${expectedProducts.length}`,
      );
    }
    const actualErrorProducts = report.products.filter(
      (product) => product.status === "error",
    ).length;
    const actualAdoptionCandidates = report.products.reduce(
      (total, product) =>
        total +
        (product.candidates ?? []).filter((candidate) => candidate.status === "adoption-candidate")
          .length,
      0,
    );
    const actualHeld = report.products.reduce(
      (total, product) =>
        total +
        (product.candidates ?? []).filter(
          (candidate) => candidate.status === "held-by-adoption-floor",
        ).length,
      0,
    );
    if (summary.errorProducts !== actualErrorProducts) {
      errors.push(
        `summary.errorProducts ${summary.errorProducts} does not match ${actualErrorProducts}`,
      );
    }
    if (summary.adoptionCandidates !== actualAdoptionCandidates) {
      errors.push(
        `summary.adoptionCandidates ${summary.adoptionCandidates} does not match ${actualAdoptionCandidates}`,
      );
    }
    if (summary.heldByAdoptionFloor !== actualHeld) {
      errors.push(
        `summary.heldByAdoptionFloor ${summary.heldByAdoptionFloor} does not match ${actualHeld}`,
      );
    }
  }

  if (errors.length > 0) {
    fail(`dependency sweep report validation failed:\n- ${errors.join("\n- ")}`);
  }

  console.log(
    `propose-dependency-sweep: ${REPORT_PATH} is valid (${expectedProducts.length} controlled products)`,
  );
}

async function main() {
  const controlPlane = loadControlPlane();
  if (checkMode) {
    validateReport(controlPlane);
    return;
  }

  const report = await refreshReport(controlPlane);
  validateReport(controlPlane);
  if (report.summary.errorProducts > 0) {
    fail(`${report.summary.errorProducts} product sweep(s) ended in error`);
  }
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  await main();
}
