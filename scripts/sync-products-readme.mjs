// Implements ADR-0005 and ADR-0007: render the README fleet products tables
// from the roster and the durable control-plane product catalog.
//
// Reads the fleet roster (system/products.yaml) and the lifecycle catalog
// (system/products-catalog.yaml), validates catalog shape and local consistency,
// then renders grouped products tables inside the `<!-- forge:products-table -->`
// marker zone of README.md. Nothing outside the marker zone is ever written.
//
//   node scripts/sync-products-readme.mjs           — write mode: synchronize the zone
//   node scripts/sync-products-readme.mjs --check   — verify only: exit 1 on drift, never writes
//
// test-adjacency: covered by test/products-readme.test.mjs (requirement AC-1..AC-6)

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const CATALOG_PATH = "system/products-catalog.yaml";
const README_PATH = "README.md";
const CATALOG_SCHEMA = "warpgogol/products-catalog@1";
const OPEN_MARKER = "<!-- forge:products-table -->";
const CLOSE_MARKER = "<!-- /forge:products-table -->";

const AXES = {
  kind: ["package", "template", "demo", "workspace"],
  lifecycle: ["active", "experimental", "legacy", "retired"],
  ownership: ["original", "fork"],
  publication: ["controlled", "internal", "upstream", "not-applicable", "candidate"],
  maintenance: ["fresher", "manual", "none"],
};
const ENTRY_KEYS = ["description", ...Object.keys(AXES)];
const GROUPS = [
  ["controlled", "Controlled published packages"],
  ["candidate", "Publication candidates"],
  ["internal", "Internal / experimental"],
  ["not-applicable", "Infrastructure / demo"],
  ["upstream", "Forks / upstream"],
];

const checkMode = process.argv.includes("--check");

function fail(message) {
  console.error(`sync-products-readme: ${message}`);
  process.exit(1);
}

function readYaml(path, description) {
  try {
    return parseYaml(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`cannot read ${description} ${path}: ${error.message}`);
  }
}

function loadInputs() {
  const roster = readYaml(ROSTER_PATH, "roster");
  const catalog = readYaml(CATALOG_PATH, "catalog");

  if (roster?.schema !== "forge/business-roster@1" || !Array.isArray(roster.products)) {
    fail(`${ROSTER_PATH} is not a forge/business-roster@1 document`);
  }
  if (catalog?.schema !== CATALOG_SCHEMA) {
    fail(`${CATALOG_PATH} schema is not ${CATALOG_SCHEMA}`);
  }
  if (
    typeof catalog.products !== "object" ||
    catalog.products === null ||
    Array.isArray(catalog.products)
  ) {
    fail(`${CATALOG_PATH} products is not a mapping`);
  }

  return { products: roster.products, catalog: catalog.products };
}

