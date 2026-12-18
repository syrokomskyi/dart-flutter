---
id: ADR-0011
title: "Keep fleet suites as non-published executable composition evidence"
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
  - ADR-0009
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0011: Keep fleet suites as non-published executable composition evidence

## Context

The 2026-12-18 fleet investment exploration identified cross-product suite composition as a high-leverage direction: many controlled packages are deliberately narrow, so user value often appears only when several products compose into a task. Candidate workflows included color/image transformation, file/data movement, game tooling, plus naming/domain decisions.

That direction carries an architectural risk. A suite program can accidentally become a hidden product boundary, introduce dependency coupling between otherwise independent packages, or turn fragile live-service examples into the fleet's integration evidence. The implementation therefore needed an explicit boundary before the suite harness became a de facto package.

## Decision

`suites/` is a non-published control-plane executable composition harness, not a consumer package or product umbrella. It validates the current fleet checkout through public product APIs while product packages remain independently publishable.

- The harness uses path dependencies because its subject is this checkout, not previously published package versions.
- Workflow outputs are disposable evidence under `suites/_output/`; durable assertions are expressed through deterministic final JSON reports.
- Cross-product composition lives in examples/tests here rather than in new dependencies among published product packages.
- Live network behavior is not required for suite evidence; external seams may be replaced by deterministic implementations of the same public contract.

## Justification

The alternatives were independent cookbook documents, a published meta-package, product-to-product convenience dependencies, or no executable composition layer. Documentation-only examples drift quickly. A meta-package would imply a consumer contract and release lifecycle that the operator did not request. Product-to-product convenience dependencies would couple independent release units for example-level convenience. No executable layer would leave integration defects invisible until consumers compose the packages themselves.

The chosen boundary gives the fleet executable cookbook evidence without changing publication topology. Path dependencies are correct precisely because the harness is local verification: it catches breaking changes in the working tree before publication. The deterministic JSON-report convention keeps workflow output reviewable while avoiding brittle assertions on incidental formatting.

## Consequences

- Positive: real public APIs are exercised together; examples remain executable; integration breakage is detected locally; products keep independent release contracts.
- Positive: offline-friendly deterministic workflows can run in the local harness without making network availability a fleet health signal.
- Negative: path-dependent suites cannot prove exact behavior of previously published pub.dev versions; release compatibility still requires product-level semver discipline plus release provenance.
- Negative: every suite is a maintenance surface that must be pruned or updated as product APIs evolve.
- Technical debt: the four workflows cover only initial composition seams. They are not exhaustive compatibility matrices, visual regression suites, or consumer demand validation.

## Evolution

Revisit this decision if a suite demonstrates stable consumer demand for a reusable adapter package, if suite execution becomes too expensive for normal local verification, if live network integration evidence becomes a distinct requirement, or if a published meta-package is explicitly desired. Promotion of any suite artifact into a product must be a separate lifecycle decision rather than accidental publication.

Post-hoc implementation evidence: root commit `4ad0fe5` (`feat: add executable cross product workflow suites`), the `suites/` harness, plus root harness coverage in `test/fleet-suites.test.mjs`.

## Acceptance criteria

- [x] AC-1: THE suite harness SHALL declare `publish_to: none` (evidence: file: suites/pubspec.yaml)
- [x] AC-2: THE suite harness SHALL contain executable color-image, file-data, game-tooling, plus naming-domain workflow entrypoints (evidence: files: suites/bin/color_image_workflow.dart, suites/bin/file_data_workflow.dart, suites/bin/game_tooling_workflow.dart, suites/bin/naming_domain_workflow.dart; test: test/fleet-suites.test.mjs)
- [x] AC-3: EVERY suite workflow SHALL emit a final JSON report asserted by executable tests (evidence: file: suites/test/suite_workflows_test.dart; `dart test` in suites passed 4 tests on 2026-12-18)
- [x] AC-4: THE naming-domain workflow SHALL use a deterministic implementation of the public `BaseDomainChecker` seam instead of requiring live RDAP or DNS traffic (evidence: file: suites/bin/naming_domain_workflow.dart)
- [x] AC-5: NO controlled product pubspec SHALL depend on the non-published `dart_flutter_fleet_suites` harness (evidence: repository scan of products/*/pubspec.yaml found no dart_flutter_fleet_suites dependency on 2026-12-18)
- [x] AC-6: THE root offline harness SHALL include the executable suite test when a complete fleet checkout plus Dart SDK are available (evidence: file: test/fleet-suites.test.mjs)
