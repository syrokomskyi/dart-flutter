import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { loadFleet } from "../scripts/fleet-verify.mjs";
import { fleetCheckoutState } from "./fleet-checkout.mjs";

const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function entry(fleet, id) {
  return fleet.products.find((product) => product.id === id)?.catalog;
}

describe("portfolio boundaries", () => {
  fleetIt("keeps non-controlled products inside the ADR-0008 publication boundaries", () => {
    const fleet = loadFleet(process.cwd());
    const expectations = {
      ai_gen: ["package", "experimental", "original", "internal", "manual"],
      base_server: ["package", "experimental", "original", "internal", "manual"],
      dart_helpers: ["package", "active", "original", "internal", "manual"],
      flutter_helpers: ["package", "active", "original", "internal", "manual"],
      flutter_grpc_demo: ["demo", "active", "original", "not-applicable", "manual"],
      dart_flutter_fresher: ["template", "active", "original", "not-applicable", "manual"],
      publish_tools: ["package", "experimental", "fork", "upstream", "manual"],
      stacked_card_carousel: ["package", "experimental", "fork", "upstream", "manual"],
      tiled_dart: ["workspace", "experimental", "fork", "upstream", "manual"],
      dart_company_lints: ["package", "legacy", "fork", "controlled", "fresher"],
    };

    for (const [id, expected] of Object.entries(expectations)) {
      const catalog = entry(fleet, id);
      expect(catalog, `missing catalog entry for ${id}`).toBeTruthy();
      expect([
        catalog.kind,
        catalog.lifecycle,
        catalog.ownership,
        catalog.publication,
        catalog.maintenance,
      ]).toEqual(expected);
    }
  });

  fleetIt("keeps a root license file in every active product checkout", () => {
    const fleet = loadFleet(process.cwd());
    const missing = fleet.products
      .filter((product) => product.status === "active")
      .filter((product) => {
        const names = ["LICENSE", "LICENSE.md", "LICENSE.txt"];
        return !names.some((name) => existsSync(join(product.absolutePath, name)));
      })
      .map((product) => product.id);

    expect(missing).toEqual([]);
  });

  it("keeps the upstream residual register and narrow publish_tools patch artifact", () => {
    const residuals = readFileSync("docs/portfolio/upstream-residuals.md", "utf8");
    for (const id of [
      "tiled_dart",
      "publish_tools",
      "stacked_card_carousel",
      "dart_company_lints",
    ]) {
      expect(residuals).toContain(`\`${id}\``);
    }
    expect(residuals).toContain("Neither path was executed");
    expect(residuals).toContain("publish_tools/pull/2");
    expect(residuals).toContain("tiled.dart/pull/104");

    const reevaluation = readFileSync("docs/portfolio/tiled-upstream-reevaluation.md", "utf8");
    expect(reevaluation).toContain("15 failed");
    expect(reevaluation).toContain("Remaining upstream split candidates");

    const patch = readFileSync(
      "docs/portfolio/publish_tools-homebrew-delete-failure.patch",
      "utf8",
    );
    expect(patch).toContain("ensureRepositoryDeletionSucceeded");
    expect(patch).toContain("throw GrinderException");
    expect(patch).toContain("test/repository_service_test.dart");
  });

  fleetIt("keeps fork and internal product READMEs explicit about portfolio status", () => {
    const expectations = new Map([
      ["products/ai_gen/README.md", "internal experimental package"],
      ["products/stacked_card_carousel/README.md", "not a controlled Warpgogol package"],
      ["products/tiled_dart/README.md", "experimental upstream-contribution workspace"],
      ["products/publish_tools/README.md", "upstream-contribution workspace"],
    ]);

    for (const [path, text] of expectations) {
      expect(readFileSync(path, "utf8")).toContain(text);
    }
  });
});
