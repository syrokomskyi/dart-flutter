---
id: ADR-0004
title: "Mirror Flutter dart:ui bug-for-bug in pure_dart_ui"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: package
decider: architecture
createdAt: 2026-12-14
updatedAt: 2026-12-18
implementedAt: 2026-12-18
closedAt:
supersedes: []
supersededBy:
related: []
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0004: Mirror Flutter dart:ui bug-for-bug in pure_dart_ui

## Context

`products/pure_dart_ui` exists to make a narrow foundation slice of Flutter's `dart:ui` available to pure Dart packages. The original exported slice covered `Color`, `ColorSpace`, `OffsetBase`, `Offset`, `Size`, `Rect`, `lerpDouble`, and `clampDouble`. The package's value proposition is not an independently designed geometry or color library; it is behavioral compatibility with Flutter without a Flutter engine dependency.

During the Flutter 3.50.3 synchronization, the operator explicitly chose the fidelity level "exact mirror of Flutter". The implementation consequently adopted the modern floating-point color model, color-space conversion behavior, mixed-color-space interpolation, deprecations, and geometry documentation shape from upstream. Runtime parity verification against the real `dart:ui` also exposed an upstream quirk: `_ClampTransform` in Flutter 3.50.3 does not invoke its `child` transform. Correcting that locally would make `pure_dart_ui` more mathematically intuitive but would no longer be behaviorally identical to Flutter.

The original draft deliberately froze the mirror to the pre-existing exported slice. On 2026-12-18 the operator then ordered implementation of all directions in `docs/explorations/fleet-product-investment-options.md`, whose flagship workstream named the long-open `pure_dart_ui` issue #2 request for `Locale` support. `Locale` is a small immutable `dart:ui` value type rather than a painting, text, windowing, or formatting subsystem. It was implemented as pure-Dart `Locale` mirror work in `products/pure_dart_ui` commit `0a3b963` and released locally in commit `2cffa3c` as version 1.1.0. Because this ADR is still non-terminal, the scope reconciliation is recorded here directly instead of pretending that the original frozen slice already contained `Locale`.

## Decision

`pure_dart_ui` mirrors the accepted exported `dart:ui` foundation slice bug-for-bug for the targeted Flutter version; local behavioral improvements are not introduced while upstream Flutter keeps the behavior being mirrored.

- The mirror scope covers the original color, geometry, interpolation, and clamping slice plus the explicitly accepted immutable `Locale` value type.
- The scope does not expand into painting, text layout, images, windowing, platform dispatchers, `Radius`, `RRect`, `RSuperellipse`, or broader internationalization/formatting subsystems by implication.
- Deprecated upstream compatibility APIs may be retained while Flutter retains them, because migration compatibility is part of the mirrored behavior.
- A local deviation requires either an upstream Flutter change or a new explicit decision that supersedes this ADR.

## Justification

The strongest consumer expectation for a package named as a pure-Dart `dart:ui` mirror is substitutability: code moved between Flutter and pure Dart contexts should not change behavior because one implementation made a silent ergonomic improvement. Bug-for-bug parity also makes upstream synchronization auditable — differences can be classified as intentional upstream adoption rather than accumulated local invention.

The main alternative was selective correction: copy upstream structure but fix mathematically suspicious behavior locally. That was rejected because it creates an unversioned semantic fork, makes consumer expectations ambiguous, and weakens the meaning of parity tests. A second alternative was exact mirroring only where behavior is well specified while treating private implementation helpers as free implementation details. That was rejected for transformation behavior because those helpers determine observable color-space conversion results even though they are private upstream.

Excluding `Locale` merely because it was absent from the first exported slice was also rejected. The type is part of the same small value-type foundation layer, has no engine-service dependency, and was explicitly requested by a consumer. Including it does not imply text layout, localization message lookup, platform locale resolution, or formatting behavior. The boundary is therefore explicit type-level mirroring rather than either a frozen accidental snapshot or an open-ended `dart:ui` reimplementation.

This decision does not make upstream Flutter infallible. It makes divergence explicit: an upstream defect can be documented as inherited parity risk, but a local fix is a contract change rather than a routine synchronization.

## Consequences

- Positive: parity tests have a precise meaning; consumers can reason about Flutter compatibility; future upstream synchronization has a simple default rule; review findings can distinguish local defects from inherited upstream behavior.
- Positive: the long-open consumer request for `Locale` has an explicit contract boundary instead of silently contradicting a frozen-scope draft.
- Negative: the package inherits upstream edge-case defects and deprecated migration machinery; documentation must sometimes explain counterintuitive behavior instead of fixing it.
- Negative: every additional mirrored type increases the upstream synchronization surface even when the type is small.
- Technical debt: the exact upstream `_ClampTransform` behavior must be rechecked at every Flutter sync. Consumer version constraints and pub.dev publication remain separate release-management work and are not governed by this ADR.

## Evolution

Revisit this decision when Flutter changes the relevant upstream behavior, when consumers need a documented semantic improvement that Flutter does not provide, when another `dart:ui` type is proposed for the mirror, or when `pure_dart_ui` deliberately changes its contract from "mirror" to "inspired-by" library. Post-hoc implementation evidence: `products/pure_dart_ui` commits `7283a92`, `34ee79a`, `2c5b8fd`, `0a3b963`, and `2cffa3c`; review reports `docs/reviews/code/products-pure-dart-ui/review-2026-12-14-16-48-products-pure-dart-ui.md` and `docs/reviews/code/products-pure-dart-ui/review-2026-12-14-17-07-products-pure-dart-ui.md`; package verification of unit tests plus a temporary runtime parity harness passing 13 checks against real `dart:ui`.

## Acceptance criteria

- [x] AC-1: THE `products/pure_dart_ui/lib/src/color.dart` implementation SHALL expose the Flutter 3.50.3 floating-point color API while retaining the deprecated legacy compatibility surface (evidence: file: products/pure_dart_ui/lib/src/color.dart; review: docs/reviews/code/products-pure-dart-ui/review-2026-12-14-17-07-products-pure-dart-ui.md)
- [x] AC-2: THE second-round review SHALL classify the upstream `_ClampTransform` behavior as an inherited parity note rather than an open local defect (evidence: file: docs/reviews/code/products-pure-dart-ui/review-2026-12-14-17-07-products-pure-dart-ui.md)
- [x] AC-3: THE public `products/pure_dart_ui/lib/pure_dart_ui.dart` entrypoint SHALL include the explicitly accepted `src/locale.dart` mirror slice (evidence: file: products/pure_dart_ui/lib/pure_dart_ui.dart; product commit: 0a3b963)
- [x] AC-4: THE `Locale` implementation SHALL cover deprecated subtag canonicalization, equality, debugging form, plus BCP47 language-tag behavior through executable tests (evidence: file: products/pure_dart_ui/test/locale_test.dart; `dart test` in products/pure_dart_ui passed 59 tests on 2026-12-18)
- [x] AC-5: THE public mirror surface SHALL remain outside painting, text layout, images, windowing, platform dispatchers, `Radius`, `RRect`, `RSuperellipse`, plus broader formatting subsystems (evidence: file: products/pure_dart_ui/lib/pure_dart_ui.dart contains only color, geometry, lerp, locale parts)
