---
id: ADR-0009
title: "Define fleet verification and release operations"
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
  - ADR-0007
  - ADR-0008
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0009: Define fleet verification and release operations

## Context

The fleet already has a deliberately local verification harness: `scripts/fleet-verify.mjs` provides an offline static lane, an explicit online presentation lane, and disposable-copy deep lanes for baseline, lower-deps, coverage, and WebAssembly checks. ADR-0008 keeps that verification local-first and refuses to add hosted CI load merely to make internal, demo, or fork products look active. The controlled fleet nevertheless lacks a coherent release-operations policy in three places.

First, the release-provenance ledger was designed around the assumption that every controlled product's current pubspec version is already published. The autonomous fleet investment round intentionally produced consumer-visible forward versions that are not yet uploaded to pub.dev. Treating those versions as ledger corruption would make normal release development impossible; treating them as unambiguously releasable without publication evidence would weaken the provenance contract.

Second, the verification lanes need measured expansion rather than aspirational policy. Coverage floors existed only for the three Uni Color packages. The Wasm lane used an import-only probe, but Dart tree shaking can erase unused imports — even imports that eventually reach `dart:io` — so a tiny successful module does not prove that a package's public API is Wasm-compatible. Local measurements on 2026-12-18 showed that meaningful public-API probes compile for thirteen controlled pure-Dart products, while `datapipe` and `replace_palette` still expose unconditional `dart:io` file APIs through their public entrypoints. Pub.dev's missing `is:wasm-ready` tags for `uni_color_palette` and `uni_color_name` are explained by the latest published `uni_color_model` 1.2.0 dependency chain through `wfile`; the local unpublished `uni_color_model` 1.3.0 has removed that chain. The missing tag for `replace_palette` is a real package constraint, not merely stale registry analysis.

Third, release navigation and dependency maintenance are partially manual. The ledger is stronger provenance than a git tag because it binds the immutable pub.dev archive to the exact matching commit, but consumers and release tooling conventionally navigate repositories through tags. Dependency updates were previously episodic, and library lockfiles can make `dart pub outdated` report resolution noise rather than constraint drift.

The operator directed on 2026-12-18 that all five fleet investment directions from `docs/explorations/fleet-product-investment-options.md` be executed autonomously. That command authorizes local implementation and the final GitHub push, but it does not authorize irreversible pub.dev publication of the new forward versions. The release-operations decision therefore has to distinguish published immutable evidence from unpublished forward development honestly.

## Decision

The fleet uses the pub.dev archive ledger as canonical release provenance, treats strictly ahead changelogged pubspec versions as explicit unpublished forward development, annotates every proven release commit with a `v<version>` git tag, keeps GitHub Releases out of mechanical automation, expands coverage and Wasm lanes only on measured evidence, and runs dependency sweeps as local operator-reviewable reports.

- A controlled product whose pubspec version has no ledger entry is valid offline only when that version is strictly ahead of the product's latest proven published version and `CHANGELOG.md` contains the forward version section. Otherwise the ledger validation fails.
- Refreshing `system/products-releases.generated.yaml` follows the latest stable pub.dev version. Immutable publication evidence is required before a forward version can become the proven release baseline; this ADR does not publish the current forward versions.
- Every ledger-proven release receives an annotated `v<version>` tag pointing to its exact proven commit, including the initial evidence-based backfill. Tags are navigation aids, not replacement provenance. GitHub Releases are not mechanically created because pub.dev is the distribution artifact and hand-written release notes are a separate product decision.
- Coverage regression floors are added only after measurement. The 2026-12-18 floors are `dart_tiledmap` 80, `flutter_image_converter` 60, `id_gen` 65, `pure_dart_ui` 65, `replace_palette` 90, and `thematic_images` 75, alongside the previously measured Uni Color floors.
- Wasm smoke policy is probe-based. Each entry in `system/wasm-probes/` must exercise a real public API path and produce a substantial artifact; import-only probes are invalid. The initial measured policy covers `astronomical_measurements`, `dart_tiledmap`, `domain_aim`, `domain_available`, `domain_price`, `id_gen`, `json_dart`, `pure_dart_ui`, `thematic_images`, `thematic_names`, `uni_color_model`, `uni_color_name`, and `uni_color_palette`.
- `datapipe` and `replace_palette` remain outside the Wasm policy while their public entrypoints unconditionally expose file APIs through `dart:io`. VM/file tools, Flutter-bound packages, and `dart_company_lints` likewise remain outside the pure-Dart Wasm policy. The missing pub.dev Wasm tags for the Uni Color downstream packages are treated as stale published-analysis evidence until the already-prepared `uni_color_model` line is published; they are not treated as proof of a current local constraint.
- `lower-deps` remains an explicit diagnostic deep lane, not a fleet-wide minimum-SDK proof and not a coverage-style ratchet.
- Dependency sweeps copy controlled products to disposable directories, remove lockfiles only there, inspect direct hosted dependency constraints for newer stable versions, apply the seven-day dependency-adoption floor, and rewrite `system/dependency-sweep.generated.yaml` for operator review. They do not mutate product pubspecs automatically and do not use hosted CI.
- The upstream documentation-machinery requests OB-0010 and OB-0011 remain the correct home for generic projection freshness and agent-actionable documentation verification. This fleet does not fork that machinery locally; existing static, README, license, and Fresher generation-drift tests remain the interim high-signal checks.
- Non-controlled legal/lifecycle/CI ratchets remain bounded by ADR-0008: local professional-surface corrections are allowed, but no hosted CI expansion is added to internal, demo, or fork products by this ADR.

