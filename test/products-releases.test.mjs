// requirement release-provenance-local-only (operator direction 2026-12-16):
// controlled pub.dev releases must be bound to product commits by evidence that
// is validated locally, without adding GitHub Actions or other hosted CI load.
//
// The network refresh lives in scripts/sync-products-releases.mjs. These tests
// exercise only the offline `--check` contract: the committed fleet ledger must
// remain complete, and fixture mutations must fail before drift becomes silent.

import { afterEach, describe, expect, it } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { compareArchiveToCommit, compareDartVersions } from "../scripts/sync-products-releases.mjs";
import { fleetCheckoutState } from "./fleet-checkout.mjs";

const SCRIPT = resolve("scripts/sync-products-releases.mjs");
const tempRoots = [];
const fleetIt = fleetCheckoutState(process.cwd()).mode === "control-plane-only" ? it.skip : it;

function runSync(cwd, args = ["--check"]) {
  return spawnSync(process.execPath, [SCRIPT, ...args], {
    cwd,
    encoding: "utf8",
    timeout: 30_000,
  });
}

function outputOf(result) {
  return `${result.stdout}\n${result.stderr}`;
}

function git(root, args) {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
}

function makeFixture() {
  const root = mkdtempSync(join(tmpdir(), "products-releases-"));
  tempRoots.push(root);
  const productRoot = join(root, "products", "alpha");
  mkdirSync(join(root, "system"), { recursive: true });
  mkdirSync(productRoot, { recursive: true });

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
  writeFileSync(
    join(root, "system", "products-catalog.yaml"),
    [
      "schema: warpgogol/products-catalog@1",
      "products:",
      "  alpha:",
      '    description: "Alpha package"',
      "    kind: package",
      "    lifecycle: active",
      "    ownership: original",
      "    publication: controlled",
      "    maintenance: manual",
      "",
    ].join("\n"),
  );

  writeFileSync(join(productRoot, "pubspec.yaml"), "name: alpha\nversion: 1.0.0\n");
  git(productRoot, ["init", "-q"]);
  git(productRoot, ["config", "core.autocrlf", "false"]);
  git(productRoot, ["add", "pubspec.yaml"]);
  git(productRoot, [
    "-c",
    "user.name=Fixture",
    "-c",
    "user.email=fixture@example.com",
    "commit",
    "-qm",
    "release alpha",
  ]);
  const commit = git(productRoot, ["rev-parse", "HEAD"]);
  const committedAt = git(productRoot, ["show", "-s", "--format=%cI", "HEAD"]);

  writeFileSync(
    join(root, "system", "products-releases.generated.yaml"),
    [
      "schema: warpgogol/products-releases@1",
      'generatedAt: "2026-12-16T00:00:00.000Z"',
      "releases:",
      '  - product: "alpha"',
      '    package: "alpha"',
      '    version: "1.0.0"',
      '    publishedAt: "2026-12-16T00:00:00.000Z"',
      '    archiveUrl: "https://pub.dev/api/archives/alpha-1.0.0.tar.gz"',
      `    archiveSha256: "${"0".repeat(64)}"`,
      `    commit: "${commit}"`,
      `    committedAt: "${committedAt}"`,
      "    verification:",
      '      mode: "pubdev-archive-tree-normalized-text-eol"',
      "      archiveFileCount: 1",
      "      matchedFileCount: 1",
      "      missingFileCount: 0",
      "      mismatchedFileCount: 0",
      "",
    ].join("\n"),
  );

  return root;
}

afterEach(() => {
  for (const root of tempRoots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe("release provenance ledger", () => {
  fleetIt(
    "keeps the committed controlled-release ledger valid offline",
    () => {
      const result = runSync(process.cwd());
      expect(
        result.status,
        `release provenance ledger is stale or invalid — run \`node scripts/sync-products-releases.mjs\` after publishing and commit the diff.\n${outputOf(result)}`,
      ).toBe(0);
    },
    30_000,
  );

  it("accepts a fixture entry whose commit exists and carries the released pubspec", () => {
    const root = makeFixture();
    const result = runSync(root);
    expect(result.status, outputOf(result)).toBe(0);
  }, 35_000);

  it("normalizes text line endings on both archive and commit sides", () => {
    const root = makeFixture();
    const productRoot = join(root, "products", "alpha");
    writeFileSync(join(productRoot, "crlf.txt"), "one\r\ntwo\r\n");
    git(productRoot, ["add", "crlf.txt"]);
    git(productRoot, [
      "-c",
      "user.name=Fixture",
      "-c",
      "user.email=fixture@example.com",
      "commit",
      "-qm",
      "add crlf fixture",
    ]);
    const commit = git(productRoot, ["rev-parse", "HEAD"]);

    const comparison = compareArchiveToCommit(
      [{ name: "crlf.txt", data: Buffer.from("one\ntwo\n", "utf8") }],
      productRoot,
      commit,
    );
    expect(comparison).toEqual({
      archiveFileCount: 1,
      matchedFileCount: 1,
      missingFileCount: 0,
      mismatchedFileCount: 0,
    });
  });

  it("accepts an unpublished forward development version with a changelog section", () => {
    const root = makeFixture();
    writeFileSync(join(root, "products", "alpha", "pubspec.yaml"), "name: alpha\nversion: 1.0.1\n");
    writeFileSync(
      join(root, "products", "alpha", "CHANGELOG.md"),
      "# Changelog\n\n## Unreleased\n\n## 1.0.1\n\n- Forward development.\n",
    );

    const result = runSync(root);
    expect(result.status, outputOf(result)).toBe(0);
    expect(outputOf(result)).toContain("forward development versions: alpha@1.0.1");
  }, 35_000);

  it("rejects an unpublished forward development version without a changelog section", () => {
    const root = makeFixture();
    writeFileSync(join(root, "products", "alpha", "pubspec.yaml"), "name: alpha\nversion: 1.0.1\n");

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain(
      "alpha: forward development version alpha@1.0.1 lacks a CHANGELOG.md section",
    );
  }, 35_000);

  it("rejects a missing provenance entry that is not ahead of the latest proven release", () => {
    const root = makeFixture();
    writeFileSync(join(root, "products", "alpha", "pubspec.yaml"), "name: alpha\nversion: 0.9.0\n");

    const result = runSync(root);
    expect(result.status).toBe(1);
    expect(outputOf(result)).toContain(
      "alpha: current controlled release alpha@0.9.0 has no provenance entry and is not ahead of latest proven version 1.0.0",
    );
  }, 35_000);
});

describe("Dart version comparison", () => {
  it("orders semantic versions and treats release versions as newer than prereleases", () => {
    expect(compareDartVersions("1.0.1", "1.0.0")).toBeGreaterThan(0);
    expect(compareDartVersions("1.0.0", "1.0.0-dev.1")).toBeGreaterThan(0);
    expect(compareDartVersions("1.0.0+2", "1.0.0+1")).toBe(0);
  });
});
