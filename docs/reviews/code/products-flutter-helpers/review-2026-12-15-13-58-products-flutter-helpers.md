---
reviewId: REVIEW-CODE-2026-12-15-44
date: '2026-12-15'
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
- id: OBS-A-1
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/converters/size_json_converter.dart
    line: 9
  claim: '`SizeIntNullJsonConverter` collapses absent data into a real zero size. `fromJson(null)` returns
    `Size.zero`, while `toJson(null)` returns an empty list. The nullable converter therefore cannot round-trip
    null, cannot distinguish missing data from a legitimate zero-size value, and writes a JSON shape (`[]`)
    that its own reader treats as zero rather than null.'
  fix: 'Define and test the nullable contract explicitly: null should serialize as null and deserialize
    as null, while concrete zero sizes should retain the two-element numeric representation.'
  resolution: 'Исправлено в `a03390d fix: restore flutter helper serialization contracts`: null now serializes/deserializes
    as null, while a concrete zero size remains the distinct two-element representation. Red-first tests
    failed with `Expected: null / Actual: []` and `Actual: Size(0.0, 0.0)`; they now pass.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/converters/curve_json_converter.dart
    line: 12
  claim: Curve serialization silently corrupts unsupported values. `Curve.s` returns an empty string for
    any curve absent from the small partial lookup table (including many standard `Curves` constants and
    every custom curve), and `CurveJsonConverter.fromJson` uses a debug-only `assert` before falling back
    to `defaultCurve` in release builds. A standard curve can therefore serialize to `""` and deserialize
    as a different curve without any signal.
  fix: Make serialization fail fast for unsupported curves and malformed names, cover the standard curve
    vocabulary deliberately, and replace debug-only input validation with release-visible `FormatException`/`ArgumentError`
    behavior. Add round-trip and negative tests.
  resolution: 'Исправлено в `a03390d`: the standard `Curves` vocabulary is explicit, unknown serialized
    names throw `FormatException`, and unsupported curve objects throw `ArgumentError`. Red-first tests
    failed through assertion/default fallback and `toJson` returning `''''`; they now pass.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/extensions/size_extension.dart
    line: 23
  claim: '`StringSizeExtension.likeSize` validates malformed input only through assertions. In debug tests
    extra tokens or non-numeric components throw, but in release the same input is silently truncated
    or converted to zero (`"10 20 30"` becomes 10x20, `"10 abc"` becomes 10x0). The parser is intended
    for serialized/user-facing strings, so debug and release behavior must not diverge.'
  fix: Replace validation assertions with deterministic `FormatException`s, document the accepted grammar,
    and test valid separators plus malformed input in release-independent form.
  resolution: 'Исправлено в `a03390d`: malformed empty, non-numeric, or overlong dimension strings now
    throw `FormatException` consistently. Red-first malformed-input tests failed by returning zero sizes;
    they now pass while all documented separator forms still parse.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/classes/aware.dart
    line: 20
  claim: '`Aware.screenSize()` canonicalizes a narrow landscape screen by swapping dimensions, but does
    not canonicalize the symmetric mismatch: a wide portrait screen falls through unchanged. The orientation
    normalization matrix is therefore asymmetric. Normal Flutter media queries usually derive orientation
    from dimensions, but the class explicitly implements mismatch correction and tests/custom media data
    can expose the inconsistency.'
  fix: Implement orientation canonicalization symmetrically for portrait and landscape and cover both
    mismatch directions in widget tests.
  resolution: 'Исправлено в `a03390d`: dimensions are canonicalized symmetrically by orientation. The
    red-first widget test expected `[400,800]` and received `[800,400]`; it now passes. Obsolete commented-out
    implementations were removed.'
