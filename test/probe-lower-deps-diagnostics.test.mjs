// requirement verification-depth-local-only (operator direction 2026-12-16):
// the controlled reproduction probe mutates only a disposable copy, and its
// line-oriented pubspec surgery must refuse ambiguity instead of guessing.
// These tests cover only the pure mutation helper; the expensive lane itself
// remains an explicit local run.

import { describe, expect, it } from "vitest";

import { removeDirectDependencyLine } from "../scripts/probe-lower-deps-diagnostics.mjs";

const PUBSPEC = [
  "name: example",
  "version: 1.0.0",
  "",
  "dependencies:",
  "  flutter:",
  "    sdk: flutter",
  "  archive: ^4.7.1",
  '  path: "^1.9.1"',
  "  platform: ^3.2.0",
  "  #commented_out: ^1.0.0",
  "",
  "dev_dependencies:",
  "  platform: ^3.1.0",
  "",
  "flutter:",
  "  assets:",
  "    - assets/",
  "",
].join("\n");

describe("removeDirectDependencyLine", () => {
  it("removes exactly the direct dependency line and preserves every other byte", () => {
    const { text, removedLine } = removeDirectDependencyLine(PUBSPEC, "platform");
    expect(removedLine).toBe("platform: ^3.2.0");
    expect(text).not.toMatch(/^\s+platform: \^3\.2\.0/m);
    expect(text.split("\n")).toHaveLength(PUBSPEC.split("\n").length - 1);
    const expected = PUBSPEC.replace("  platform: ^3.2.0\n", "");
    expect(text).toBe(expected);
  });

  it("does not match a same-named entry in dev_dependencies", () => {
    const onlyDev = PUBSPEC.replace("  platform: ^3.2.0\n", "");
    expect(() => removeDirectDependencyLine(onlyDev, "platform")).toThrow(
      /no direct dependency line/,
    );
  });

  it("refuses multiline dependency entries instead of partially removing them", () => {
    expect(() => removeDirectDependencyLine(PUBSPEC, "flutter")).toThrow(/multiline/);
  });

  it("refuses missing dependencies honestly", () => {
    expect(() => removeDirectDependencyLine(PUBSPEC, "nonexistent")).toThrow(
      /no direct dependency line/,
    );
  });

  it("refuses ambiguous repeated declarations", () => {
    const duplicated = PUBSPEC.replace(
      "  platform: ^3.2.0\n",
      "  platform: ^3.2.0\n  platform: ^3.2.0\n",
    );
    expect(() => removeDirectDependencyLine(duplicated, "platform")).toThrow(/ambiguous/);
  });

  it("ignores commented-out dependency lines", () => {
    expect(() => removeDirectDependencyLine(PUBSPEC, "commented_out")).toThrow(
      /no direct dependency line/,
    );
  });
});
