---
reviewId: REVIEW-CODE-2026-12-15-27
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: critical
    status: open
    location:
      path: products/title_widget/pubspec.yaml
      line: 28
    claim: >-
      The package cannot truthfully support its declared SDK floor and fails publish validation. `material_ui` is constrained as `any`, so `dart pub publish --dry-run` exits 65 with one warning demanding a version constraint. Every published `material_ui` version requires at least Dart 3.9 / Flutter 3.35, and the resolved 1.13.0 requires Dart 3.13 / Flutter 3.47, while this package advertises only `sdk: >=3.0.0` and no Flutter floor. A consumer inside the declared range cannot resolve the dependency set, and future unbounded major-line changes can alter the widget API underneath the package.
    fix: >-
      Pin `material_ui` deliberately (current compatible line: `^1.14.0`), align root and example `sdk`/`flutter` environment constraints with the dependency's real minimums, refresh lockfiles, and prove publish dry-run has zero warnings.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/title_widget/lib/src/clippers/clipper.dart
      line: 114
    claim: >-
      The advertised default gradient is inverted away. `needGradient` is true for the default `opacity: 1.0`, but the ternary chooses `decoration: null` exactly in that case; only `opacity: 0` causes the gradient decoration to be built. Even when the decoration appears, the public `opacity` value never modulates the gradient alpha, so the visual contract is both inverted and partially inert.
    fix: >-
      Make positive opacity produce the gradient, make zero omit it, apply fractional opacity deliberately to the gradient colors, reject or clamp out-of-range opacity consistently, and pin the default/zero/fractional behavior with widget tests.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/title_widget/lib/src/clippers/rect.dart
      line: 23
    claim: >-
      Rectangular shape configuration has two independent dead spots. The public `radius` constructor parameter is never read after being stored, so changing it has no effect. Separately, `invertedBorderRadius` is hard-coded from `defaultBorderRadius` rather than the configured `borderRadius`, so a custom shape is silently discarded whenever `inverse` is true.
    fix: >-
      Resolve the duplicate shape sources deliberately: make `radius` affect the default shape (or remove it only after proving no valid contract exists), make inversion transform the configured shape, and pin custom radius/custom radius inversion in widget tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/title_widget/lib/src/clippers/clipper.dart
      line: 84
    claim: >-
      `ClipperViewState` memoizes derived color/gradient state with `??=` and never invalidates it. Because the State object survives configuration changes, pumping the same widget type with a new gradient keeps displaying the old gradient; when no explicit gradient is present, theme changes also cannot revise the cached primary color. Stateful caching therefore makes public inputs sticky and incorrect.
    fix: >-
      Recompute derived colors from the current widget and context on rebuild (or invalidate them in the correct lifecycle hooks) and add update-oriented widget tests that pump new options and a new theme.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/title_widget/lib/src/titles/title.dart
      line: 17
    claim: >-
      `Title.width` and `Title.height` are public constructor inputs documented by the API surface but are never read in `build` or `coreBuild`. Passing them changes no layout constraint or size, making them silent no-op parameters.
    fix: >-
      Either implement explicit sizing semantics in the title composition or remove the parameters after proving removal is justified; prefer implementing them because sizing is a legitimate widget contract. Pin exact size behavior with widget tests and document the semantics.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/title_widget/lib/src/titles/title.dart
      line: 32
    claim: >-
      The third constructor assertion is boolean-dead. Once the preceding exactly-one-of-`text`-or-`widget` assertion passes, `(text != null || widget != null)` is always true, so the intended validation never fires; callers can pass text-only styling parameters together with `widget`, where they are ignored despite the assertion message.
    fix: >-
      Correct the boolean condition so text-only parameters are rejected when `text` is absent, or remove the misleading assertion and document the intentional leniency. Prefer enforcing the existing message in debug-checked widget construction.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/title_widget/lib/src/extensions/color.dart
      line: 6
    claim: >-
      `ColorExt.brighten` validates its public percentage contract only through `assert`. In release/profile execution invalid percentages are accepted and extrapolate channel arithmetic instead of failing deliberately, while tests currently pin the debug-only `AssertionError` behavior rather than the contract itself.
    fix: >-
      Throw `ArgumentError` for percentages outside 1..100 independently of build mode and update the regression to pin type and range semantics.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/title_widget/test/title_test.dart
      line: 1
    claim: >-
      A widget package has no widget tests at all. The entire suite consists of five pure color-math tests, so composition order, clipping, gradient decoration, lifecycle updates, sizing, and effect application are unobserved; this blind spot is exactly why the visual defects above can coexist with a green suite.
    fix: >-
      Add deterministic `flutter_test` widget regressions for the public title/clipper/effect composition, default and custom gradients, rectangular clipping, inverse behavior, configuration updates, sizing, and malformed input handling.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/title_widget/README.md
      line: 79
    claim: >-
      The generated README presents the capability map as the complete API surface while omitting the public sizing, opacity, inverse, and radius semantics it advertises indirectly. Because those parameters are currently inert or inverted, the documentation teaches a stronger contract than the implementation honors. The file is Fresher-template-owned, so fixing only the generated instance would create template drift.
    fix: >-
      Update the `dart_flutter_fresher/flutter/title_widget` overlay with accurate capability/usage/contract text, regenerate the product README through Fresher, and prove a filtered `--no-changes` projection remains clean.
