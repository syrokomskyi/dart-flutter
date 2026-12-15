---
reviewId: REVIEW-CODE-2026-12-15-28
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: critical
    status: resolved
    location:
      path: products/title_widget/pubspec.yaml
      line: 28
    claim: >-
      The package cannot truthfully support its declared SDK floor and fails publish validation. `material_ui` is constrained as `any`, so `dart pub publish --dry-run` exits 65 with one warning demanding a version constraint. Every published `material_ui` version requires at least Dart 3.9 / Flutter 3.35, and the resolved 1.13.0 requires Dart 3.13 / Flutter 3.47, while this package advertises only `sdk: >=3.0.0` and no Flutter floor. A consumer inside the declared range cannot resolve the dependency set, and future unbounded major-line changes can alter the widget API underneath the package.
    fix: >-
      Pin `material_ui` deliberately (current compatible line: `^1.14.0`), align root and example `sdk`/`flutter` environment constraints with the dependency's real minimums, refresh lockfiles, and prove publish dry-run has zero warnings.
    resolution: >-
      Resolved in product commit `ff6ca57 fix: restore title widget visual and packaging contracts`: root and example metadata now use Dart `>=3.13.0 <4.0.0`, Flutter `>=3.47.0` without the pub-rejected upper bound, and `material_ui: ^1.14.0`; stale unused `test`/`lints` dev dependencies were removed and both lockfiles refreshed. Verification also exposed and fixed the relocation-brittle example path (`../../title_widget` -> `../`). Red-first/mechanical evidence before the fix: publish dry-run exited 65 with the `material_ui: any` warning; after the fix a clean-copy publish dry-run exits 0 with `Package has 0 warnings`.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: resolved
    location:
      path: products/title_widget/lib/src/clippers/clipper.dart
      line: 114
    claim: >-
      The advertised default gradient is inverted away. `needGradient` is true for the default `opacity: 1.0`, but the ternary chooses `decoration: null` exactly in that case; only `opacity: 0` causes the gradient decoration to be built. Even when the decoration appears, the public `opacity` value never modulates the gradient alpha, so the visual contract is both inverted and partially inert.
    fix: >-
      Make positive opacity produce the gradient, make zero omit it, apply fractional opacity deliberately to the gradient colors, reject or clamp out-of-range opacity consistently, and pin the default/zero/fractional behavior with widget tests.
    resolution: >-
      Resolved in `ff6ca57`: positive effective opacity now selects the gradient decoration, zero omits it, fractional opacity multiplies each gradient color alpha through `Color.withValues`, and opacity is debug-validated plus clamped through `effectiveOpacity`. Red-first evidence before source edits: the default-opacity test found no gradient, the zero-opacity test unexpectedly found one, and the fractional-alpha test found no gradient at all. All three widget regressions pass in the final 17/17 suite.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/title_widget/lib/src/clippers/rect.dart
      line: 23
    claim: >-
      Rectangular shape configuration has two independent dead spots. The public `radius` constructor parameter is never read after being stored, so changing it has no effect. Separately, `invertedBorderRadius` is hard-coded from `defaultBorderRadius` rather than the configured `borderRadius`, so a custom shape is silently discarded whenever `inverse` is true.
    fix: >-
      Resolve the duplicate shape sources deliberately: make `radius` affect the default shape (or remove it only after proving no valid contract exists), make inversion transform the configured shape, and pin custom radius/custom radius inversion in widget tests.
    resolution: >-
      Resolved in `ff6ca57`: `effectiveBorderRadius` scales the original artistic corner proportions from `radius` when the default shape is in use, explicit `borderRadius` still replaces the shape, and inversion mirrors the effective configured shape rather than the hard-coded default. Red-first evidence: `radius: 24` still produced the radius-12 `Radius.circular(24)` corner, and inverse custom shape produced a default circular radius instead of the configured corners. Both shape regressions now pass.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/title_widget/lib/src/clippers/clipper.dart
      line: 84
    claim: >-
      `ClipperViewState` memoizes derived color/gradient state with `??=` and never invalidates it. Because the State object survives configuration changes, pumping the same widget type with a new gradient keeps displaying the old gradient; when no explicit gradient is present, theme changes also cannot revise the cached primary color. Stateful caching therefore makes public inputs sticky and incorrect.
    fix: >-
      Recompute derived colors from the current widget and context on rebuild (or invalidate them in the correct lifecycle hooks) and add update-oriented widget tests that pump new options and a new theme.
    resolution: >-
      Resolved in `ff6ca57`: derived color, gradient, and inverted gradient are recomputed from current options and context on every build rather than memoized with `??=`. Red-first evidence: pumping replacement options left no usable new gradient (`Bad state: No element` in the oracle). Final regressions prove both replacement explicit gradients and theme-primary-color changes; the theme oracle disables theme animation so it tests state propagation rather than `AnimatedTheme` interpolation.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/title_widget/lib/src/titles/title.dart
      line: 17
    claim: >-
      `Title.width` and `Title.height` are public constructor inputs documented by the API surface but are never read in `build` or `coreBuild`. Passing them changes no layout constraint or size, making them silent no-op parameters.
    fix: >-
      Either implement explicit sizing semantics in the title composition or remove the parameters after proving removal is justified; prefer implementing them because sizing is a legitimate widget contract. Pin exact size behavior with widget tests and document the semantics.
    resolution: >-
      Resolved in `ff6ca57`: `coreBuild` wraps the padded content in a `SizedBox` when either dimension is provided, so exact width/height constraints participate in composition before effect and clipping. Red-first evidence: no exact 120x40 sizing element existed. The final widget test finds the exact sizing element and measures its render size as 120x40; README overlay text documents the semantics.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: products/title_widget/lib/src/titles/title.dart
      line: 32
    claim: >-
      The third constructor assertion is boolean-dead. Once the preceding exactly-one-of-`text`-or-`widget` assertion passes, `(text != null || widget != null)` is always true, so the intended validation never fires; callers can pass text-only styling parameters together with `widget`, where they are ignored despite the assertion message.
    fix: >-
      Correct the boolean condition so text-only parameters are rejected when `text` is absent, or remove the misleading assertion and document the intentional leniency. Prefer enforcing the existing message in debug-checked widget construction.
    resolution: >-
      Resolved in `ff6ca57`: exactly-one content validation is now a direct XOR assertion, and text-only scaling/style/color parameters are rejected when `text` is absent. Red-first evidence: constructing `RectGlassTitle(widget: ..., textColor: ...)` returned an object instead of throwing. The final regression proves the debug assertion fires.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: products/title_widget/lib/src/extensions/color.dart
      line: 6
    claim: >-
      `ColorExt.brighten` validates its public percentage contract only through `assert`. In release/profile execution invalid percentages are accepted and extrapolate channel arithmetic instead of failing deliberately, while tests currently pin the debug-only `AssertionError` behavior rather than the contract itself.
    fix: >-
      Throw `ArgumentError` for percentages outside 1..100 independently of build mode and update the regression to pin type and range semantics.
    resolution: >-
      Resolved in `ff6ca57`: out-of-range percentages now throw `ArgumentError.value` in every build mode. Red-first evidence: `brighten(0)` threw `AssertionError`, not `ArgumentError`. Final tests pin both lower and upper boundary violations (`0` and `101`).
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/title_widget/test/title_test.dart
      line: 1
    claim: >-
      A widget package has no widget tests at all. The entire suite consists of five pure color-math tests, so composition order, clipping, gradient decoration, lifecycle updates, sizing, and effect application are unobserved; this blind spot is exactly why the visual defects above can coexist with a green suite.
    fix: >-
      Add deterministic `flutter_test` widget regressions for the public title/clipper/effect composition, default and custom gradients, rectangular clipping, inverse behavior, configuration updates, sizing, and malformed input handling.
    resolution: >-
      Resolved in `ff6ca57`: new `test/widget_contract_test.dart` adds 11 behavior-contract tests, including 10 widget tests covering default/zero/fractional gradients, option and theme updates, radius scaling, inverse custom clipping, exact sizing, glass composition, widget content, and constructor validation. The suite grew from 5 pure color tests to 17 total tests and passes serially.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/title_widget/README.md
      line: 79
    claim: >-
      The generated README presents the capability map as the complete API surface while omitting the public sizing, opacity, inverse, and radius semantics it advertises indirectly. Because those parameters are currently inert or inverted, the documentation teaches a stronger contract than the implementation honors. The file is Fresher-template-owned, so fixing only the generated instance would create template drift.
    fix: >-
      Update the `dart_flutter_fresher/flutter/title_widget` overlay with accurate capability/usage/contract text, regenerate the product README through Fresher, and prove a filtered `--no-changes` projection remains clean.
    resolution: >-
      Resolved through template commit `d48900b docs: sync title widget template inputs` and product commit `ff6ca57`: overlay capability/usage text now documents width/height, radius/borderRadius, opacity, and inverse semantics; the README was regenerated rather than hand-edited. `dart ../fresher/bin/fresher.dart --projects title_widget --no-upgrade --no-git-logs --no-changes .` exits 0 with every projected file `unchanged`, and a fleet scan found no Fresher-induced `pubspec.lock` deletions.
