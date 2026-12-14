---
id: ADR-0003
title: "Adopt the Warpgogol Open Engineering documentation standard for the Dart and Flutter fleet"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: workspace
decider: architecture
createdAt: 2026-12-13
updatedAt: 2026-12-14
implementedAt: 2026-12-14
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0001
  - ADR-0002
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:signmotion
---

# ADR-0003: Adopt the Warpgogol Open Engineering documentation standard for the Dart and Flutter fleet

## Context

The Dart/Flutter product fleet is now presented under the verified pub.dev publisher `warpgogol.com`, while most package documentation still reflects the pre-transfer personal-open-source style: decorative covers, broad badge rows, community calls to action, incomplete compatibility claims, and manually maintained marketing language. `flutter_image_converter` is the first reference product because it is already transferred to the verified publisher, has a small but non-trivial API surface, and exposes the documentation problems clearly: its README matrix omits parts of the real API, its `pubspec.yaml` description promises a removed Base64 capability, and its CI badge currently has no backing workflow runs.

The fleet already uses Fresher as a documentation maintenance mechanism, with product-facing templates in `products/dart_flutter_fresher`. A hand-edited exemplary README would therefore be fragile: the next template application could overwrite it. The standard must be template-first, but the first iteration must not expand Fresher core. Rendering constraints also matter: pub.dev does not reliably render SVG or `<picture>` elements, GitHub and pub.dev require absolute URLs for repository-hosted images in published package documentation, and neither platform should be treated as the only consumer.

The verification model was deliberately simplified during design review. This decision does not introduce an automatic verification record, does not extend Fresher with dynamic verification variables, and does not place publication dates inside README files. Trust is created by live badges, honest claims, working CI, and a small verification section that describes what CI actually checks.

## Decision

Adopt the Warpgogol Open Engineering documentation standard as the workspace-level documentation convention for Dart/Flutter packages, with `flutter_image_converter` as the reference implementation and `docs/specs/warpgogol-readme-standard/` as the normative specification.

- The standard covers the human-facing documentation surface: `README.md`, `CONTRIBUTING.md`, `SECURITY.md`, `STYLEGUIDE.md`, `CODE_OF_CONDUCT.md`, and `example/README.md`.
- The first implementation workstream is limited to the reference README, conversion-map assets, a complete conversion matrix, a package-shipped AI skill validated by `skills_lint`, corrected package metadata, and CI on Flutter stable across Ubuntu, macOS, and Windows.
- The first implementation explicitly excludes pub.dev publication, mass fleet rollout, GitHub repository migration, Fresher core changes, automatic verification records, package renames, and import-path changes.

## Amendment 2026-12-14 — v0.3 README pilot

The operator accepted the external documentation-review pilot for `flutter_image_converter` and directed that the specification and this ADR be updated. `docs/specs/warpgogol-readme-standard/` version 0.3.0 is therefore the current normative projection of this decision. The v0.2 prompt and first-screen details in the original implementation are superseded as follows:

- The first screen includes a product-specific API fingerprint: several lines of real public API that demonstrate the essence of the package without becoming a decorative cover.
- Inside `Quick start`, `For coding agents` precedes deterministic setup. Agent prompts are fenced `text` blocks, may be multi-line, and must carry acceptance criteria covering API inspection, behavior preservation, failure and resource-ownership handling, tests, static analysis, and reporting.
- The deterministic quick start must be reproducible without undeclared project state; the reference implementation uses an embedded one-pixel PNG smoke input before the practical asset example.
- Conversion documentation is layered: the README carries a compact direction-level matrix, while `docs/conversions.md` carries the full member-level reference. Generated API documentation remains the exact signature authority.
- The limitations section is broadened to `Contracts and limitations` so byte contracts, static extension dispatch, performance boundaries, error behavior, timeout/cancellation boundaries, and `ui.Image` ownership can be documented directly.
- The Warpgogol Engineering Mark — a small square in marker orange `#f36000` — may immediately precede the opening and closing brand lines. The textual signature `[warpgogol®](https://warpgogol.com) · open engineering` remains fixed verbatim.
- Fresher provenance remains visible but is reduced to restrained colophon text rather than a large badge.
- Fresher core remains unchanged. The v0.3 layout is projected through composable template fragments; generic defaults preserve the previous layout for products that have not explicitly adopted v0.3.

The pilot implementation remains limited to `flutter_image_converter`. Fleet rollout, pub.dev republication, GitHub organization migration, image lifecycle code fixes, reproduction tests for externally reported lifecycle defects, minimum Dart/Flutter version verification, and broader publication-metadata synchronization remain separate workstreams.

## Amendment 2026-12-14 — v0.3.1 signature separator

The operator directed that the middle dot in the opening and closing brand lines be replaced with the Warpgogol Engineering Mark and that the mark be slightly smaller. The specification is therefore amended to version 0.3.1: the reference signature composition is `[warpgogol®](https://warpgogol.com) <inline orange mark> open engineering`, and the reference mark is a 10×10 px PNG in marker orange `#f36000`.

