// Implements the local release-provenance workstream: bind each controlled
// package release to the exact product commit whose tree matches the pub.dev
// archive. Refresh mode uses pub.dev only; check mode is offline and never
// probes GitHub or schedules GitHub Actions work.
//
//   node scripts/sync-products-releases.mjs           — refresh evidence from pub.dev + local git
//   node scripts/sync-products-releases.mjs --check   — offline ledger validation
//
// test-adjacency: covered by test/products-releases.test.mjs
// (regression release-provenance-drift)

import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { gunzipSync } from "node:zlib";
import { parse as parseYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const CATALOG_PATH = "system/products-catalog.yaml";
const LEDGER_PATH = "system/products-releases.generated.yaml";
const LEDGER_SCHEMA = "warpgogol/products-releases@1";
const MAX_CANDIDATES = 200;
const MAX_BUFFER = 256 * 1024 * 1024;
const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
  ".gif",
  ".ico",
  ".zip",
  ".gz",
  ".ttf",
  ".otf",
  ".woff",
  ".woff2",
  ".mp3",
  ".mp4",
  ".exe",
  ".dll",
  ".so",
]);

const checkMode = process.argv.includes("--check");

function fail(message) {
  console.error(`sync-products-releases: ${message}`);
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
  return execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: MAX_BUFFER });
}

function gitBuffer(args, cwd) {
  return execFileSync("git", args, { cwd, maxBuffer: MAX_BUFFER });
}

function gitOk(args, cwd) {
  const result = spawnSync("git", args, { cwd, stdio: "ignore" });
  return result.status === 0;
}

function readRootPubspec(product) {
  const path = join(product.path, "pubspec.yaml");
  if (!existsSync(path)) {
    fail(`controlled product ${product.id} has no root pubspec at ${path}`);
  }
  const document = parseYaml(readFileSync(path, "utf8"));
  if (typeof document?.name !== "string" || typeof document?.version !== "string") {
    fail(`controlled product ${product.id} root pubspec lacks name or version`);
  }
  return document;
}

function readCommitPubspec(productPath, commit) {
  try {
    return parseYaml(gitText(["show", `${commit}:pubspec.yaml`], productPath));
  } catch {
    return null;
  }
}

function parseVersion(version) {
  const withoutBuild = version.split("+", 1)[0];
  const hyphen = withoutBuild.indexOf("-");
  const core = hyphen === -1 ? withoutBuild : withoutBuild.slice(0, hyphen);
  const prerelease = hyphen === -1 ? null : withoutBuild.slice(hyphen + 1);
  const parts = core.split(".").map((part) => (/^\d+$/.test(part) ? Number(part) : Number.NaN));
  if (parts.length !== 3 || parts.some((part) => !Number.isInteger(part) || part < 0)) {
    return null;
  }
  return { parts, prerelease };
}

function comparePrerelease(left, right) {
  if (left === right) {
    return 0;
  }
  if (left === null) {
    return 1;
  }
  if (right === null) {
    return -1;
  }
  const leftParts = left.split(".");
  const rightParts = right.split(".");
  for (let index = 0; index < Math.max(leftParts.length, rightParts.length); index += 1) {
    const a = leftParts[index];
    const b = rightParts[index];
    if (a === undefined) {
      return -1;
    }
    if (b === undefined) {
      return 1;
    }
    const aNumeric = /^\d+$/.test(a);
    const bNumeric = /^\d+$/.test(b);
    if (aNumeric && bNumeric) {
      const difference = Number(a) - Number(b);
      if (difference !== 0) {
        return difference;
      }
    } else if (aNumeric !== bNumeric) {
      return aNumeric ? -1 : 1;
    } else if (a !== b) {
      return a < b ? -1 : 1;
    }
  }
  return 0;
}

export function compareDartVersions(left, right) {
  const a = parseVersion(left);
  const b = parseVersion(right);
  if (a === null || b === null) {
    throw new Error(`cannot compare unsupported Dart versions ${left} and ${right}`);
  }
  for (let index = 0; index < 3; index += 1) {
    const difference = a.parts[index] - b.parts[index];
    if (difference !== 0) {
      return difference;
    }
  }
  return comparePrerelease(a.prerelease, b.prerelease);
}

function latestStableVersion(versions) {
  const stable = versions
    .map((entry) => entry?.version)
    .filter((version) => typeof version === "string" && !version.includes("-"));
  if (stable.length === 0) {
    return null;
  }
  return stable.reduce((best, version) =>
    compareDartVersions(version, best) > 0 ? version : best,
  );
}