## Justification

The central principle is to make release state truthful without forcing publication. A package repository commonly moves ahead of the latest immutable release while a feature is being prepared. The old ledger contract could not represent that state, so it produced a false choice between publishing immediately and accepting a red control plane. The forward-development rule preserves the immutable-evidence boundary while allowing development to proceed. Requiring a changelog section keeps the state intentional and consumer-facing rather than accidental.

The tag decision balances provenance against navigation. The ledger is objectively stronger evidence: it compares archive contents and hashes with the release commit. Tags can be moved or deleted and therefore must not replace that ledger. At the same time, uniform annotated tags are inexpensive, useful to humans and tools, and safe to backfill precisely because the ledger already supplies verified commits. GitHub Releases are different: they are presentation documents, not mere pointers. Mechanically creating twenty-three empty or formulaic releases would add noise without improving Dart consumers' primary pub.dev workflow.

The coverage expansion uses measured regression floors rather than aspirational targets. This avoids both theater and silent erosion. Products with no measured floor remain outside the policy rather than receiving arbitrary percentages.

The Wasm probe redesign is necessary because the previous import-only smoke test was vacuous under tree shaking. A probe that constructs and uses package values forces the compiler to retain real API paths; the artifact-size floor is a mechanical tripwire against accidentally reverting to an empty probe. The expansion is still deliberately limited to controlled packages whose core library contract is platform-neutral. `datapipe` and `replace_palette` are not failures to hide — they are real file/API boundary cases that need product design work, such as a split entrypoint, before any Wasm claim. The Uni Color pub.dev tags show a different failure mode: registry analysis reflects the latest published dependency line, not unpublished local repairs, so downstream patch releases would be the remedy only after the upstream `uni_color_model` release is explicitly published.

The dependency sweep is intentionally report-only. Automatically rewriting constraints would mix analysis with adoption decisions and could pull releases younger than the dependency-adoption floor. Removing lockfiles in disposable copies is necessary because library lockfiles pin resolution state; the fleet wants to know whether constraints exclude newer stable versions, not whether an old lockfile can be advanced. Keeping this lane local preserves the operator's no-new-hosted-CI constraint.

Duplicating OB-0010/OB-0011 locally was rejected. The specification explicitly frames composition, projection freshness, and agent-actionable verification as ecosystem-neutral Forge machinery. A one-off Dart/Flutter clone would create a second authority and increase drift. The existing high-signal checks already enforce the fleet's immediate documentation invariants while the upstream contract remains open.

## Consequences

- Positive: unpublished feature work no longer makes the offline release-provenance lane red, while unpublished bits still cannot masquerade as proven immutable releases.
- Positive: every proven release becomes easier to navigate through uniform annotated tags without weakening the archive-backed provenance model.
- Positive: coverage and Wasm policy expansion is evidence-based. The Wasm lane now tests real public API paths and gives a durable explanation for excluded products.
- Positive: dependency drift detection becomes repeatable, local, and independent of committed lockfile accidents; young upstream releases remain visible but explicitly held by the adoption floor.
- Positive: the boundary between local fleet checks and upstream documentation machinery is explicit, reducing duplicated authority.
- Negative: annotated tags add another release artifact that must be pushed and kept consistent, even though the ledger remains authoritative.
- Negative: coverage deep lanes become more expensive as more products enter the ratchet. They remain local-only and therefore depend on operator/agent discipline rather than hosted enforcement.
- Negative: the Wasm probes are curated package-specific code and must be updated when public API shape changes.
- Technical debt: the six current forward versions remain unpublished. Their pub.dev presentation, downstream lockfile cascade, and any stale registry analysis cannot be corrected until an explicit publication decision is made.
- Technical debt: `datapipe` and `replace_palette` need API-boundary refactoring if Wasm support becomes a product requirement. `uni_color_palette` and `uni_color_name` may need downstream patch releases after the `uni_color_model` publication to make registry analysis converge.
- Technical debt: OB-0010 and OB-0011 remain open upstream requests; full documentation projection verification is not yet implemented.

## Evolution

Revisit this decision when any current forward version is published, when a controlled product adds or removes a platform-neutral core entrypoint, when `dart compile wasm` or pub.dev analysis changes the meaning of Wasm readiness, when the dependency-adoption floor changes, when a product maintainer chooses to write curated GitHub Release notes, or when Forge serves OB-0010/OB-0011 with upstream documentation verification machinery.

