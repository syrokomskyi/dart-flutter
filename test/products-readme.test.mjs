// requirement AC-1..AC-6 (ADR-0007): catalog validation and the faithful
// projection check of the README products tables run inside `pnpm test`.
//
// The check itself lives in scripts/sync-products-readme.mjs. The committed-tree
// test asserts that `--check` mode passes; fixture tests prove that missing
// entries, invalid combinations, and local consistency contradictions fail
// before rendering.

import { afterEach, describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { fleetCheckoutState } from "./fleet-checkout.mjs";

const SCRIPT = resolve("scripts/sync-products-readme.mjs");
const tempRoots = [];
const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function runSync(cwd, args = ["--check"]) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: "utf8" });
}

function outputOf(result) {
  return `${result.stdout}\n${result.stderr}`;
}

function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "products-catalog-"));
  tempRoots.push(root);
  mkdirSync(join(root, "system"), { recursive: true });
  mkdirSync(join(root, "products", "alpha"), { recursive: true });
  mkdirSync(join(root, "products", "dart_flutter_fresher", "dart", "alpha"), { recursive: true });
  writeFileSync(
    join(root, "README.md"),
    "# Fixture\n\n<!-- forge:products-table -->\n\nstale\n\n<!-- /forge:products-table -->\n",
  );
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
  writeFileSync(join(root, "products", "alpha", "pubspec.yaml"), "name: alpha\n");
  return root;
}

function writeCatalog(root, entryLines) {
  writeFileSync(
    join(root, "system", "products-catalog.yaml"),
    ["schema: warpgogol/products-catalog@1", "products:", ...entryLines, ""].join("\n"),
  );
}

const validEntry = [
  "  alpha:",
  '    description: "Alpha package"',
  "    kind: package",
  "    lifecycle: active",
  "    ownership: original",
  "    publication: controlled",
  "    maintenance: fresher",
];

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("README products catalog projection (ADR-0007)", () => {
  fleetIt("keeps the committed README synchronized with system/products-catalog.yaml", () => {
    const result = runSync(process.cwd());
    expect(
      result.status,
      `products tables are stale or invalid — run \`node scripts/sync-products-readme.mjs\` and commit the diff.\n${outputOf(result)}`,
    ).toBe(0);
  });

  it("renders grouped compact profiles and then passes byte-exact check mode", () => {
    const root = makeFixture();
    writeCatalog(root, validEntry);

    const write = runSync(root, []);
    expect(write.status, outputOf(write)).toBe(0);
    const readme = readFileSync(join(root, "README.md"), "utf8");
    expect(readme).toContain("### Controlled published packages (1)");
    expect(readme).toContain("| Product | Profile | Description |");
    expect(readme).toContain(
      "| [alpha](https://github.com/example/alpha) | package · active · original · controlled · fresher | Alpha package |",
    );

    const check = runSync(root);
    expect(check.status, outputOf(check)).toBe(0);
  });

  it("fails and names an active roster product missing from the catalog", () => {
    const root = makeFixture();
    writeFileSync(
      join(root, "system", "products-catalog.yaml"),
      "schema: warpgogol/products-catalog@1\nproducts: {}\n",
    );

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain("missing catalog entries for active products: alpha");
  });

  it("fails before rendering for impossible original/upstream classification", () => {
    const root = makeFixture();
    writeCatalog(
      root,
      validEntry.map((line) =>
        line === "    publication: controlled" ? "    publication: upstream" : line,
      ),
    );

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain(
      "alpha: impossible combination — original ownership cannot have upstream publication",
    );
    expect(readFileSync(join(root, "README.md"), "utf8")).toContain("stale");
  });

  it("fails when controlled publication contradicts publish_to none", () => {
    const root = makeFixture();
    writeCatalog(root, validEntry);
    writeFileSync(
      join(root, "products", "alpha", "pubspec.yaml"),
      "name: alpha\npublish_to: none\n",
    );

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain(
      "alpha: controlled publication contradicts root pubspec publish_to: none",
    );
  });

  it("fails when fresher maintenance contradicts a missing overlay", () => {
    const root = makeFixture();
    rmSync(join(root, "products", "dart_flutter_fresher", "dart", "alpha"), {
      recursive: true,
      force: true,
    });
    writeCatalog(root, validEntry);

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain(
      "alpha: fresher maintenance contradicts missing Fresher overlay for this product",
    );
  });

  it("rejects dynamic snapshot fields in the durable catalog", () => {
    const root = makeFixture();
    writeCatalog(root, [...validEntry, "    pubdev_score: 160"]);

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain("alpha: unexpected catalog field(s): pubdev_score");
  });
});
