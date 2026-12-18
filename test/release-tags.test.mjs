// requirement release-navigation-local-only (operator direction 2026-12-18):
// proven controlled releases receive annotated git tags without replacing the
// release ledger as canonical provenance and without mechanically creating
// GitHub Releases.

import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import {
  inspectReleaseTag,
  releaseTagName,
  requiredReleaseTags,
} from "../scripts/sync-release-tags.mjs";
import { fleetCheckoutState } from "./fleet-checkout.mjs";

const SCRIPT = resolve("scripts/sync-release-tags.mjs");
const tempRoots = [];
const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
}

function makeProductFixture() {
  const root = mkdtempSync(join(tmpdir(), "release-tag-fixture-"));
  tempRoots.push(root);
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, "pubspec.yaml"), "name: alpha\nversion: 1.0.0\n");
  git(root, ["init", "-q"]);
  git(root, ["add", "pubspec.yaml"]);
  git(root, [
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=fixture@example.com",
    "commit",
    "-qm",
    "release alpha",
  ]);
  const commit = git(root, ["rev-parse", "HEAD"]);
  return {
    root,
    expected: {
      product: "alpha",
      package: "alpha",
      version: "1.0.0",
      commit,
      tag: "v1.0.0",
    },
  };
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("release tag policy", () => {
  fleetIt(
    "keeps annotated tags aligned with the committed provenance ledger",
    () => {
      const result = spawnSync(process.execPath, [SCRIPT], {
        cwd: process.cwd(),
        encoding: "utf8",
        timeout: 60_000,
      });
      expect(result.status, `${result.stdout}\n${result.stderr}`).toBe(0);
      expect(result.stdout).toContain("proven releases have annotated tags");
    },
    60_000,
  );

  it("derives v-version tags from ledger entries", () => {
    const ledger = {
      schema: "warpgogol/products-releases@1",
      releases: [
        {
          product: "alpha",
          package: "alpha",
          version: "1.2.0",
          commit: "a".repeat(40),
        },
      ],
    };
    expect(requiredReleaseTags(ledger)).toEqual([
      {
        product: "alpha",
        package: "alpha",
        version: "1.2.0",
        commit: "a".repeat(40),
        tag: "v1.2.0",
      },
    ]);
    expect(releaseTagName({ version: "1.2.0" })).toBe("v1.2.0");
  });

  it("distinguishes missing, lightweight, and correctly annotated tags", () => {
    const { root, expected } = makeProductFixture();
    expect(inspectReleaseTag(root, expected).status).toBe("missing");

    git(root, ["tag", expected.tag, expected.commit]);
    expect(inspectReleaseTag(root, expected).status).toBe("invalid");
    expect(inspectReleaseTag(root, expected).problem).toContain("not annotated");
  });

  it("accepts an annotated tag peeled to the proven release commit", () => {
    const { root, expected } = makeProductFixture();
    git(root, [
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=fixture@example.com",
      "tag",
      "-a",
      expected.tag,
      expected.commit,
      "-m",
      "alpha 1.0.0",
    ]);

    expect(inspectReleaseTag(root, expected)).toEqual({ status: "ok", problem: null });
  });
});
