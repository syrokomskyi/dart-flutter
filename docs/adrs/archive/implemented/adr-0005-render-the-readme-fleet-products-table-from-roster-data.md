---
id: ADR-0005
title: "Render the README fleet products table from roster data"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: workspace
decider: architecture
createdAt: 2026-12-15
updatedAt: 2026-12-15
implementedAt: 2026-12-15
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0003
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers: []
---

# ADR-0005: Render the README fleet products table from roster data

## Context

The business control plane root `README.md` carries a fleet products table — every managed product with its GitHub link and a one-line description — added in commit `da37d71`. That table is a hand-written copy of data whose authoritative source is the fleet roster `system/products.yaml` (`forge/business-roster@1`): 32 products with `id`, `path`, `remote`, and `status`. A frozen copy drifts silently whenever the roster changes.

The exploration `docs/explorations/fresher-powered-business-readme.md` examined generating the README through Fresher and rejected it: Fresher resolves maintained projects strictly as siblings of the maintenance base (the control plane root is unreachable from `products/dart_flutter_fresher`), its template variables are scalar and cannot iterate a products collection even in principle, and the warpgogol README standard composition (ADR-0003) is scoped to pub.dev packages, which the control plane is not.

Two further constraints shape the design. The roster schema is zod-`.strict()` in the forge validator (`businessRosterSchema` in `node_modules/@warpgogol/forge/dist/src/business/types.js`), so a `description` field cannot be added to roster entries — descriptions need a separate control-plane-owned surface. And the README already demonstrates the marker-zone generation pattern: `<!-- forge:skills-count -->` is rendered by `forge skill.doc-sync` inside an otherwise hand-written document.

Product `pubspec.yaml` descriptions were considered as the description source, but several products ship missing, stale, or marketing-toned descriptions (`base_server`, `publish_tools`, `dart_company_lints`; `dart_flutter_fresher`, `flutter_grpc_demo`, and the `tiled_dart` workspace root have none at all), and correcting them requires cross-product publishes — a heavy path for a control-plane presentation concern.

## Decision

The products table in the root `README.md` is rendered mechanically from `system/products.yaml` plus a control-plane-owned descriptions file `system/products-descriptions.yaml` by a repository script `scripts/sync-products-readme.mjs`, writing only inside the `<!-- forge:products-table -->` marker zone.

- `system/products-descriptions.yaml` carries schema `warpgogol/products-descriptions@1` and a `descriptions` map keyed by roster product id; a missing or empty description for an `active` roster product fails the run (ratchet).
- The script writes nothing outside the marker zone; all other README content stays hand-owned.
- Only roster products with `status: active` are rendered; the GitHub URL is derived from the roster `remote` (never assumed to equal the product id — `tiled_dart` maps to `tiled.dart`).
- A `--check` mode verifies faithful projection without writing and exits non-zero on drift; it is wired into `pnpm test` so staleness is mechanically detected rather than ritually remembered.

## Justification

The operator's requirement — never hand-maintain what can be generated — is best served by generating from the authoritative source this control plane already owns. The roster is the single source of truth for fleet membership; rendering from it makes the table correct by construction when products are added, retired, or re-remoted.

Alternatives considered:

- **Hand-maintained table** — the pre-decision state: zero tooling cost but silent drift, and no verification signal when the roster moves.
- **Fresher-powered README** — rejected in the exploration note: structurally unreachable target, no data iteration, pub.dev-scoped composition, and the table would remain a static template fragment duplicating the roster.
- **Roster-carried descriptions** — impossible without a forge schema change: `businessRosterSchema` is `.strict()`, and forge lifecycle commands (`upsertRosterProduct`) would strip unknown fields on rewrite even if parsing tolerated them.
- **pubspec extraction** — product-owned truth, but uneven quality today, the wrong audience (pub.dev consumers rather than the fleet operator), and corrections require cross-product publication. Curated control-plane descriptions are the smaller honest surface; the two description channels serve different readers and may converge later voluntarily.

Curating descriptions in `system/products-descriptions.yaml` duplicates intent, not data: the roster says which products exist, the descriptions file says how the control plane presents them. The ratchet (missing description fails the run) turns table maintenance from memory into mechanics.

## Consequences

- Positive: one edit surface for fleet presentation; adding a roster product forces exactly one new line in one file; drift is mechanically detectable via `--check` in `pnpm test`; the rendered format is stable and diff-friendly.
- Negative: a small Node script and one YAML file join the control-plane tooling inventory; descriptions can drift semantically from pubspec descriptions — accepted, because the audiences differ.
- Technical debt: the check is wired into `pnpm test` but not into the forge `doctor` validation surfaces; if forge later ships a native products-table doc-sync command, this script should migrate to it. A generalized version of the mechanism is a candidate `fo-outbox` entry for other business control planes.

## Evolution

Revisit when: forge implements native roster-driven doc-sync upstream (migrate and retire the script); pubspec descriptions reach uniform quality across the fleet (reconsider extraction as the source); a second business control plane appears (the mechanism moves upstream rather than being copied). The initial hand-written table of commit `da37d71` is the golden format the generator reproduces byte-for-byte.

## Acceptance criteria

<!-- Optional. If present, each criterion is a falsifiable claim about an observable artifact,
     written in EARS form with a stable AC-N: identifier. See packages/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md (RFC-0996).
     When this section exists and the ADR is implemented, adr.validate enforces AV-17: all items must be checked with (evidence: ...). -->

- [x] AC-1: WHEN roster and descriptions inputs are unchanged, THE script SHALL regenerate the marker zone byte-identically so that `--check` exits zero (evidence: `node scripts/sync-products-readme.mjs --check` → `README.md products table is synchronized (32 active products)`, exit 0, 2026-12-15)
- [x] AC-2: WHEN an active roster product lacks a description entry, THE script SHALL fail with a non-zero exit code naming the product (evidence: negative probe with the `wfile` entry removed → `missing descriptions for active products: wfile`, exit 1, 2026-12-15)
- [x] AC-3: WHEN the marker zone content is manually edited, THE `--check` mode SHALL exit non-zero without modifying the file (evidence: drift probe with an injected `DRIFTED` cell → `README.md products table is stale`, exit 1, `git hash-object` identical before and after, 2026-12-15)
- [x] AC-4: THE `pnpm test` run SHALL include the faithful-projection check and pass on a synchronized tree (evidence: `pnpm test` → `Test Files 1 passed (1)` covering `test/products-readme.test.mjs`, 2026-12-15)