async function fetchJson(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "dart-flutter-control-plane release provenance" },
  });
  if (!response.ok) {
    throw new Error(`GET ${url} failed with HTTP ${response.status}`);
  }
  return response.json();
}

async function fetchBuffer(url) {
  const response = await fetch(url, {
    headers: { "user-agent": "dart-flutter-control-plane release provenance" },
  });
  if (!response.ok) {
    throw new Error(`GET ${url} failed with HTTP ${response.status}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

function tarString(header, offset, length) {
  return header
    .subarray(offset, offset + length)
    .toString("utf8")
    .replace(/\0.*$/s, "");
}

function tarOctal(header, offset, length) {
  const text = tarString(header, offset, length).trim();
  return text === "" ? 0 : Number.parseInt(text, 8);
}

function parseTar(buffer) {
  const entries = [];
  let offset = 0;
  let longName = null;
  while (offset + 512 <= buffer.length) {
    const header = buffer.subarray(offset, offset + 512);
    if (header.every((byte) => byte === 0)) {
      break;
    }
    const name = tarString(header, 0, 100);
    const size = tarOctal(header, 124, 12);
    const type = header[156];
    const prefix = tarString(header, 345, 155);
    const dataStart = offset + 512;
    const dataEnd = dataStart + size;
    if (dataEnd > buffer.length) {
      throw new Error(`truncated tar entry ${name}`);
    }
    const data = buffer.subarray(dataStart, dataEnd);
    offset = dataStart + Math.ceil(size / 512) * 512;

    if (type === 76) {
      longName = data.toString("utf8").replace(/\0.*$/s, "");
      continue;
    }

    const fullName = (longName ?? (prefix ? `${prefix}/${name}` : name)).replace(/^\.\//, "");
    longName = null;
    if (type !== 0 && type !== 48 && type !== 53) {
      throw new Error(`unsupported tar entry type ${type} for ${fullName}`);
    }
    if (type === 0 || type === 48) {
      entries.push({ name: fullName, data: Buffer.from(data) });
    }
  }
  return entries;
}

function isProbablyBinary(name, data) {
  const extension = name.includes(".") ? name.slice(name.lastIndexOf(".")).toLowerCase() : "";
  return BINARY_EXTENSIONS.has(extension) || data.subarray(0, 8000).includes(0);
}

function normalizedText(data) {
  return Buffer.from(data.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
}

export function compareArchiveToCommit(files, productPath, commit) {
  let missingFileCount = 0;
  let mismatchedFileCount = 0;

  for (const file of files) {
    let committed;
    try {
      committed = gitBuffer(["show", `${commit}:${file.name}`], productPath);
    } catch {
      missingFileCount += 1;
      continue;
    }
    if (committed.equals(file.data)) {
      continue;
    }
    const binary = isProbablyBinary(file.name, file.data) || isProbablyBinary(file.name, committed);
    if (!binary && normalizedText(committed).equals(normalizedText(file.data))) {
      continue;
    }
    mismatchedFileCount += 1;
  }

  return {
    archiveFileCount: files.length,
    matchedFileCount: files.length - missingFileCount - mismatchedFileCount,
    missingFileCount,
    mismatchedFileCount,
  };
}

function candidateCommits(productPath, publishedAt) {
  const output = gitText(["rev-list", `--before=${publishedAt}`, "HEAD"], productPath);
  return output
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, MAX_CANDIDATES);
}

function findReleaseCommit({ product, packageName, version, publishedAt, files }) {
  const candidates = candidateCommits(product.path, publishedAt);
  let best = null;

  for (const commit of candidates) {
    const pubspec = readCommitPubspec(product.path, commit);
    if (pubspec?.name !== packageName || pubspec?.version !== version) {
      continue;
    }
    const comparison = compareArchiveToCommit(files, product.path, commit);
    const score = comparison.missingFileCount + comparison.mismatchedFileCount;
    if (best === null || score < best.score) {
      best = { commit, score, comparison };
    }
    if (score === 0) {
      const committedAt = gitText(["show", "-s", "--format=%cI", commit], product.path).trim();
      return { commit, committedAt, comparison, candidateCount: candidates.length };
    }
  }

  const detail = best
    ? `best candidate ${best.commit} still has ${best.comparison.missingFileCount} missing and ${best.comparison.mismatchedFileCount} mismatched files`
    : `no commit before ${publishedAt} carries ${packageName}@${version} in pubspec.yaml`;
  throw new Error(`${product.id}: no exact release commit match; ${detail}`);
}

function yamlString(value) {
  return JSON.stringify(value);
}

function renderLedger(releases, generatedAt) {
  const lines = [
    `schema: ${LEDGER_SCHEMA}`,
    `generatedAt: ${yamlString(generatedAt)}`,
    "releases:",
  ];
  for (const release of releases) {
    lines.push(
      `  - product: ${yamlString(release.product)}`,
      `    package: ${yamlString(release.package)}`,
      `    version: ${yamlString(release.version)}`,
      `    publishedAt: ${yamlString(release.publishedAt)}`,
      `    archiveUrl: ${yamlString(release.archiveUrl)}`,
      `    archiveSha256: ${yamlString(release.archiveSha256)}`,
      `    commit: ${yamlString(release.commit)}`,
      `    committedAt: ${yamlString(release.committedAt)}`,
      "    verification:",
      `      mode: ${yamlString(release.verification.mode)}`,
      `      archiveFileCount: ${release.verification.archiveFileCount}`,
      `      matchedFileCount: ${release.verification.matchedFileCount}`,
      `      missingFileCount: ${release.verification.missingFileCount}`,
      `      mismatchedFileCount: ${release.verification.mismatchedFileCount}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

function changelogHasVersion(productPath, version) {
  const path = join(productPath, "CHANGELOG.md");
  if (!existsSync(path)) {
    return false;
  }
  const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\n)##\\s+\\[?${escaped}\\]?(?:\\s|$)`).test(readFileSync(path, "utf8"));
}

async function refreshLedger(controlPlane) {
  const releases = [];
  for (const product of controlledProducts(controlPlane)) {
    const pubspec = readRootPubspec(product);
    const packageName = pubspec.name;
    const packageMetadata = await fetchJson(`https://pub.dev/api/packages/${packageName}`);
    const version = latestStableVersion(packageMetadata?.versions ?? []);
    if (version === null) {
      throw new Error(`${product.id}: pub.dev package ${packageName} has no stable versions`);
    }
    const metadata = await fetchJson(
      `https://pub.dev/api/packages/${packageName}/versions/${version}`,
    );
    const archive = await fetchBuffer(metadata.archive_url);
    const archiveSha256 = createHash("sha256").update(archive).digest("hex");
    if (archiveSha256 !== metadata.archive_sha256) {
      throw new Error(
        `${product.id}: pub.dev archive hash mismatch — API ${metadata.archive_sha256}, downloaded ${archiveSha256}`,
      );
    }

    const files = parseTar(gunzipSync(archive));
    const match = findReleaseCommit({
      product,
      packageName,
      version,
      publishedAt: metadata.published,
      files,
    });
    releases.push({
      product: product.id,
      package: packageName,
      version,
      publishedAt: metadata.published,
      archiveUrl: metadata.archive_url,
      archiveSha256,
      commit: match.commit,
      committedAt: match.committedAt,
      verification: {
        mode: "pubdev-archive-tree-normalized-text-eol",
        ...match.comparison,
      },
    });
    const forwardNote =
      pubspec.version === version
        ? ""
        : `; local ${pubspec.version} is unpublished forward development`;
    console.log(
      `sync-products-releases: ${product.id}@${version} -> ${match.commit.slice(0, 12)} (${files.length} files matched${forwardNote})`,
    );
  }

  releases.sort((a, b) => (a.product < b.product ? -1 : a.product > b.product ? 1 : 0));
  writeFileSync(LEDGER_PATH, renderLedger(releases, new Date().toISOString()));
  console.log(`sync-products-releases: ${LEDGER_PATH} updated (${releases.length} releases)`);
}

function validateLedger(controlPlane) {
  const ledger = readYaml(LEDGER_PATH, "release ledger");
  const errors = [];
  if (ledger?.schema !== LEDGER_SCHEMA) {
    errors.push(`${LEDGER_PATH} schema is not ${LEDGER_SCHEMA}`);
  }
  if (!Array.isArray(ledger?.releases)) {
    errors.push(`${LEDGER_PATH} releases is not a list`);
  }
  if (errors.length > 0) {
    fail(`release ledger validation failed:\n- ${errors.join("\n- ")}`);
  }

  const seen = new Set();
  for (const [index, release] of ledger.releases.entries()) {
    const label = release?.product ? `${release.product}@${release.version}` : `release[${index}]`;
    for (const field of [
      "product",
      "package",
      "version",
      "publishedAt",
      "archiveUrl",
      "archiveSha256",
      "commit",
      "committedAt",
    ]) {
      if (typeof release?.[field] !== "string" || release[field].trim() === "") {
        errors.push(`${label}: missing non-empty string field ${field}`);
      }
    }
    if (typeof release?.product !== "string") {
      continue;
    }

    const key = `${release.package}@${release.version}`;
    if (seen.has(key)) {
      errors.push(`${label}: duplicate release entry ${key}`);
    }
    seen.add(key);

    if (!/^[0-9a-f]{64}$/.test(release.archiveSha256 ?? "")) {
      errors.push(`${label}: archiveSha256 is not a lowercase sha256 hex digest`);
    }
    if (!/^https:\/\/pub\.dev\/api\/archives\//.test(release.archiveUrl ?? "")) {
      errors.push(`${label}: archiveUrl is not a pub.dev archive URL`);
    }
    if (Number.isNaN(Date.parse(release.publishedAt ?? ""))) {
      errors.push(`${label}: publishedAt is not a valid timestamp`);
    }
    if (Number.isNaN(Date.parse(release.committedAt ?? ""))) {
      errors.push(`${label}: committedAt is not a valid timestamp`);
    }

    const product = controlPlane.roster.get(release.product);
    if (!product) {
      errors.push(`${label}: product is not present in ${ROSTER_PATH}`);
      continue;
    }

    if (!gitOk(["cat-file", "-e", release.commit], product.path)) {
      errors.push(`${label}: commit ${release.commit} does not exist in ${product.path}`);
      continue;
    }
    if (!gitOk(["merge-base", "--is-ancestor", release.commit, "HEAD"], product.path)) {
      errors.push(`${label}: commit ${release.commit} is not an ancestor of HEAD`);
    }
    const commitPubspec = readCommitPubspec(product.path, release.commit);
    if (commitPubspec?.name !== release.package || commitPubspec?.version !== release.version) {
      errors.push(`${label}: commit pubspec does not carry ${release.package}@${release.version}`);
    }

    const verification = release.verification;
    if (typeof verification !== "object" || verification === null || Array.isArray(verification)) {
      errors.push(`${label}: verification is not a mapping`);
    } else {
      if (verification.mode !== "pubdev-archive-tree-normalized-text-eol") {
        errors.push(`${label}: unsupported verification mode ${String(verification.mode)}`);
      }
      for (const field of [
        "archiveFileCount",
        "matchedFileCount",
        "missingFileCount",
        "mismatchedFileCount",
      ]) {
        if (!Number.isInteger(verification[field]) || verification[field] < 0) {
          errors.push(`${label}: verification.${field} is not a non-negative integer`);
        }
      }
      if (
        Number.isInteger(verification.archiveFileCount) &&
        Number.isInteger(verification.matchedFileCount) &&
        verification.archiveFileCount !== verification.matchedFileCount
      ) {
        errors.push(`${label}: archive file count does not equal matched file count`);
      }
      if (verification.missingFileCount !== 0 || verification.mismatchedFileCount !== 0) {
        errors.push(`${label}: verification is not an exact archive-tree match`);
      }
    }
  }

  const forwardDevelopments = [];
  for (const product of controlledProducts(controlPlane)) {
    const pubspec = readRootPubspec(product);
    const key = `${pubspec.name}@${pubspec.version}`;
    if (seen.has(key)) {
      continue;
    }

    const productReleases = ledger.releases.filter(
      (release) => release.product === product.id && release.package === pubspec.name,
    );
    if (productReleases.length === 0) {
      errors.push(`${product.id}: controlled package ${pubspec.name} has no provenance entries`);
      continue;
    }
    const latest = productReleases.reduce((best, release) =>
      compareDartVersions(release.version, best.version) > 0 ? release : best,
    );
    if (compareDartVersions(pubspec.version, latest.version) > 0) {
      if (!changelogHasVersion(product.path, pubspec.version)) {
        errors.push(
          `${product.id}: forward development version ${pubspec.name}@${pubspec.version} lacks a CHANGELOG.md section`,
        );
      } else {
        forwardDevelopments.push(
          `${product.id}@${pubspec.version} (latest proven ${latest.version})`,
        );
      }
    } else {
      errors.push(
        `${product.id}: current controlled release ${key} has no provenance entry and is not ahead of latest proven version ${latest.version}`,
      );
    }
  }

  if (errors.length > 0) {
    fail(`release ledger validation failed:\n- ${errors.join("\n- ")}`);
  }

  const forwardText =
    forwardDevelopments.length === 0
      ? ""
      : `; forward development versions: ${forwardDevelopments.join(", ")}`;
  console.log(
    `sync-products-releases: ${LEDGER_PATH} is valid (${ledger.releases.length} published releases proven${forwardText})`,
  );
}

async function main() {
  const controlPlane = loadControlPlane();

  if (checkMode) {
    validateLedger(controlPlane);
    return;
  }

  try {
    await refreshLedger(controlPlane);
    validateLedger(controlPlane);
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
  }
}

const invokedAsScript =
  process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (invokedAsScript) {
  await main();
}
