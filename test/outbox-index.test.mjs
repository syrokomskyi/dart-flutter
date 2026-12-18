import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";

const OUTBOX_DIR = "docs/outbox";
const README_PATH = join(OUTBOX_DIR, "README.md");

describe("outbox evidence index", () => {
  it("indexes every versioned outbox entry exactly once", () => {
    const readme = readFileSync(README_PATH, "utf8");
    const ids = readdirSync(OUTBOX_DIR)
      .filter((name) => /^OB-\d{4}\.yaml$/.test(name))
      .sort();

    expect(ids.length).toBeGreaterThan(0);
    for (const file of ids) {
      const document = parseYaml(readFileSync(join(OUTBOX_DIR, file), "utf8"));
      expect(document.schema).toBe("forge/outbox@1");
      expect(document.id).toBe(file.slice(0, -".yaml".length));
      expect(["open", "served", "withdrawn"]).toContain(document.state);
      expect(readme).toContain(`| ${document.id} |`);
    }
  });
});
