import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse as parseYaml } from "yaml";

export function fleetCheckoutState(root) {
  const roster = parseYaml(readFileSync(join(root, "system", "products.yaml"), "utf8"));
  const activeProducts = (roster.products ?? []).filter((product) => product.status === "active");
  const missing = activeProducts.filter((product) => !existsSync(join(root, product.path)));
  const present = activeProducts.length - missing.length;

  if (missing.length === 0) {
    return { mode: "fleet", activeCount: activeProducts.length, presentCount: present, missing };
  }
  if (present === 0) {
    return {
      mode: "control-plane-only",
      activeCount: activeProducts.length,
      presentCount: present,
      missing,
    };
  }
  return {
    mode: "partial-fleet",
    activeCount: activeProducts.length,
    presentCount: present,
    missing,
  };
}
