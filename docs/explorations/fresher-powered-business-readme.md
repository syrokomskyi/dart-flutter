---
id: fresher-powered-business-readme
title: "Powered-by-Fresher business control plane README"
createdAt: 2026-12-15
status: explored
related: []
---

# Exploration: Powered-by-Fresher business control plane README

## Idea

The operator wants three things for the business control plane README (`README.md` at the repository root):

1. A link to the Forge site `forge.warpgogol.com`.
2. A stylish table of all fleet products with links to their GitHub repositories and descriptions.
3. An answer to the architectural question: should this folder be **powered by Fresher** — i.e. should the README be generated through the Fresher template machinery instead of hand-edited?

## Codebase findings

### Fresher destination resolution is structurally sibling-only

`products/fresher/lib/src/tool/fresh_all/fresh_all.dart` hardcodes `pathPrefix: '..'` for `FreshProjectFiles`, `UpgradeProject`, and `GitLog`. Maintained projects are resolved at `<base>/../<project_id>` — strictly as siblings of the maintenance base. The base `products/dart_flutter_fresher` can therefore reach only `products/*`. The business root `C:\projects\dart-flutter` is the **parent** of `products/` and is unreachable without one of:

- a Fresher core change (per-project destination paths or a target-mapping option);
- a symlink `products/dart-flutter` pointing at the business root — Windows symlinks need privileges, `products/` is gitignored so the link would be invisible, local-only, and fragile;
- a separate maintenance base placed directly in `C:\projects\` (where `dart-flutter` is a sibling) — a new repository outside any control plane, maintaining exactly one project.

### Fresher variables are scalar — the products table cannot be data-generated

The template system (`+/+README.md/` fragment folders, `+.yaml` variables) substitutes scalar `{{variables}}` only. There is no iteration or collection mechanism. A products table inside a Fresher template would be a **static fragment hand-edited in the template** — the hand-edit moves from the README into the template, but does not disappear. Meanwhile the authoritative machine-readable fleet source already exists: `system/products.yaml` (32 products with `id`, `path`, `remote`, `status`). Fresher knows nothing about it. Net effect: full Fresher adoption would create a **second manual copy of the roster** — a worse drift position than today.

### Overlay inventory covers only part of the fleet

18 of 32 roster products have Fresher overlays (dart tier: animation_tools, astronomical_measurements, datapipe, domain_aim, domain_available, domain_price, fresher, id_gen, json_dart, pure_dart_ui, replace_palette, thematic_images, thematic_names, wfile; flutter tier: cross_file_manager, flutter_image_converter, magic_draw, title_widget). 14 do not, including `dart_flutter_fresher` itself. The warpgogol-readme-standard v0.3.3 explicitly scopes mechanical rollout to the overlay inventory.

### The README standard is scoped to pub.dev packages — the control plane is not one

`docs/specs/warpgogol-readme-standard` applies to Dart/Flutter packages: pub badges, API fingerprint, `dart pub add` install, pub.dev links. The control plane is a pnpm/Node forge-shell project with no pubspec and **no git remote** — local governance infrastructure. Most of the v0.3 composition does not apply. Fresher file projection itself is content-agnostic, so a parallel business composition is technically possible — but it is a new template family, not a reuse of the existing one.

### Infrastructure precedent: the maintenance base does not maintain itself

`dart_flutter_fresher` has no overlay for itself; its own README is hand-written. Infrastructure repositories are currently hand-maintained in this ecosystem.

### Forge-native generation precedent already exists in this README

The current root `README.md` contains a `<!-- forge:skills-count -->` marker pair rendered by `forge skill.doc-sync` — marker-delimited generated content inside a hand-written document is an established pattern here. `business.validate` exists as the direct-mode root artifact gate. A roster-driven products-table generator fits this pattern without touching Fresher at all.

### Descriptions are available but uneven

Most product `pubspec.yaml` files carry usable one-line descriptions (folded YAML scalars). A few products (`dart_helpers`, `tiled_dart`) have missing or stale description fields — a data-quality gap that any generation path would surface and could ratchet.

## Options

### Option 1: Hand-written stylish README, no generation

- **Approach:** Edit `README.md` directly: add the `forge.warpgogol.com` link and a hand-crafted products table (name, GitHub link, short description) composed once from the roster and pubspec descriptions.
- **Trade-offs:** Immediate, zero risk, full editorial control of style. The table is a frozen copy of the roster — but the fleet changes rarely, and adding a product is already a deliberate multi-step act where updating the README is one more checkbox. Does not honor the operator's "why hand-maintain what can be generated" instinct.
- **DNA alignment:** Pragmatism; the control plane README is operator-facing infrastructure, not a consumer package interface.
- **Blockers:** none.
- **Estimated effort:** small.

### Option 2: Roster-powered doc-sync generator (generation without Fresher)

- **Approach:** A small script (or future forge command) renders the products table from `system/products.yaml` + pubspec descriptions into marker-delimited sections of the README — the `skill.doc-sync` pattern extended to fleet inventory. Hand-written zones (intro, Forge link) stay manual; generated zones refresh mechanically. Optionally wired into the `doctor` validation surface so a stale table fails verification.
- **Trade-offs:** Honors the operator's intent with the actual authoritative source (the roster); no Fresher core change, no cross-repo coupling, no symlink hacks; testable locally. Cost: a new small piece of control-plane tooling to own. If the same need appears in other business planes, the generator belongs upstream in forge itself — a candidate `fo-outbox` entry.
- **DNA alignment:** Single source of truth; generated content marked as generated; mirrors the existing `forge:skills-count` precedent.
- **Blockers:** none for a local script version. A few products need pubspec description cleanup.
- **Estimated effort:** small-medium. Local decision — ADR-level at most.

### Option 3: Full Fresher adoption via Fresher core change

- **Approach:** Extend Fresher core with per-project destination paths (or a target-mapping option), create a business-tier template family in `dart_flutter_fresher` (or a new base), generate the control plane README through the standard `--no-upgrade --no-git-logs` ritual, carry the warpgogol imprint and `Maintained using fresher` provenance honestly.
- **Trade-offs:** Maximum consistency with fleet identity; one maintenance ritual the operator already knows. But: cross-product change (fresher core + dart_flutter_fresher + this repo) requiring an RFC; the products table **still** cannot be data-generated (scalar variables) — it would be a static template fragment duplicating the roster; the pub.dev-centric composition needs a parallel business variant; the sibling-hack alternatives are all fragile. High cost, and the central automation gain the operator imagined is not actually delivered by Fresher's current template model.
- **DNA alignment:** Generation-authority principle yes, but conflicts with the roster as single source of truth for fleet inventory.
- **Blockers:** Fresher core feature; RFC governance; spec ADR-0003 history shows deliberate reluctance to change Fresher core for documentation reasons.
- **Estimated effort:** large.

### Option 4: Fresher adoption via symlink trick

- **Approach:** `products/dart-flutter` symlink to the business root; overlay in `dart_flutter_fresher` as if it were a normal product.
- **Trade-offs:** No Fresher core change. But Windows symlink creation is privilege-gated, `products/` is gitignored (the link exists nowhere in version control), tooling and agents will trip over the recursion (`products/dart-flutter/products/dart-flutter/...`), and it fails invisibly on fresh clones. Rejected.
- **Estimated effort:** small, but negative value.

## Recommendation

**Option 1 now + Option 2 as the durable implementation of the operator's intent.**

The operator's instinct — "don't hand-maintain what can be generated" — is correct, but Fresher is the wrong generator for this artifact: it cannot reach the folder structurally, cannot iterate data into the table even in principle, and would duplicate the roster into a static template. The honest reading of "powered by Fresher" (generation authority, no drift) is better served by the roster-powered doc-sync that uses the source of truth this control plane already owns.

Suggested sequencing:

1. Hand-write the stylish README now (Forge link + products table) — the operator's concrete ask, unblocked immediately.
2. Record the doc-sync generator decision in a small ADR and implement it locally; consider an `fo-outbox` entry if the mechanism generalizes to other business planes.
3. Shelve full Fresher adoption; revisit only if multiple business control planes appear and need a shared README identity.

## Open questions

- Where should product descriptions live long-term: extracted from each `pubspec.yaml` (distributed, product-owned) or a `description` field added to `system/products.yaml` (central, roster-owned)? The roster extension is the smaller edit surface; pubspec extraction is more truthful to the products.
- Is the control plane ever going to be published (git remote, public README audience)? If yes, the warpgogol engineering imprint question returns and the calculus for Option 3 changes slightly.
- Should a stale generated table fail `doctor`/`business.validate` verification, or is regeneration a pre-commit ritual like the product fleet's pre-publish regeneration?
