import { afterEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { fleetCheckoutState } from "./fleet-checkout.mjs";

const tempRoots = [];

function writeFixture(root, productIds, presentIds) {
  mkdirSync(join(root, "system"), { recursive: true });
  writeFileSync(
    join(root, "system", "products.yaml"),
    [
      "schema: forge/business-roster@1",
      "products:",
      ...productIds.flatMap((id) => [
        `  - id: ${id}`,
        `    path: products/${id}`,
        `    remote: git@github.com:example/${id}.git`,
        "    profile: forge-shell",
        "    status: active",
      ]),
      "",
    ].join("\n"),
  );
  for (const id of presentIds) {
    mkdirSync(join(root, "products", id), { recursive: true });
  }
}

function makeFixture(productIds, presentIds) {
  const root = mkdtempSync(join(tmpdir(), "fleet-checkout-"));
  tempRoots.push(root);
  writeFixture(root, productIds, presentIds);
  return root;
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("fleet checkout state", () => {
  it("detects a control-plane-only checkout when no active product worktrees exist", () => {
    const state = fleetCheckoutState(makeFixture(["alpha"], []));
    expect(state.mode).toBe("control-plane-only");
    expect(state.presentCount).toBe(0);
  });

  it("detects a partial fleet checkout instead of treating it as either valid mode", () => {
    const state = fleetCheckoutState(makeFixture(["alpha", "beta"], ["alpha"]));
    expect(state.mode).toBe("partial-fleet");
    expect(state.missing.map((product) => product.id)).toEqual(["beta"]);
  });

  it("detects a complete fleet checkout", () => {
    const state = fleetCheckoutState(makeFixture(["alpha", "beta"], ["alpha", "beta"]));
    expect(state).toMatchObject({ mode: "fleet", activeCount: 2, presentCount: 2 });
  });
});
