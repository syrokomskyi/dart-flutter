---
id: ADR-0007
title: "Classify fleet products in a control-plane catalog"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: workspace
decider: architecture
createdAt: 2026-12-16
updatedAt: 2026-12-16
implementedAt: 2026-12-16
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0001
  - ADR-0005
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0007: Classify fleet products in a control-plane catalog

## Context

The business control plane manages 32 independent Dart and Flutter product repositories through `system/products.yaml`. That roster is authoritative for fleet membership, but `forge/business-roster@1` carries only `id`, `path`, `remote`, `profile`, and `status`; its upstream schema is strict, and Forge lifecycle commands may strip unknown fields when rewriting it.

The fleet audit of 2026-12-16 showed that these 32 rows are not homogeneous products. Twenty-three are controlled publishable packages whose local versions match pub.dev and whose publisher is `warpgogol.com`. Nine are exceptions for different reasons: internal or experimental packages (`ai_gen`, `base_server`, `dart_helpers`, `flutter_helpers`), infrastructure or demo workspaces (`dart_flutter_fresher`, `flutter_grpc_demo`), and upstream-controlled forks or contribution workspaces (`publish_tools`, `stacked_card_carousel`, `tiled_dart`). In addition, `dart_company_lints` is simultaneously a controlled publication, a legacy product, a fork-derived package, and a Fresher-managed package. A single flat `active` roster status cannot express these distinctions.

ADR-0005 already established the local pattern of keeping control-plane presentation metadata outside the strict roster: `system/products-descriptions.yaml` is a companion input rendered into the root README by `scripts/sync-products-readme.mjs`. Fresher also has product overlay directories, but only for the 23 controlled publishable products. Overlay presence is evidence about maintenance coverage; it is not a business lifecycle classification and cannot explain why a product has no overlay.

Externally visible facts such as pub.dev version, score, publisher, GitHub visibility, repository topics, and even current Fresher overlay presence are mutable evidence. Hand-copying them into a registry would create a second truth that drifts. The registry needs to store durable fleet-level decisions while validators compute or probe changing facts.

## Decision

The control plane records durable fleet product classification in a single workspace-owned catalog, `system/products-catalog.yaml`, and renders the root README products section from that catalog.

- `system/products-catalog.yaml` uses schema `warpgogol/products-catalog@1` and is keyed by roster product id. It subsumes the curated descriptions currently held in `system/products-descriptions.yaml`; after migration the descriptions file is no longer a separate input.
- Each catalog entry carries exactly five orthogonal classification axes: `kind` (`package`, `template`, `demo`, `workspace`), `lifecycle` (`active`, `experimental`, `legacy`, `retired`), `ownership` (`original`, `fork`), `publication` (`controlled`, `internal`, `upstream`, `not-applicable`, `candidate`), and `maintenance` (`fresher`, `manual`, `none`).
- The catalog stores durable decisions, not dynamic snapshots. Pub.dev/GitHub state, pubspec facts, and Fresher overlay presence are computed or probed by validators and audits rather than duplicated as curated data.
- The README projection groups all active roster products publication-first into controlled published packages, internal/experimental products, infrastructure/demo products, and upstream-controlled forks. Tables render `Product | Profile | Description`, where the compact profile has the form `package · active · original · controlled · fresher`.
- Version 1 validation is offline and deterministic: schema/enums, roster coverage, stale ids, impossible combinations, byte-exact README projection, and local consistency with `publish_to`, root package shape, and Fresher overlay presence. Network probes belong to a separate audit workstream.
- In the initial mapping no unpublished product is marked `candidate`. `ai_gen` is `experimental/internal`; upstream-first forks (`publish_tools`, `stacked_card_carousel`, `tiled_dart`) are `experimental/fork/upstream/manual`; `dart_company_lints` is `legacy/fork/controlled/fresher`.

## Justification

The fleet needs a small deep module for questions that currently require manual reconstruction across roster YAML, pubspec files, pub.dev, GitHub, review reports, and operator memory. The catalog interface is small — five durable axes per product — but hides the classification complexity that otherwise leaks into every release sweep, README rendering decision, and audit.

A control-plane file is the correct home because lifecycle is a fleet-level business interpretation, not a product-local implementation fact. Product repositories remain authoritative for product-local facts such as package names, dependencies, source code, tests, and `publish_to`. The control plane remains authoritative for fleet membership and now for fleet-level classification. This separation avoids modifying 32 independent repositories merely to answer a portfolio question.

The catalog design follows the ADR-0005 precedent but generalizes it. Extending `system/products.yaml` directly is not viable locally because the upstream schema is strict. Extending `system/products-descriptions.yaml` in place would leave a misleading filename. Adding a parallel `system/products-lifecycle.yaml` would create two keyed-by-product metadata files that can drift. Migrating descriptions into one `products-catalog.yaml` keeps one projection source without pretending that the Forge roster already supports lifecycle metadata. OB-0012 records the upstream capability request for native roster lifecycle support.

Fresher was rejected as the registry home because it is a maintenance mechanism and is itself one of the fleet products. Its overlay directories cover only products already onboarded into that maintenance mechanism. Absence of an overlay is ambiguous: it can mean internal, demo, template, upstream fork, or simply not yet onboarded. The correct relationship is instead that catalog `maintenance` records intent while a validator computes actual Fresher overlay presence as evidence.

