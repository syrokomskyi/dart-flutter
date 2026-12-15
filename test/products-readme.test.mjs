// requirement AC-4 (ADR-0005): the faithful-projection check of the README
// products table runs inside `pnpm test`.
//
// The check itself lives in scripts/sync-products-readme.mjs — this test only
// asserts that its `--check` mode passes on the committed tree. When this
// fails, the fleet roster or the descriptions file moved ahead of README.md:
// run `node scripts/sync-products-readme.mjs` and commit the resulting diff.

import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";

describe("README products table projection (ADR-0005)", () => {
  it("is synchronized with system/products.yaml and system/products-descriptions.yaml", () => {
    const result = spawnSync(process.execPath, ["scripts/sync-products-readme.mjs", "--check"], {
      encoding: "utf8",
    });
    expect(
      result.status,
      `products table is stale — run \`node scripts/sync-products-readme.mjs\` and commit the diff.\n${result.stdout}\n${result.stderr}`,
    ).toBe(0);
  });
});