function validateEntry(id, entry, errors) {
  if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
    errors.push(`${id}: catalog entry is not a mapping`);
    return;
  }

  const keys = Object.keys(entry);
  const missingKeys = ENTRY_KEYS.filter((key) => !(key in entry));
  const extraKeys = keys.filter((key) => !ENTRY_KEYS.includes(key));
  if (missingKeys.length > 0) {
    errors.push(`${id}: missing required catalog field(s): ${missingKeys.join(", ")}`);
  }
  if (extraKeys.length > 0) {
    errors.push(
      `${id}: unexpected catalog field(s): ${extraKeys.join(", ")} — dynamic pub.dev/GitHub/pubspec facts are validation evidence, not curated catalog data`,
    );
  }

  if (typeof entry.description !== "string" || entry.description.trim() === "") {
    errors.push(`${id}: description must be a non-empty string`);
  } else if (/[|\n\r]/.test(entry.description)) {
    errors.push(`${id}: description must be a single line without pipe characters`);
  }

  for (const [axis, allowed] of Object.entries(AXES)) {
    if (!allowed.includes(entry[axis])) {
      errors.push(
        `${id}: ${axis} must be one of ${allowed.join(", ")}; got ${String(entry[axis])}`,
      );
    }
  }

  if (missingKeys.length > 0 || extraKeys.length > 0) {
    return;
  }

  if (entry.ownership === "original" && entry.publication === "upstream") {
    errors.push(
      `${id}: impossible combination — original ownership cannot have upstream publication`,
    );
  }
  if (
    ["controlled", "internal", "candidate"].includes(entry.publication) &&
    entry.kind !== "package"
  ) {
    errors.push(
      `${id}: impossible combination — ${entry.publication} publication requires kind package`,
    );
  }
  if (["template", "demo"].includes(entry.kind) && entry.publication !== "not-applicable") {
    errors.push(
      `${id}: impossible combination — ${entry.kind} requires publication not-applicable`,
    );
  }
  if (entry.kind === "package" && entry.publication === "not-applicable") {
    errors.push(
      `${id}: impossible combination — package requires a publication classification other than not-applicable`,
    );
  }
  if (entry.lifecycle === "retired" && entry.maintenance !== "none") {
    errors.push(`${id}: impossible combination — retired lifecycle requires maintenance none`);
  }
  if (entry.maintenance === "fresher" && entry.kind !== "package") {
    errors.push(
      `${id}: impossible combination — fresher maintenance currently applies only to packages`,
    );
  }
}

function readRootPubspec(product) {
  const path = join(product.path, "pubspec.yaml");
  if (!existsSync(path)) {
    return { exists: false, path, document: null };
  }
  try {
    return { exists: true, path, document: parseYaml(readFileSync(path, "utf8")) };
  } catch (error) {
    return { exists: true, path, document: null, error: error.message };
  }
}

function validateLocalConsistency(product, entry, errors) {
  const id = product.id;
  const pubspec = readRootPubspec(product);

  if (entry.kind === "package") {
    if (!pubspec.exists) {
      errors.push(`${id}: kind package contradicts missing root pubspec at ${pubspec.path}`);
    } else if (pubspec.error) {
      errors.push(`${id}: cannot parse root pubspec ${pubspec.path}: ${pubspec.error}`);
    } else if (typeof pubspec.document?.name !== "string" || pubspec.document.name.trim() === "") {
      errors.push(`${id}: kind package contradicts root pubspec without a package name`);
    }
  }

  if (pubspec.exists && !pubspec.error) {
    const publishTo = pubspec.document?.publish_to;
    if (entry.publication === "controlled" && publishTo === "none") {
      errors.push(`${id}: controlled publication contradicts root pubspec publish_to: none`);
    }
    if (entry.publication === "internal" && publishTo !== "none") {
      errors.push(`${id}: internal publication contradicts root pubspec without publish_to: none`);
    }
  }

  const overlayDirs = [
    join("products", "dart_flutter_fresher", "dart", id),
    join("products", "dart_flutter_fresher", "flutter", id),
  ];
  const hasFresherOverlay = overlayDirs.some((path) => existsSync(path));
  if (entry.maintenance === "fresher" && !hasFresherOverlay) {
    errors.push(`${id}: fresher maintenance contradicts missing Fresher overlay for this product`);
  }
  if (entry.maintenance !== "fresher" && hasFresherOverlay) {
    errors.push(
      `${id}: maintenance ${entry.maintenance} contradicts existing Fresher overlay for this product`,
    );
  }
}