The five-axis model was chosen over a flat status because real products combine independent properties. `dart_company_lints` is the clearest case: it is a legacy fork with controlled publication and Fresher maintenance. A flat enum such as `active-published`, `fork`, or `legacy` would force one of those facts to erase the others. Orthogonal axes keep the model small without losing those distinctions.

Publication-first grouping was chosen for the README because the operator's primary fleet question is publication ownership and eligibility. Thus `dart_company_lints` remains in the controlled published group with its legacy/fork profile visible, while the fork group contains products whose publication belongs upstream. Dynamic publication state is still not rendered as a claim in the catalog; it must be verified externally when needed.

The initial mapping deliberately contains no `candidate` rows. A deeper audit found no unpublished product ready for PubDev as-is. `stacked_card_carousel` is the strongest conditional future candidate because upstream demand exists and the local fork contains substantive fixes, but the accepted upstream-first policy means it remains `publication: upstream` until contribution is attempted or consciously rejected. `flutter_helpers` may become a candidate only after decomposition or narrowing; publishing the current helper umbrella would not meet the fleet's professional standard.

## Consequences

- Positive: the control plane gains one machine-readable answer to product role, lifecycle, ownership, publication intent, and maintenance intent; the README stops presenting unlike repositories as a flat homogeneous fleet; publication and audit workstreams can mechanically exclude internal, demo, template, and upstream-controlled rows; future lifecycle decisions become explicit diffs rather than memory.
- Positive: the projection remains deterministic and offline. External network state cannot make ordinary control-plane tests flaky, while local consistency checks still catch drift between classification intent, `publish_to`, package shape, and Fresher coverage.
- Negative: the control plane owns another schema and validation surface. Classification judgment can become stale when product strategy changes, so the file must be treated as a decision ledger rather than documentation trivia.
- Negative: the compact README profile is denser than the previous two-column table. This is accepted because the README is primarily a control-plane artifact for operators and agents, not a marketing page.
- Technical debt: upstream roster semantics for `frozen` and `extracted` are not yet exercised in this business. Version 1 therefore applies to the current active roster and treats broader roster-status interaction as an evolution point.
- Technical debt: network verification of pub.dev ownership, scores, GitHub metadata, and upstream divergence remains outside this decision. A separate fleet audit module should consume the catalog once implemented.
- Technical debt: the upstream capability request OB-0012 remains open. If Forge implements native lifecycle metadata, this local catalog may need migration or withdrawal in favor of the upstream schema.

## Evolution

Revisit this decision when any of the following occurs: Forge ships native roster lifecycle metadata sufficient for OB-0012; a roster product enters `frozen` or `extracted` status and the interaction with catalog coverage must be defined; the first product is consciously marked `candidate` or `retired`; an upstream-first fork becomes a hard fork or is retired after contribution; or a network fleet audit is introduced that needs a richer machine interface than README projection.

The implementation migration should be atomic once the ADR is accepted: create `system/products-catalog.yaml`, migrate descriptions, update `scripts/sync-products-readme.mjs` and tests, regenerate the README marker zone, and remove `system/products-descriptions.yaml` as a separate input. No product repository is modified, published, renamed, archived, or extracted by this ADR itself.

## Acceptance criteria

- [x] AC-1: WHEN `system/products-catalog.yaml` exists, THE catalog SHALL declare schema `warpgogol/products-catalog@1` and contain exactly one classification entry for every active roster product, each with the five fixed axes and no dynamic pub.dev or GitHub snapshot fields (evidence: local probe 2026-12-16 — schema `warpgogol/products-catalog@1`, 32 catalog entries for 32 active roster products, no missing ids, exact key sets only; file: system/products-catalog.yaml)
- [x] AC-2: WHEN an active roster product lacks a catalog entry, THE validation path SHALL exit non-zero and name the missing product (evidence: vitest fixture — exit 1 with `missing catalog entries for active products: alpha`; file: test/products-readme.test.mjs)
- [x] AC-3: WHEN a catalog entry violates an enum or an impossible combination such as original ownership with upstream publication, THE validation path SHALL exit non-zero before rendering the README (evidence: manual enum probe 2026-12-16 — exit 1 with `kind must be one of package, template, demo, workspace` and README unchanged; vitest impossible-combination fixture — exit 1 naming original/upstream and README unchanged; files: scripts/sync-products-readme.mjs, test/products-readme.test.mjs)
- [x] AC-4: WHEN local consistency checks find that classification intent contradicts root pubspec shape, `publish_to`, or Fresher overlay presence, THE validation path SHALL report the contradiction without requiring network access (evidence: vitest fixtures — controlled/`publish_to: none` and fresher/missing-overlay contradictions each exit 1 with product-specific messages, no network access; files: scripts/sync-products-readme.mjs, test/products-readme.test.mjs)
- [x] AC-5: WHEN the README projection is regenerated, THE marker zone SHALL group all active products publication-first and render compact profiles in `Product | Profile | Description` tables (evidence: README.md marker zone 2026-12-16 — Controlled published packages (23), Internal / experimental (4), Infrastructure / demo (2), Forks / upstream (3), compact five-axis profiles)
- [x] AC-6: WHEN the committed tree is synchronized, THE `pnpm test` run SHALL include the catalog validation and faithful-projection check and exit zero (evidence: `pnpm test` 2026-12-16 — Test Files 1 passed (1), Tests 7 passed (7); file: test/products-readme.test.mjs)
