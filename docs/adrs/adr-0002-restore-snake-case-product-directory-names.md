---
id: ADR-0002
title: "Restore snake_case product directory names for the Dart/Flutter fleet"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: package
decider: architecture
createdAt: 2026-12-13
updatedAt: 2026-12-13
implementedAt: 2026-12-13
closedAt:
supersedes: []
supersededBy:
related: [ADR-0001]
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers: []
---

# ADR-0002: Restore snake_case product directory names for the Dart/Flutter fleet

## Context

ADR-0001 normalized product ids and directory names to kebab-case, the Forge product-id alphabet default. One day of operation surfaced a structural conflict: the Dart ecosystem is snake_case end to end — pub.dev package names, the original GitHub repository names, and the tooling built on both. Concretely, Fresher (the fleet's own maintenance tool) resolves maintained projects as sibling directories `../<project_id>` where the id is the snake_case package name; under kebab-case directories only 3 of the 18 Fresher-managed products resolved (`fresher`, `datapipe`, `wfile`), and a full run would have created junk underscore-suffixed sibling directories or failed at the git-log step. The kebab names also forced every sibling `path:` dependency in `pubspec.yaml`/`pubspec.lock` to diverge from the names the Dart ecosystem uses everywhere else.

## Decision

Reverse the naming normalization of ADR-0001 for this business: product directory names and roster ids are snake_case, matching the Dart package names and (for nearly all products) the original GitHub repository names. The Forge kebab-case naming-convention lint is waived for the Dart/Flutter product fleet; `products/` directory names follow the Dart ecosystem instead.

- 44 of 52 product directories renamed kebab-case → snake_case (8 single-word products unaffected).
- Roster ids and paths in `system/products.yaml` updated to match.
- Sibling dependency paths in `pubspec.yaml`/`pubspec.lock` rewritten back to snake_case directories (65 files); Dart package names were never changed and are unaffected.
- Per-product `forge.yaml` and `AGENTS.md` metadata updated to the snake_case ids (88 files).
- GitHub remotes are untouched; `inspiring-courses` keeps its dashed remote as the single known folder/remote mismatch.

## Justification

Directory names must serve the ecosystem that consumes them daily. For a pure Dart/Flutter fleet that ecosystem is pub.dev-style snake_case: package names are immutable once published, Fresher's project resolution depends on them, and `path:` dependencies read naturally. The Forge kebab default is a generic cross-stack convention with no functional benefit here — it is enforced only by an opt-in lint — while its cost is a permanent translation layer between directory names and everything else. ADR-0001 itself listed the folder/remote mismatch as a negative consequence; this ADR removes it for 51 of 52 products.

## Consequences

- Positive: Fresher resolves all 18 managed products correctly (verified: `dart:id_gen` files report `unchanged` instead of `added`); `flutter pub get` green on products/vast_world, the deepest dependency chain, with snake_case path dependencies; directory names match repository names again.
- Negative: diverges from the Forge product-id alphabet documentation (`kebab-case` in command help text); the naming-convention lint must not be applied to `products/` in this business.
- Neutral: product-internal git histories are unaffected (a directory rename outside a repository is invisible to it).

## Evolution

Revisit when: Forge gains per-business naming-alphabet configuration (declare snake_case officially instead of waiving the lint), or a non-Dart product joins the fleet (it may follow kebab-case without conflict). Implementation evidence: verification run of Fresher on `dart:id_gen` and `flutter pub get` in `products/vast_world` dated 2026-12-13.

## Acceptance criteria

- [x] AC-1: THE product directories SHALL be snake_case for all 52 roster entries (evidence: `ls products/` — no directory contains a hyphen)
- [x] AC-2: THE sibling dependency paths SHALL resolve after snake_case renaming (evidence: flutter pub get green in products/vast_world, the deepest dependency chain)
- [x] AC-3: THE Fresher project resolution SHALL map all 18 Fresher-managed products to existing directories (evidence: fresher dry-run reports `unchanged`/`skipped` file statuses for dart:id_gen instead of `added`)