- id: OBS-A-5
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
    line: 14
  claim: '`AwareJsonExtension.sjson` is not JSON. It returns `Map.toString()` output such as `{screen
    size: ...}`, which is not parseable by a JSON decoder, even though the property name and the `json_dart`
    import promise serialized JSON. The dependency already provides the intended `sjson` encoder extension.'
  fix: Return the `json_dart` encoded representation and add a regression test that `jsonDecode(aware.sjson)`
    succeeds and preserves the expected keys.
  resolution: 'Исправлено в `a03390d`: the property now uses the `json_dart` encoder. The red-first widget
    test failed in `jsonDecode` at the unquoted `{screen size: ...}` output; it now parses and verifies
    both expected keys.'
- id: OBS-A-6
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/extensions/device_extension.dart
    line: 24
  claim: 'Both string extensions exported by the package define the same member names: `buildDeviceOrientation`
    and `isDeviceOrientation` exist once for `Orientation` and once for `DeviceOrientation`. Because both
    extensions are in scope through the package export, ordinary extension-member access is ambiguous
    and does not compile. The collision was confirmed by the new regression test compile errors; callers
    can only escape it through explicit extension application, which defeats the API''s purpose.'
  fix: Rename the `Orientation` string helpers to the non-colliding `buildOrientation`/`isOrientation`
    vocabulary, keep `buildDeviceOrientation`/`isDeviceOrientation` for the richer device enum, and cover
    both parse paths in tests.
  resolution: 'Исправлено в `a03390d`: the simple `Orientation` helpers are now `buildOrientation`/`isOrientation`,
    while `buildDeviceOrientation` remains reserved for `DeviceOrientation`. Red-first tests failed to
    compile because the desired non-colliding API did not exist and the old names were ambiguous; they
    now pass.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: observation
  status: resolved
  location:
    path: products/flutter_helpers/lib/src/utils.dart
    line: 37
  claim: '`stableColor` derives stability from `String.hashCode`. Dart does not specify hash codes as
    a persistent, cross-runtime serialization-stable function; the contract is only local object/equality
    behavior. A helper explicitly named `stableColor` therefore carries an unspecified dependency on runtime
    implementation details.'
  fix: Implement an explicit deterministic string hash inside the package, document the stability contract,
    and pin representative hash/index behavior in tests.
  resolution: 'Исправлено в `a03390d`: color selection now uses an explicit UTF-8 FNV-1a/32 hash. Tests
    pin representative values (`hello` and `flutter`) and repeated-input stability.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/flutter_helpers/README.md
    line: 1
  claim: Product-facing documentation is stale template material. The README still contains the default
    Flutter package TODO sections and no real feature, usage, or verification documentation. The changelog
    header names the wrong project (`DartHelpers`), and `pubspec.yaml` points at `github.com/signmotion/flutter_helpers`
    while the repository remote is `github.com/syrokomskyi/flutter_helpers`.
  fix: Rewrite the README around actual public APIs and workflows, correct the changelog product name,
    and align repository metadata with the canonical remote.
  resolution: 'Исправлено в `a03390d`: README now documents features, contracts, examples, and verification
    commands; the changelog names `FlutterHelpers` and records the contract fixes; `pubspec.yaml` points
    to `github.com/syrokomskyi/flutter_helpers`. `material_ui` was updated to 1.14.0.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/flutter_helpers/test
    line: 1
  claim: Existing tests cover only color helpers. The reviewed behavioral surface — size parsing/conversion,
    curve serialization, orientation/device extensions, `Aware` fallbacks, JSON encoding, and deterministic
    color selection — has no executable specification. The green seven-test run therefore overstates confidence
    in the package.
  fix: Add focused unit/widget tests for each fixed contract and representative pass-through behavior,
    without building a broad integration harness.
  resolution: 'Исправлено в `a03390d`: added focused regression coverage in `test/size_test.dart`, `test/curve_test.dart`,
    `test/aware_test.dart`, and `test/utils_device_test.dart`. The suite grew from 7 color-only tests
    to 32 tests across the public behavioral surface.'
diffRange: products/flutter_helpers:54879ef3d684f52637230e27dfd5b0975ccec1bb...HEAD
candidateSha: a03390dba6e2bfde7d9484f4a70c823bcdb719d6
filesReviewed:
- products/flutter_helpers/lib/src/converters/size_json_converter.dart
- products/flutter_helpers/lib/src/converters/curve_json_converter.dart
- products/flutter_helpers/lib/src/extensions/size_extension.dart
- products/flutter_helpers/lib/src/classes/aware.dart
- products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
- products/flutter_helpers/lib/src/extensions/device_extension.dart
- products/flutter_helpers/lib/src/utils.dart
- products/flutter_helpers/README.md
- products/flutter_helpers/test
contractSemantics: reviewed
contractImpactSurfaces:
- products/flutter_helpers/lib/src/converters/size_json_converter.dart
- products/flutter_helpers/lib/src/converters/curve_json_converter.dart
- products/flutter_helpers/lib/src/extensions/size_extension.dart
- products/flutter_helpers/lib/src/classes/aware.dart
- products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
- products/flutter_helpers/lib/src/extensions/device_extension.dart
- products/flutter_helpers/lib/src/utils.dart
- products/flutter_helpers/README.md
- products/flutter_helpers/test
---

# Corrected Verification Review: products/flutter_helpers

This is a create-only schema correction for `review-2026-12-15-01-07-products-flutter-helpers-fix-verification.md` (`REVIEW-CODE-2026-12-15-08`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `a03390d`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-00-46-products-flutter-helpers.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-00-46-products-flutter-helpers.md` (`REVIEW-CODE-2026-12-15-07`)
- Legacy verification: `review-2026-12-15-01-07-products-flutter-helpers-fix-verification.md` (`REVIEW-CODE-2026-12-15-08`)
- Corrected review: `REVIEW-CODE-2026-12-15-44`
- Candidate SHA: `a03390dba6e2bfde7d9484f4a70c823bcdb719d6`
