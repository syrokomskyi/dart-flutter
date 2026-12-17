// requirement dependency-constraints-fresh-explicit (operator direction 2026-12-16):
// controlled and original internal packages must use explicit current-version
// caret constraints rather than broad manually bounded ranges. `thematic_images` is a deliberate operator-
// scoped exclusion; pin its legacy row exactly so the debt cannot grow or shrink
// silently.

import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

import { fleetCheckoutState } from "./fleet-checkout.mjs";

const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function readYaml(path) {
  return parseYaml(readFileSync(path, "utf8"));
}

const roster = readYaml("system/products.yaml");
const catalog = readYaml("system/products-catalog.yaml");

function dependencyPolicyProducts() {
  return roster.products
    .filter((product) => {
      const entry = catalog.products[product.id];
      return (
        product.status === "active" &&
        existsSync(join(product.path, "pubspec.yaml")) &&
        (entry?.publication === "controlled" ||
          (entry?.ownership === "original" && entry?.publication === "internal"))
      );
    })
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

function nonCaretConstraints(product) {
  const pubspec = readYaml(join(product.path, "pubspec.yaml"));
  const rows = [];
  for (const section of ["dependencies", "dev_dependencies"]) {
    for (const [name, constraint] of Object.entries(pubspec[section] ?? {})) {
      if (typeof constraint === "string" && !constraint.trim().startsWith("^")) {
        rows.push(`${product.id}:${section}:${name}:${constraint}`);
      }
    }
  }
  return rows;
}

describe("fleet dependency constraints", () => {
  fleetIt(
    "keeps non-caret hosted constraints pinned to the operator-approved thematic_images exception",
    () => {
      const actual = dependencyPolicyProducts().flatMap(nonCaretConstraints);
      expect(
        actual,
        "Hosted dependency policy requires explicit fresh caret constraints. If this fails, either restore caret form or record a deliberate scoped exception; do not reintroduce broad manual ranges.",
      ).toEqual(["thematic_images:dependencies:meta:>=1.19.0 <3.0.0"]);
    },
  );

  fleetIt("keeps the platform transitive lower-bound floor explicit", () => {
    const required = new Map([
      ["cross_file_manager", "^3.2.0"],
      ["fresher", "^3.2.0"],
    ]);
    const actual = dependencyPolicyProducts()
      .filter((product) => required.has(product.id))
      .map((product) => {
        const pubspec = readYaml(join(product.path, "pubspec.yaml"));
        return [product.id, pubspec.dependencies?.platform];
      });
    expect(
      Object.fromEntries(actual),
      "platform 3.0.0 is syntactically resolvable through current transitive constraints but does not compile on the fleet SDK floor because it references Platform.packageRoot. Keep a direct caret floor in each affected product; do not remove it as an apparently unused import dependency.",
    ).toEqual(Object.fromEntries(required));
  });
});