function validateCatalog({ products, catalog }) {
  const errors = [];
  const rosterIds = new Set();
  for (const product of products) {
    if (typeof product?.id !== "string" || product.id.trim() === "") {
      errors.push("roster contains a product without a non-empty string id");
      continue;
    }
    if (rosterIds.has(product.id)) {
      errors.push(`roster contains duplicate product id ${product.id}`);
    }
    rosterIds.add(product.id);
  }

  for (const id of Object.keys(catalog)) {
    if (!rosterIds.has(id)) {
      errors.push(`stale catalog id ${id}: not present in ${ROSTER_PATH}`);
    }
  }

  for (const [id, entry] of Object.entries(catalog)) {
    validateEntry(id, entry, errors);
  }

  const active = products
    .filter((product) => product.status === "active")
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const missing = active.filter((product) => !(product.id in catalog)).map((product) => product.id);
  if (missing.length > 0) {
    errors.push(`missing catalog entries for active products: ${missing.join(", ")}`);
  }

  for (const product of products) {
    const entry = catalog[product.id];
    if (entry && typeof entry === "object" && entry !== null && !Array.isArray(entry)) {
      validateLocalConsistency(product, entry, errors);
    }
  }

  if (errors.length > 0) {
    fail(`catalog validation failed:\n- ${errors.join("\n- ")}`);
  }

  return active.map((product) => ({ product, entry: catalog[product.id] }));
}

function githubUrl(remote, productId) {
  const ssh = /^git@github\.com:(.+)$/.exec(remote);
  const https = /^https?:\/\/github\.com\/(.+)$/.exec(remote);
  const path = (ssh ?? https)?.[1];
  if (path === undefined) {
    fail(
      `remote of ${productId} is not a github.com remote: ${remote} — the table derives GitHub links and cannot render it`,
    );
  }
  return `https://github.com/${path.replace(/\.git$/, "")}`;
}

function profile(entry) {
  return `${entry.kind} · ${entry.lifecycle} · ${entry.ownership} · ${entry.publication} · ${entry.maintenance}`;
}

function render(activeEntries) {
  const lines = [
    "",
    `The fleet — ${activeEntries.length} managed products grouped by publication ownership and lifecycle role:`,
    "",
  ];

  for (const [publication, title] of GROUPS) {
    const group = activeEntries.filter(({ entry }) => entry.publication === publication);
    if (group.length === 0) {
      continue;
    }

    lines.push(
      `### ${title} (${group.length})`,
      "",
      "<!-- prettier-ignore -->",
      "| Product | Profile | Description |",
      "| --- | --- | --- |",
    );
    for (const { product, entry } of group) {
      lines.push(
        `| [${product.id}](${githubUrl(product.remote, product.id)}) | ${profile(entry)} | ${entry.description.trim()} |`,
      );
    }
    lines.push("");
  }

  return lines;
}

function synchronize(readme, lines) {
  const openIdx = readme.indexOf(OPEN_MARKER);
  const closeIdx = readme.indexOf(CLOSE_MARKER);
  if (openIdx === -1 || closeIdx === -1 || closeIdx < openIdx) {
    fail(`${README_PATH} must contain ${OPEN_MARKER} and ${CLOSE_MARKER} markers in order`);
  }
  const eol = readme.includes("\r\n") ? "\r\n" : "\n";
  const zoneStart = openIdx + OPEN_MARKER.length;
  const zoneEnd = closeIdx;
  const current = readme.slice(zoneStart, zoneEnd);
  const wanted = eol + lines.join(eol) + eol;
  if (current === wanted) {
    return { readme, changed: false };
  }
  return { readme: readme.slice(0, zoneStart) + wanted + readme.slice(zoneEnd), changed: true };
}

const inputs = loadInputs();
const activeEntries = validateCatalog(inputs);
const lines = render(activeEntries);

let readme;
try {
  readme = readFileSync(README_PATH, "utf8");
} catch (error) {
  fail(`cannot read ${README_PATH}: ${error.message}`);
}

const result = synchronize(readme, lines);

if (!result.changed) {
  console.log(
    `sync-products-readme: ${README_PATH} products tables are synchronized (${activeEntries.length} active products)`,
  );
  process.exit(0);
}

if (checkMode) {
  console.error(
    `sync-products-readme: ${README_PATH} products tables are stale — run \`node scripts/sync-products-readme.mjs\` and commit the diff`,
  );
  process.exit(1);
}

writeFileSync(README_PATH, result.readme);
console.log(`sync-products-readme: ${README_PATH} products tables updated`);