Implementation evidence is post-hoc because the operator ordered autonomous completion before this narrow policy was recorded. Relevant implementation commits include the release-provenance forward-development change, the dependency sweep, the measured coverage/Wasm lane expansion, and the annotated-tag synchronization change in the control plane.

## Acceptance criteria

- [x] AC-1: WHEN the offline static fleet audit runs, THE controlled-package Wasm policy SHALL validate exactly the curated controlled non-Flutter probes present in `system/wasm-probes/` (evidence: `node scripts/fleet-verify.mjs static` passed 23 controlled packages with 0 findings on 2026-12-18; files: system/wasm-probes/, scripts/fleet-verify.mjs, test/fleet-verify.test.mjs)
- [x] AC-2: WHEN a curated Wasm probe is inspected, THE probe SHALL import the target package public entrypoint (evidence: vitest probe-policy tests passed on 2026-12-18; files: system/wasm-probes/, test/fleet-verify.test.mjs)
- [x] AC-3: WHEN a Wasm probe is validated, THE verifier SHALL reject vacuous import-only probes (evidence: vitest import-only probe rejection test passed on 2026-12-18; files: scripts/fleet-verify.mjs, test/fleet-verify.test.mjs)
- [x] AC-4: WHEN the deep Wasm lane runs for the thirteen products named in this ADR, THE lane SHALL compile every curated public-API probe successfully in disposable product copies (evidence: `node scripts/fleet-verify.mjs deep --products astronomical_measurements,dart_tiledmap,domain_aim,domain_available,domain_price,id_gen,json_dart,pure_dart_ui,thematic_images,thematic_names,uni_color_model,uni_color_name,uni_color_palette --lanes wasm` passed all 13 products on 2026-12-18)
- [x] AC-5: WHEN the deep coverage lane runs for the floored products, THE lane SHALL meet the measured regression floors recorded in `scripts/fleet-verify.mjs` (evidence: deep coverage lane passed all nine floored products on 2026-12-18 — dart_tiledmap 88.18%, flutter_image_converter 70.10%, id_gen 73.97%, pure_dart_ui 72.32%, replace_palette 97.83%, thematic_images 87.23%, uni_color_model 71.46%, uni_color_name 66.67%, uni_color_palette 100.00%; file: scripts/fleet-verify.mjs)
- [x] AC-6: WHEN offline release-provenance validation runs, THE six current unpublished forward versions SHALL be reported explicitly as forward development rather than missing publication evidence (evidence: `node scripts/sync-products-releases.mjs --check` passed with 23 published releases proven plus dart_tiledmap@1.2.0, flutter_image_converter@1.1.0, id_gen@1.1.3, pure_dart_ui@1.1.0, thematic_images@1.2.0, uni_color_model@1.3.0 as forward development)
- [x] AC-7: WHEN a fixture forward version lacks a changelog section, THE offline release-provenance validation SHALL fail (evidence: fixture tests passed in test/products-releases.test.mjs on 2026-12-18)
- [x] AC-8: WHEN the dependency sweep report is validated offline, THE report SHALL cover every controlled product with zero product sweep errors (evidence: `node scripts/propose-dependency-sweep.mjs --check` passed 23 controlled products; report summary has 0 error products in system/dependency-sweep.generated.yaml)
- [x] AC-9: WHEN dependency sweep unit tests run, THE tests SHALL demonstrate constraint-based candidate extraction plus seven-day adoption-floor classification (evidence: unit tests passed in test/dependency-sweep.test.mjs on 2026-12-18)
- [x] AC-10: WHEN release-tag validation runs, EVERY ledger-proven controlled release SHALL have an annotated `v<version>` tag peeled to the exact proven commit (evidence: `node scripts/sync-release-tags.mjs --create` created 23 missing annotated tags; `node scripts/sync-release-tags.mjs` validated 23/23 on 2026-12-18; tests passed in test/release-tags.test.mjs)
- [x] AC-11: WHEN release operations are inspected, THE control plane SHALL contain no mechanical GitHub Release creation automation (evidence: policy documented in README.md; scripts/sync-release-tags.mjs creates local annotated git tags only)
- [x] AC-12: WHEN Uni Color Wasm readiness is inspected, THE control plane SHALL record that missing `uni_color_palette`/`uni_color_name` registry tags are stale published-analysis artifacts of the uni_color_model 1.2.0 dependency chain (evidence: pub.dev metrics inspected on 2026-12-18 showed the published uni_color_model 1.2.0 analysis chain through wfile/dart:io; local 1.3.0 probes compile; boundary documented in README.md)
- [x] AC-13: WHEN `replace_palette` Wasm readiness is inspected, THE control plane SHALL record its exclusion as a real unconditional-`dart:io` public-entrypoint boundary (evidence: boundary documented in README.md; no replace_palette probe exists in system/wasm-probes/; file: products/replace_palette/lib/replace_palette.dart)