This supersedes the v0.3.0 treatment of the mark as an optional prefix that preserved the textual middle-dot signature. The linked text, link target, capitalization, registered sign, and lowercase `open engineering` suffix remain fixed.

## Amendment 2026-12-14 — v0.3.3 Fresher fleet rollout

The operator directed rollout of the accepted README standard beyond the `flutter_image_converter` reference product. The specification is therefore amended to version 0.3.3. The mechanical rollout scope is the inventory of Dart and Flutter products that had product-specific Fresher overlays in `dart_flutter_fresher` at rollout time; products outside that inventory still require overlays or equivalent generated inputs before adoption.

This amendment supersedes the earlier pilot-scope exclusion of mass rollout only for that Fresher-maintained inventory. Fresher core remains unchanged, generated README maintenance remains template-first, and the fixed verbatim reference identity strings are not altered by the rollout.

## Justification

The README is treated as an engineering interface for developer-consumers rather than as a personal project page. This favors exact capability statements, reproducible quick starts, complete compatibility information, and evidence-backed verification claims over decorative branding. The standard still preserves a restrained Warpgogol identity through the top imprint, the fixed closing signature, and a useful conversion map, but these elements must not compete with practical documentation.

A template-first implementation through `dart_flutter_fresher` is necessary because manual edits in generated products do not survive template reapplication. Fresher remains the distribution mechanism, while the current Fresher core is deliberately left unchanged. This avoids coupling the first documentation iteration to a redesign of the generator.

Several alternatives were rejected: a one-off hand-edited README would not be repeatable; the full Open Engineering infrastructure would be too broad for the first workstream; automatic verification records inside immutable package README files create a publication-order paradox; SVG-only diagrams are unreliable on pub.dev; Mermaid is not portable across both GitHub and pub.dev; and removing the Fresher provenance marker would hide the generated nature of the documentation.

This is recorded as an ADR rather than an RFC because it is a workspace-local documentation convention for this product fleet. It does not add a Forge command, change a DNA invariant, alter the Forge runtime, or establish a cross-business contract.

## Consequences

- Positive: the fleet gains one documented, repeatable documentation shape; generated package documentation can be audited against a normative spec; the reference package stops making claims contradicted by its code; consumers receive both deterministic setup instructions and copyable AI-agent prompts.
- Positive: badges are reduced to live evidence-bearing signals, with compatibility metadata separated from vanity metrics.
- Negative: implementation touches three coordinated layers — `dart_flutter_fresher` templates, the `flutter_image_converter` product, and workspace governance documentation — so the first workstream is larger than a single README rewrite.
- Negative: generated documentation becomes more dependent on template quality; errors in templates can propagate across products when rollout eventually happens.
- Technical debt: GitHub organization migration, pub.dev republication, mass rollout, coverage enforcement, and any future verification-evidence registry are postponed as separate decisions.

## Evolution

Revisit this decision when any of the following occur: the fleet needs documentation for non-Dart products; Fresher core is redesigned to support generated dynamic variables; Warpgogol adopts a proof or evidence registry that can carry post-publication verification; the GitHub organization migration changes canonical repository URLs; or the README standard is extended from package documentation to larger systems where the fixed signature phrase `Small tools` becomes misleading.

Implementation evidence should reference the first generated `flutter_image_converter` documentation set, the updated `dart_flutter_fresher` templates, the package skill validation, and the matrix CI run once the ADR is implemented.

## Acceptance criteria

- [x] AC-1: THE `docs/specs/warpgogol-readme-standard/README.md` artifact SHALL define the mandatory README section order for Dart/Flutter packages. (evidence: `docs/specs/warpgogol-readme-standard/README.md` §5; REVIEW-CODE-2026-12-14-02 confirms the mandatory section order)
- [x] AC-2: THE `products/dart_flutter_fresher` templates SHALL generate the reference README structure without decorative hero imagery. (evidence: template commits `41c7bca` and `a5f3a83`; REVIEW-CODE-2026-12-14-02 confirms the no-changes Fresher projection)
- [x] AC-3: THE `products/flutter_image_converter/README.md` artifact SHALL be generated from the Fresher templates. (evidence: product commit `959770d`; REVIEW-CODE-2026-12-14-02 confirms the generated README matches the template projection)
- [x] AC-4: THE `products/flutter_image_converter/skills/` artifact SHALL contain a package-prefixed skill validated by `skills_lint`. (evidence: `products/flutter_image_converter/skills/flutter-image-converter-image-conversion/SKILL.md`; REVIEW-CODE-2026-12-14-02 mechanical floor records `Skill is valid`)
- [x] AC-5: THE `products/flutter_image_converter/.github/workflows/` artifact SHALL run package verification on Flutter stable across Ubuntu, macOS, Windows. (evidence: `products/flutter_image_converter/.github/workflows/flutter-ci.yml` defines stable Flutter verification jobs for Ubuntu, macOS, and Windows; REVIEW-CODE-2026-12-14-02 confirms the verification text matches the workflow)
