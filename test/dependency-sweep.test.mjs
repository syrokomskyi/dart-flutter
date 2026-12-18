// requirement dependency-sweep-local-only (operator direction 2026-12-18):
// dependency update candidates must be derived from constraints rather than
// committed library lockfiles, apply the dependency-adoption floor, and remain
// operator-reviewable local artifacts rather than hosted CI work.

import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

import {
  classifyOutdatedEntry,
  extractOutdatedDirectEntries,
  parseOutdatedDocument,
} from "../scripts/propose-dependency-sweep.mjs";

const SCRIPT = resolve("scripts/propose-dependency-sweep.mjs");

function runCheck(cwd = process.cwd()) {
  return spawnSync(process.execPath, [SCRIPT, "--check"], {
    cwd,
    encoding: "utf8",
    timeout: 30_000,
  });
}

function outputOf(result) {
  return `${result.stdout}\n${result.stderr}`;
}

describe("dependency sweep extraction", () => {
  const pubspec = {
    dependencies: {
      uuid: "^3.0.0",
    },
    dev_dependencies: {
      test: "^1.24.0",
    },
  };

  it("keeps direct constraint-excluding updates and ignores transitive or already-covered entries", () => {
    const packages = parseOutdatedDocument(
      JSON.stringify({
        packages: [
          {
            package: "uuid",
            kind: "direct",
            isDiscontinued: false,
            isCurrentRetracted: false,
            isCurrentAffectedByAdvisory: false,
            current: null,
            upgradable: { version: "3.0.7" },
            resolvable: { version: "4.7.0" },
            latest: { version: "4.7.0" },
          },
          {
            package: "test",
            kind: "dev",
            upgradable: { version: "1.34.0" },
            resolvable: { version: "1.34.0" },
            latest: { version: "1.34.0" },
          },
          {
            package: "matcher",
            kind: "transitive",
            upgradable: { version: "0.12.0" },
            resolvable: { version: "0.13.0" },
            latest: { version: "0.13.0" },
          },
        ],
      }),
    );

    expect(extractOutdatedDirectEntries(packages, pubspec)).toEqual([
      {
        dependency: "uuid",
        kind: "direct",
        constraint: "^3.0.0",
        currentVersion: null,
        upgradableVersion: "3.0.7",
        resolvableVersion: "4.7.0",
        latestVersion: "4.7.0",
        isDiscontinued: false,
        isCurrentRetracted: false,
        isCurrentAffectedByAdvisory: false,
      },
    ]);
  });

  it("does not treat equal resolvable and latest versions as evidence that a constraint already covers latest", () => {
    const packages = parseOutdatedDocument(
      JSON.stringify({
        packages: [
          {
            package: "uuid",
            kind: "direct",
            upgradable: { version: "3.0.7" },
            resolvable: { version: "4.7.0" },
            latest: { version: "4.7.0" },
          },
        ],
      }),
    );

    const entries = extractOutdatedDirectEntries(packages, pubspec);
    expect(entries).toHaveLength(1);
    expect(entries[0].upgradableVersion).toBe("3.0.7");
  });
});

describe("dependency adoption floor", () => {
  const entry = {
    dependency: "uuid",
    kind: "direct",
    constraint: "^3.0.0",
    currentVersion: null,
    upgradableVersion: "3.0.7",
    resolvableVersion: "4.7.0",
    latestVersion: "4.7.0",
    isDiscontinued: false,
    isCurrentRetracted: false,
    isCurrentAffectedByAdvisory: false,
  };

  it("marks a stable release at least seven days old as an adoption candidate", () => {
    const result = classifyOutdatedEntry(
      entry,
      { publishedAt: "2026-12-01T00:00:00.000Z" },
      new Date("2026-12-18T00:00:00.000Z"),
    );
    expect(result.status).toBe("adoption-candidate");
    expect(result.ageDays).toBe(17);
  });

  it("holds a release younger than seven days without hiding it", () => {
    const result = classifyOutdatedEntry(
      entry,
      { publishedAt: "2026-12-15T00:00:00.000Z" },
      new Date("2026-12-18T00:00:00.000Z"),
    );
    expect(result.status).toBe("held-by-adoption-floor");
    expect(result.reason).toContain("7-day dependency-adoption floor");
  });

  it("degrades honestly when publication metadata is unavailable", () => {
    const result = classifyOutdatedEntry(
      entry,
      { error: "HTTP 404" },
      new Date("2026-12-18T00:00:00.000Z"),
    );
    expect(result.status).toBe("metadata-unavailable");
  });
});

describe("committed dependency sweep report", () => {
  it("is structurally valid offline and covers the current controlled roster", () => {
    const result = runCheck();
    expect(result.status, outputOf(result)).toBe(0);
  }, 30_000);
});
