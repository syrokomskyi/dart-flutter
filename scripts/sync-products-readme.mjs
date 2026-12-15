// Implements ADR-0005: render the README fleet products table from roster data.
//
// Reads the fleet roster (system/products.yaml) and the curated descriptions
// (system/products-descriptions.yaml), then renders the products table inside
// the `<!-- forge:products-table -->` marker zone of README.md. Nothing outside
// the marker zone is ever written.
//
//   node scripts/sync-products-readme.mjs           — write mode: synchronize the zone
//   node scripts/sync-products-readme.mjs --check   — verify only: exit 1 on drift, never writes
//
// test-adjacency: covered by test/products-readme.test.mjs (requirement AC-4)

import { readFileSync, writeFileSync } from "node:fs";
import { parse as parseYaml } from "yaml";

const ROSTER_PATH = "system/products.yaml";
const DESCRIPTIONS_PATH = "system/products-descriptions.yaml";
const README_PATH = "README.md";
const DESCRIPTIONS_SCHEMA = "warpgogol/products-descriptions@1";
const OPEN_MARKER = "<!-- forge:products-table -->";
const CLOSE_MARKER = "<!-- /forge:products-table -->";

const checkMode = process.argv.includes("--check");

function fail(message) {
  console.error(`sync-products-readme: ${message}`);
  process.exit(1);
}

function loadInputs() {
  let roster, descriptionsDoc;
  try {
    roster = parseYaml(readFileSync(ROSTER_PATH, "utf8"));
  } catch (error) {
    fail(`cannot read roster ${ROSTER_PATH}: ${error.message}`);
  }
  try {
    descriptionsDoc = parseYaml(readFileSync(DESCRIPTIONS_PATH, "utf8"));
  } catch (error) {
    fail(`cannot read descriptions ${DESCRIPTIONS_PATH}: ${error.message}`);
  }
  if (roster?.schema !== "forge/business-roster@1" || !Array.isArray(roster.products)) {
    fail(`${ROSTER_PATH} is not a forge/business-roster@1 document`);
  }
  if (descriptionsDoc?.schema !== DESCRIPTIONS_SCHEMA) {
    fail(`${DESCRIPTIONS_PATH} schema is not ${DESCRIPTIONS_SCHEMA}`);
  }
  const descriptions = descriptionsDoc.descriptions;
  if (typeof descriptions !== "object" || descriptions === null || Array.isArray(descriptions)) {
    fail(`${DESCRIPTIONS_PATH} descriptions is not a mapping`);
  }
  return { products: roster.products, descriptions };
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

function render({ products, descriptions }) {
  const active = products
    .filter((p) => p.status === "active")
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const missing = active
    .filter((p) => typeof descriptions[p.id] !== "string" || descriptions[p.id].trim() === "")
    .map((p) => p.id);
  if (missing.length > 0) {
    fail(
      `missing descriptions for active products: ${missing.join(", ")} — add them to ${DESCRIPTIONS_PATH}`,
    );
  }

  const rosterIds = new Set(products.map((p) => p.id));
  const stale = Object.keys(descriptions).filter((id) => !rosterIds.has(id));
  for (const id of stale) {
    console.error(
      `sync-products-readme: warning: description for unknown product ${id} — not in ${ROSTER_PATH}`,
    );
  }

  const rows = active.map((p) => {
    const desc = descriptions[p.id].trim();
    if (/[|\n\r]/.test(desc)) {
      fail(`description for ${p.id} must be a single line without pipe characters`);
    }
    return `| [${p.id}](${githubUrl(p.remote, p.id)}) | ${desc} |`;
  });

  // Layout note: the leading and trailing empty strings are load-bearing.
  // They make the zone byte-identical to Prettier's own canonical markdown
  // layout (blank line after the opening HTML comment, none between the
  // ignore comment and the table, blank line before the closing marker), so
  // a `prettier --write` pass leaves the zone untouched. Prettier would
  // otherwise pad the table cells and break the byte-exact projection —
  // the ignore comment is what protects the table itself.
  return [
    "",
    `The fleet — ${active.length} managed products, each an independent repository:`,
    "",
    "<!-- prettier-ignore -->",
    "| Product | Description |",
    "| --- | --- |",
    ...rows,
    "",
  ];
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
const lines = render(inputs);

let readme;
try {
  readme = readFileSync(README_PATH, "utf8");
} catch (error) {
  fail(`cannot read ${README_PATH}: ${error.message}`);
}

const result = synchronize(readme, lines);

if (!result.changed) {
  console.log(
    `sync-products-readme: ${README_PATH} products table is synchronized (${inputs.products.filter((p) => p.status === "active").length} active products)`,
  );
  process.exit(0);
}

if (checkMode) {
  console.error(
    `sync-products-readme: ${README_PATH} products table is stale — run \`node scripts/sync-products-readme.mjs\` and commit the diff`,
  );
  process.exit(1);
}

writeFileSync(README_PATH, result.readme);
console.log(`sync-products-readme: ${README_PATH} products table updated`);
