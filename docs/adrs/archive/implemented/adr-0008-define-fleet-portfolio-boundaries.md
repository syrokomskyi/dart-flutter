---
id: ADR-0008
title: "Define fleet portfolio boundaries"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: workspace
decider: architecture
createdAt: 2026-12-18
updatedAt: 2026-12-18
implementedAt: 2026-12-18
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0001
  - ADR-0007
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0008: Define fleet portfolio boundaries

## Context

The fleet catalog introduced by ADR-0007 classifies products correctly, but several portfolio boundaries remain ambiguous in practice. Three repositories are upstream-controlled forks (`tiled_dart`, `publish_tools`, and `stacked_card_carousel`), four repositories are internal packages (`ai_gen`, `base_server`, `dart_helpers`, and `flutter_helpers`), two repositories are infrastructure or demo surfaces (`dart_flutter_fresher` and `flutter_grpc_demo`), and `dart_company_lints` is a deprecated legacy controlled package.

The fork positions are materially different. `tiled_dart` is 15 commits ahead of and 19 commits behind active upstream `flame-engine/tiled.dart`; the original multiline-text fix has already been merged upstream, while upstream 0.12.x is itself Dart-only by pubspec. The controlled fleet also has `dart_tiledmap`, a separate pure-Dart Tiled parser. `stacked_card_carousel` upstream is popular but stale; the operator's upstream PR #5 has been open since 2024-02-13, while the local fork is strictly ahead with modernization, lifecycle fixes, tests, and a web example. `publish_tools` upstream is active; the local fork is diverged 11 commits ahead and 17 behind, mixing narrow behavioral fixes with fleet-specific modernization.

Internal and demo surfaces are also uneven. `ai_gen` still describes fake-backed experimental generation with language that can be read as a general-use package. `base_server`, `flutter_grpc_demo`, `dart_flutter_fresher`, and the root of `tiled_dart` lack root license files even though they are original or derivative source distributions. At the same time, the operator's standing verification direction is local-first and explicitly avoids adding new hosted CI load without a separate decision.

The operator directed on 2026-12-18 that all five fleet investment directions from `docs/explorations/fleet-product-investment-options.md` be executed autonomously. That command resolves the need to choose a portfolio direction, but it does not authorize irreversible external actions such as renaming a package, forcing upstream maintainers to respond, unlisting a published package, or opening/updating external pull requests. The implementable part therefore needs a conservative boundary decision plus explicit external residuals.

## Decision

The fleet keeps upstream-controlled forks in narrow contribution lanes, keeps internal/helper/experimental products out of controlled publication by default, treats `dart_tiledmap` as the controlled Tiled parser, and improves license/truthfulness surfaces without adding hosted CI load.

- `tiled_dart` remains an experimental upstream fork and contribution workspace. It is not a controlled parser product, and new fleet investment in Tiled parsing belongs in `dart_tiledmap` or in narrow upstream contributions after re-evaluation against current upstream.
- `dart_tiledmap` remains the fleet's controlled pure-Dart Tiled parser. Its existence is not treated as a reason to delete or rewrite the historical `tiled_dart` fork.
- `stacked_card_carousel` remains a non-published upstream fork for now. A friendly hard fork under an owned name is a possible future decision, but it is not executed by this ADR because package naming and publication are externally visible irreversible operations.
- `publish_tools` remains an upstream contribution fork. Fleet-specific modernization is not upstreamed wholesale; only narrow behavioral fixes with clear upstream benefit are candidates for extraction.
- `ai_gen`, `base_server`, `dart_helpers`, and `flutter_helpers` remain internal packages. `flutter_grpc_demo` remains a non-published demo, and `dart_flutter_fresher` remains infrastructure. None is promoted to controlled publication without a separate product-specific candidate decision.
- `dart_company_lints` remains a deprecated legacy controlled package for existing consumers. This ADR neither unlists it nor invests in new feature development.
- Missing root licenses and misleading product-boundary documentation are corrected locally. Verification remains local-first; this ADR does not add GitHub Actions jobs to internal, demo, or fork products.

## Justification

The central trade-off is strategic clarity without irreversible external commitments. Deleting or renaming repositories, publishing replacement packages, unlisting `dart_company_lints`, or updating upstream pull requests would create public consequences that are not necessary to make the local portfolio coherent. The conservative boundary instead makes the current ownership and intent explicit, corrects local professional surfaces, and leaves external negotiation points visible.

Retiring `tiled_dart` outright was rejected because it is still the historical contribution workspace and may contain test evidence useful when comparing against upstream. Treating it as the fleet's controlled Tiled parser was also rejected because upstream is active, upstream is now Dart-only, and the fleet already has `dart_tiledmap` as a controlled pure-Dart product. The correct boundary is therefore non-controlled fork versus controlled parser, not deletion.

Hard-forking `stacked_card_carousel` was rejected for this implementation round. The evidence in favor is real — upstream is stale, the operator's PR is old, and the local fork has substantive fixes — but a hard fork requires a new package identity, migration story, and publication decision. Those are external product choices, not mechanical implementation details. Continuing silent divergence was also rejected; the fork must document that it is not a controlled Warpgogol publication and that upstream PR/update decisions remain external residuals.