diffRange: products/title_widget:dbf1c42f6a4bcb6f21b62d0d18d1e13e12b0ad6d...ff6ca5706f70465c71b3ce7227523b2d3c7c30e1
candidateSha: ff6ca5706f70465c71b3ce7227523b2d3c7c30e1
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
  - products/title_widget/test/widget_contract_test.dart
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

# Verification review: products/title_widget

## Verdict: Approved (blockLevel: pass)

All nine findings from `REVIEW-CODE-2026-12-15-27` are resolved at candidate SHA `ff6ca5706f70465c71b3ce7227523b2d3c7c30e1`. The product commit is atomic and the working tree was clean immediately after it. The Fresher overlay is separately committed as `d48900b`; nothing was pushed.

## Red-first evidence

Before source edits, the new contract suite failed in exactly the expected places: invalid `brighten` type, missing default gradient, inverted zero-opacity behavior, missing fractional alpha, stale replacement gradient, inert radius, discarded inverse custom shape, missing exact sizing element, and non-firing text-only parameter assertion. The implementation then brought those regressions green without weakening existing coverage.

## Final mechanical verification

- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 14 files (0 changed)`.
- `flutter analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- Example-scoped `flutter analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `flutter test --concurrency=1` — exit 0, `+17: All tests passed!`.
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`.
- `flutter pub outdated` — direct and dev dependencies all up-to-date; only constrained transitive packages report newer versions (`material_color_utilities`, `test_api`).
- Clean-copy `dart pub publish --dry-run` — exit 0, `Package has 0 warnings` after recursive example resolution.
- Fresher filtered `--no-changes` projection — exit 0, all generated files unchanged; no fleet `pubspec.lock` deletions detected after the run.

## Notes

Two packaging hazards were discovered by the verification oracle rather than the initial audit and are included in the OBS-C-1 resolution: the example originally depended on `../../title_widget`, which breaks when the repository is copied under another directory name, and the first corrected metadata draft used a Flutter upper-bound constraint that pub rejects with a warning. Both were fixed before the product commit; the final publish artifact is warning-free.