diffRange: products/title_widget:dbf1c42f6a4bcb6f21b62d0d18d1e13e12b0ad6d...dbf1c42f6a4bcb6f21b62d0d18d1e13e12b0ad6d
candidateSha: dbf1c42f6a4bcb6f21b62d0d18d1e13e12b0ad6d
filesReviewed:
  - products/title_widget/pubspec.yaml
  - products/title_widget/analysis_options.yaml
  - products/title_widget/README.md
  - products/title_widget/CHANGELOG.md
  - products/title_widget/.github/workflows/flutter-ci.yml
  - products/title_widget/lib/title_widget.dart
  - products/title_widget/lib/src/clippers/clipper.dart
  - products/title_widget/lib/src/clippers/nothing.dart
  - products/title_widget/lib/src/clippers/rect.dart
  - products/title_widget/lib/src/effects/effect.dart
  - products/title_widget/lib/src/effects/glass.dart
  - products/title_widget/lib/src/effects/nothing.dart
  - products/title_widget/lib/src/extensions/color.dart
  - products/title_widget/lib/src/titles/glass.dart
  - products/title_widget/lib/src/titles/rect_glass.dart
  - products/title_widget/lib/src/titles/title.dart
  - products/title_widget/test/title_test.dart
  - products/title_widget/example/pubspec.yaml
  - products/title_widget/example/lib/main.dart
  - products/title_widget/example/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/title_widget/pubspec.yaml
  - products/title_widget/README.md
  - products/title_widget/CHANGELOG.md
  - products/title_widget/lib/title_widget.dart
  - products/title_widget/lib/src/clippers/clipper.dart
  - products/title_widget/lib/src/clippers/rect.dart
  - products/title_widget/lib/src/titles/title.dart
  - products/title_widget/test
  - products/dart_flutter_fresher/flutter/title_widget
---

# Code review: products/title_widget

## Verdict: Needs revision (blockLevel: warning)

The mechanical floor is mixed at candidate SHA `dbf1c42f6a4bcb6f21b62d0d18d1e13e12b0ad6d` on branch `master`: formatting, strict analysis, five tests, and dartdoc are green, but publish dry-run fails with one dependency-constraint warning. Semantic review found core visual contract defects: the default gradient is inverted away, radius/shape inputs are dead or discarded, gradient state is stale across updates, sizing inputs are no-ops, and the suite contains no widget tests. Eight findings are open; no source or test files were edited during review.

## Mechanical floor

- `flutter pub get` — exit 0; current lock resolves `material_ui 1.13.0` while 1.14.0 is available.
- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 13 files (0 changed)`.
- `flutter analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `flutter test --concurrency=1` — exit 0, `+5: All tests passed!`.
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`.
- `flutter pub outdated` — exit 0; `material_ui` is upgradable to 1.14.0, with only constrained transitive test packages behind.
- `dart pub publish --dry-run` — exit 65, `Package has 1 warning`: `material_ui` uses `any` and therefore promises support for all future versions.

## Axis A — structural correctness

The implementation contains observable no-op and inverted public inputs. The default `RectGlassTitle` path never receives the gradient decoration promised by the package description because positive opacity selects `decoration: null`. Shape and sizing parameters are stored but not honored. The state object caches derived visual state across configuration and theme changes. Two validation oracles are weak: one boolean assertion is dead, and color percentage validation disappears outside debug execution.

## Axis B — DNA alignment

No additional repository-local invariants file applies to this product beyond the root agent and documentation standards. The template-owned README constraint is relevant and is recorded as OBS-E-2 rather than as a license to hand-edit generated output.

## Axis C — ecosystem fit

The unbounded `material_ui` dependency is a consumer-facing ecosystem defect, not merely a style issue: publish validation already rejects it, and the package metadata advertises a Dart/Flutter support range in which no published `material_ui` version can resolve. This is especially important because Flutter 3.50 deprecates `package:flutter/material.dart` in favor of `package:material_ui/material_ui.dart`; removing the dependency is not the correct fix.

## Axis D — forward-only compliance

No compatibility shim or dual legacy path was found. The fix should modernize constraints directly rather than reintroducing deprecated `flutter/material.dart` imports.

## Axis E — agent-facing clarity

The test suite and generated documentation currently teach false confidence. The suite is honest as far as it goes, but it covers only pure color math in a widget package. The README capability map is template-owned and must be corrected through the Fresher overlay, with projection evidence.

## Axis F — pragmatism

The implementation is small and composable; no speculative abstraction needs removal. The required fixes are local and behavior-focused.

## Axis G — blind spots

The largest blind spot is visual behavior under widget lifecycle updates. Deterministic widget tests can inspect the tree and decorations without relying on goldens or a GPU-backed integration test.

## Axis H — security and operational risk

No network, filesystem, secret, or native-resource risk is introduced by this package. The supply-chain risk is dependency openness and is covered by OBS-C-1.