Pushing the whole `publish_tools` fork upstream was rejected because the divergence mixes generally useful fixes with fleet-specific modernization, generated documentation, and control-plane metadata. Reverting the fork was also rejected because some local fixes are real and tested. The useful boundary is narrow patch extraction, beginning with the tested Homebrew repository-deletion failure propagation.

Productizing `ai_gen`, `base_server`, or the helper umbrellas now was rejected because their APIs and demand evidence do not yet meet controlled-publication standards. Retiring them was also rejected because they have internal consumers or infrastructure value. Formalizing their current internal/demo role is the truthful low-cost boundary.

Keeping `dart_company_lints` published but deprecated is the least disruptive coherent state. Its README already warns new users away; unlisting or discontinuation would affect existing consumers and should be a separate end-of-life decision with a migration endpoint.

## Consequences

- Positive: every non-controlled or fork product gains an explicit role instead of drifting between internal experiment, upstream contribution, and accidental release candidate; controlled-package policy remains focused on products the fleet actually owns and publishes.
- Positive: `dart_tiledmap` no longer competes conceptually with the historical `tiled_dart` fork; upstream extraction work becomes narrow and auditable; missing licenses and misleading status language can be corrected without external side effects.
- Positive: local-first verification policy remains intact. The decision does not create hidden hosted CI cost merely to make internal or fork products look more active.
- Negative: several strategic questions remain open rather than being forcibly settled, especially whether `stacked_card_carousel` should eventually become an owned hard fork and whether `dart_company_lints` should eventually be unlisted.
- Negative: upstream divergence continues to carry maintenance cost. `tiled_dart` and `publish_tools` in particular require re-comparison before any future contribution because both upstreams are active.
- Technical debt: external residuals are not completed by this ADR: updating the `stacked_card_carousel` upstream PR or deciding a hard fork, extracting narrow `publish_tools` patches into real upstream PRs, comparing any remaining `tiled_dart` parser evidence with current upstream, and making a separate end-of-life decision for `dart_company_lints`.

## Evolution

Revisit this decision when upstream `stacked_card_carousel` responds to or closes PR #5, when a consumer explicitly needs a maintained carousel package under fleet ownership, when `publish_tools` upstream reviews a narrow extracted patch, when upstream `tiled` changes license/platform scope in a way that affects `dart_tiledmap`, when an internal product gains a concrete external consumer and can be evaluated as a `candidate`, or when the operator chooses a formal end-of-life action for `dart_company_lints`.

Implementation evidence should include the portfolio residuals document, license additions, product-boundary documentation updates, and validation that the catalog classifications were not accidentally promoted.

## Acceptance criteria

- [x] AC-1: WHEN the portfolio boundary implementation is complete, THE `system/products-catalog.yaml` classifications for `tiled_dart`, `publish_tools`, `stacked_card_carousel`, `ai_gen`, `base_server`, `dart_helpers`, `flutter_helpers`, `flutter_grpc_demo`, `dart_flutter_fresher`, and `dart_company_lints` SHALL remain consistent with the non-promotion boundaries in this ADR (evidence: vitest 2026-12-18 — 4 portfolio-boundary tests passed; files: system/products-catalog.yaml, test/portfolio-boundaries.test.mjs)
- [x] AC-2: WHEN the root professional-surface audit runs, THE `base_server`, `flutter_grpc_demo`, `dart_flutter_fresher`, and `tiled_dart` repositories SHALL each contain a root license file appropriate to their original or upstream-derived status (evidence: vitest root-license invariant passed for every active roster product; files: products/base_server/LICENSE, products/flutter_grpc_demo/LICENSE, products/dart_flutter_fresher/LICENSE, products/tiled_dart/LICENSE, test/portfolio-boundaries.test.mjs)
- [x] AC-3: WHEN external residual work is inspected, THE control plane SHALL contain a durable portfolio-residuals document naming the upstream decision points for `tiled_dart`, `publish_tools`, `stacked_card_carousel`, and `dart_company_lints` (evidence: file: docs/portfolio/upstream-residuals.md; vitest artifact assertion passed)
- [x] AC-4: WHEN `publish_tools` upstream extraction is inspected, THE control plane SHALL contain a narrow patch or equivalent extraction artifact for the tested Homebrew repository-deletion failure propagation, prepared against current upstream without opening an external pull request (evidence: file: docs/portfolio/publish_tools-homebrew-delete-failure.patch; pristine upstream clone verification 2026-12-18 — git apply --check passed, dart pub get passed, dart test passed 2 tests)
- [x] AC-5: WHEN product-boundary documentation is read, THE `ai_gen`, `stacked_card_carousel`, `tiled_dart`, and `publish_tools` repositories SHALL state their current internal, demo, fork, or upstream-contribution status without implying controlled fleet publication (evidence: vitest README assertions passed; files: products/ai_gen/README.md, products/stacked_card_carousel/README.md, products/tiled_dart/README.md, products/publish_tools/README.md)
