import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { fleetCheckoutState } from "./fleet-checkout.mjs";

const suitesRoot = resolve("suites");
const workflows = [
  "color_image_workflow",
  "file_data_workflow",
  "game_tooling_workflow",
  "naming_domain_workflow",
];

function runShell(command) {
  return spawnSync(command, {
    cwd: suitesRoot,
    encoding: "utf8",
    shell: true,
    timeout: 120_000,
  });
}

const dartProbe = spawnSync("dart --version", { encoding: "utf8", shell: true });
const checkoutMode = fleetCheckoutState(process.cwd()).mode;
const canExecuteSuites = checkoutMode === "fleet" && dartProbe.status === 0;
const executableIt = canExecuteSuites ? it : it.skip;

describe("fleet suite composition harness", () => {
  it("declares four executable offline-friendly workflow suites", () => {
    expect(existsSync(join(suitesRoot, "pubspec.yaml"))).toBe(true);
    expect(existsSync(join(suitesRoot, "test", "suite_workflows_test.dart"))).toBe(true);

    const readme = readFileSync(join(suitesRoot, "README.md"), "utf8");
    for (const workflow of workflows) {
      expect(existsSync(join(suitesRoot, "bin", `${workflow}.dart`))).toBe(true);
      expect(readme).toContain(`dart run bin/${workflow}.dart`);
    }
  });

  executableIt(
    "passes the executable cross-product suite tests in a complete fleet checkout",
    () => {
      const pubGet = runShell("dart pub get");
      expect(pubGet.status, `${pubGet.stdout}\n${pubGet.stderr}`).toBe(0);

      const result = runShell("dart test");
      expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
      expect(result.stdout).toContain("All tests passed");
    },
    180_000,
  );
});
