---
id: ADR-0001
title: "Adopt the Dart and Flutter product fleet into the Forge business control plane"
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
related: []
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers: []
---

# ADR-0001: Adopt the Dart and Flutter product fleet into the Forge business control plane

## Context

The operator maintains an estate of 59 independent open-source Dart/Flutter git repositories (libraries, game-tech tooling, apps) published under github.com/syrokomskyi. The repositories lived flat in one folder without unified engineering governance: no shared decision records, no agent portable contract, inconsistent documentation state, and 27 repos carrying uncommitted batch edits. Forge v11 offers a business topology — a direct-mode control plane with managed session-mode products under `products/` — designed exactly for multi-product estates.

## Decision

Adopt the entire fleet as managed products of one Forge business control plane rooted at the fleet folder, using `business.project.adopt` for every repository and the `forge-shell` profile for all products.

- Product ids and directory names are normalized to the Forge product-id alphabet `^[a-z0-9]+(-[a-z0-9]+)*$` (47 of 59 renamed snake_case/kebab-mixed to kebab-case).
- Sibling dependency paths in `pubspec.yaml`/`pubspec.lock` are rewritten to the renamed directories; Dart package names stay unchanged.
- All uncommitted pre-migration state is snapshotted into per-repo commits before adoption.

## Justification

The business topology matches the estate shape: every product keeps its own git repository, remote, and release line while the control plane owns the portable agent contract (AGENTS.md, skills, validators) once. Alternatives considered: standalone Forge per repository (59 independent runtimes, no fleet-level governance, heavy duplication) and no adoption (status quo: no governance at all). Adoption is reversible per product via `business.project.extract`.

## Consequences

- Positive: one authoritative Forge runtime; roster-backed fleet inventory in `system/products.yaml`; per-product `forge.yaml` + `AGENTS.md` committed; dependency paths verified resolving (`dart pub get` / `flutter pub get` green on the deepest dependency chain); `business.validate` gate active with a doctor surface.
- Negative: local directory names no longer match GitHub repository names (kebab vs snake); IDE workspaces and scripts referencing old flat paths need adjustment; intra-fleet path dependencies now require the products/ layout.
- Technical debt: `../names` references in business-card/game-souls-angel/subject-chat point at an external repository absent from the fleet (pre-existing); deprecated intra-repo paths in business-card site_shop are stale (pre-existing); two products miss nested AGENTS.md files flagged by doctor.

## Evolution

Revisit when: a Dart/Flutter-specific stack profile lands in Forge (migrate products off forge-shell), the fleet grows beyond comfortable single-window management, or export lines toward pub.dev publication mirrors are declared. Implementation evidence: migration commits in every product repository dated 2026-12-13 and the control-plane initial commit.

## Acceptance criteria

- [x] AC-1: THE system/products.yaml roster SHALL list exactly 59 active products, each present on disk under products/ (evidence: file: system/products.yaml)
- [x] AC-2: THE products SHALL each remain an independent git repository with its origin remote intact (evidence: git remote in every products/<id> checkout)
- [x] AC-3: THE sibling dependency paths SHALL resolve after kebab-case renaming (evidence: flutter pub get green in products/vast-world, the deepest dependency chain)

<!-- Optional. If present, each criterion is a falsifiable claim about an observable artifact,
     written in EARS form with a stable AC-N: identifier. See packages/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md (RFC-0996).
     When this section exists and the ADR is implemented, adr.validate enforces AV-17: all items must be checked with (evidence: ...). -->

