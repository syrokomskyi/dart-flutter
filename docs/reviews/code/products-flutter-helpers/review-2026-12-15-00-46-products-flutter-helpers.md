---
reviewId: REVIEW-CODE-2026-12-15-07
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: rejected
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/lib/src/converters/size_json_converter.dart
      line: 9
    claim: >-
      `SizeIntNullJsonConverter` collapses absent data into a real zero size. `fromJson(null)` returns `Size.zero`, while `toJson(null)` returns an empty list. The nullable converter therefore cannot round-trip null, cannot distinguish missing data from a legitimate zero-size value, and writes a JSON shape (`[]`) that its own reader treats as zero rather than null.
    fix: >-
      Define and test the nullable contract explicitly: null should serialize as null and deserialize as null, while concrete zero sizes should retain the two-element numeric representation.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/lib/src/extensions/curve_extension.dart
      line: 17
    claim: >-
      Curve serialization silently corrupts unsupported values. `Curve.s` returns an empty string for any curve absent from the small partial lookup table (including many standard `Curves` constants and every custom curve), and `CurveJsonConverter.fromJson` uses a debug-only `assert` before falling back to `defaultCurve` in release builds. A standard curve can therefore serialize to `""` and deserialize as a different curve without any signal.
    fix: >-
      Make serialization fail fast for unsupported curves and malformed names, cover the standard curve vocabulary deliberately, and replace debug-only input validation with release-visible `FormatException`/`ArgumentError` behavior. Add round-trip and negative tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/lib/src/extensions/size_extension.dart
      line: 34
    claim: >-
      `StringSizeExtension.likeSize` validates malformed input only through assertions. In debug tests extra tokens or non-numeric components throw, but in release the same input is silently truncated or converted to zero (`"10 20 30"` becomes 10x20, `"10 abc"` becomes 10x0). The parser is intended for serialized/user-facing strings, so debug and release behavior must not diverge.
    fix: >-
      Replace validation assertions with deterministic `FormatException`s, document the accepted grammar, and test valid separators plus malformed input in release-independent form.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/flutter_helpers/lib/src/classes/aware.dart
      line: 35
    claim: >-
      `Aware.screenSize()` canonicalizes a narrow landscape screen by swapping dimensions, but does not canonicalize the symmetric mismatch: a wide portrait screen falls through unchanged. The orientation normalization matrix is therefore asymmetric. Normal Flutter media queries usually derive orientation from dimensions, but the class explicitly implements mismatch correction and tests/custom media data can expose the inconsistency.
    fix: >-
      Implement orientation canonicalization symmetrically for portrait and landscape and cover both mismatch directions in widget tests.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
      line: 14
    claim: >-
      `AwareJsonExtension.sjson` is not JSON. It returns `Map.toString()` output such as `{screen size: ...}`, which is not parseable by a JSON decoder, even though the property name and the `json_dart` import promise serialized JSON. The dependency already provides the intended `sjson` encoder extension.
    fix: >-
      Return the `json_dart` encoded representation and add a regression test that `jsonDecode(aware.sjson)` succeeds and preserves the expected keys.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/lib/src/extensions/device_extension.dart
      line: 24
    claim: >-
      Both string extensions exported by the package define the same member names: `buildDeviceOrientation` and `isDeviceOrientation` exist once for `Orientation` and once for `DeviceOrientation`. Because both extensions are in scope through the package export, ordinary extension-member access is ambiguous and does not compile. The collision was confirmed by the new regression test compile errors; callers can only escape it through explicit extension application, which defeats the API's purpose.
    fix: >-
      Rename the `Orientation` string helpers to the non-colliding `buildOrientation`/`isOrientation` vocabulary, keep `buildDeviceOrientation`/`isDeviceOrientation` for the richer device enum, and cover both parse paths in tests.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/flutter_helpers/lib/src/utils.dart
      line: 36
    claim: >-
      `stableColor` derives stability from `String.hashCode`. Dart does not specify hash codes as a persistent, cross-runtime serialization-stable function; the contract is only local object/equality behavior. A helper explicitly named `stableColor` therefore carries an unspecified dependency on runtime implementation details.
    fix: >-
      Implement an explicit deterministic string hash inside the package, document the stability contract, and pin representative hash/index behavior in tests.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/flutter_helpers/README.md
      line: 14
    claim: >-
      Product-facing documentation is stale template material. The README still contains the default Flutter package TODO sections and no real feature, usage, or verification documentation. The changelog header names the wrong project (`DartHelpers`), and `pubspec.yaml` points at `github.com/signmotion/flutter_helpers` while the repository remote is `github.com/syrokomskyi/flutter_helpers`.
    fix: >-
      Rewrite the README around actual public APIs and workflows, correct the changelog product name, and align repository metadata with the canonical remote.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/flutter_helpers/test/flutter_helpers_test.dart
      line: 1
    claim: >-
      Existing tests cover only color helpers. The reviewed behavioral surface — size parsing/conversion, curve serialization, orientation/device extensions, `Aware` fallbacks, JSON encoding, and deterministic color selection — has no executable specification. The green seven-test run therefore overstates confidence in the package.
    fix: >-
      Add focused unit/widget tests for each fixed contract and representative pass-through behavior, without building a broad integration harness.
diffRange: products/flutter_helpers:54879ef3d684f52637230e27dfd5b0975ccec1bb...HEAD
candidateSha: 54879ef3d684f52637230e27dfd5b0975ccec1bb
filesReviewed:
  - products/flutter_helpers/.gitignore
  - products/flutter_helpers/AGENTS.md
  - products/flutter_helpers/CHANGELOG.md
  - products/flutter_helpers/README.md
  - products/flutter_helpers/analysis_options.yaml
  - products/flutter_helpers/pubspec.yaml
  - products/flutter_helpers/pubspec.lock
  - products/flutter_helpers/lib/flutter_helpers.dart
  - products/flutter_helpers/lib/src/classes/aware.dart
  - products/flutter_helpers/lib/src/converters/color_json_converter.dart
  - products/flutter_helpers/lib/src/converters/curve_json_converter.dart
  - products/flutter_helpers/lib/src/converters/size_json_converter.dart
  - products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
  - products/flutter_helpers/lib/src/extensions/color_extension.dart
  - products/flutter_helpers/lib/src/extensions/curve_extension.dart
  - products/flutter_helpers/lib/src/extensions/device_extension.dart
  - products/flutter_helpers/lib/src/extensions/size_extension.dart
  - products/flutter_helpers/lib/src/utils.dart
  - products/flutter_helpers/test/flutter_helpers_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/flutter_helpers/lib/src/converters/size_json_converter.dart
  - products/flutter_helpers/lib/src/converters/curve_json_converter.dart
  - products/flutter_helpers/lib/src/extensions/curve_extension.dart
  - products/flutter_helpers/lib/src/extensions/size_extension.dart
  - products/flutter_helpers/lib/src/classes/aware.dart
  - products/flutter_helpers/lib/src/extensions/aware_json_extension.dart
  - products/flutter_helpers/lib/src/extensions/device_extension.dart
  - products/flutter_helpers/lib/src/utils.dart
  - products/flutter_helpers/README.md
  - products/flutter_helpers/CHANGELOG.md
  - products/flutter_helpers/pubspec.yaml
---

# Code review: products/flutter_helpers full-tree pass

## Verdict: Rejected (blockLevel: warning)

The mechanical floor is green, but important JSON/parsing contracts are either lossy or debug/release-dependent, and the package documentation is still template/stale metadata. The existing green suite covers only color helpers and does not specify most of the public behavior.

## Mechanical floor

- `flutter pub get`: success. Pub reports `material_ui 1.13.0 (1.14.0 available)` plus two framework-pinned transitive update notices.
- `dart format --output=none --set-exit-if-changed .`: `Formatted 12 files (0 changed)`, exit 0.
- `flutter analyze --fatal-infos --fatal-warnings`: `No issues found!`, exit 0.
- `flutter test`: `+7: All tests passed!`, exit 0.
- Repository state before review: branch `master`, HEAD `54879ef3d684f52637230e27dfd5b0975ccec1bb`, clean tracked tree, 25 tracked files.
- Generated `build/` output exists locally but is ignored and not tracked.

## Axis A — structural correctness

OBS-A-1 through OBS-A-6. The central defects are contract-level: nullable JSON data is collapsed, curve serialization can silently change meaning, size parsing differs between debug and release, orientation normalization is asymmetric, `sjson` is not valid JSON, and the public string-orientation extension names collide.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment is skipped for this pass.

## Axis C — ecosystem fit

OBS-C-1. The package should not delegate a name-implied deterministic contract to unspecified runtime hash behavior. Dependency metadata is otherwise coherent for a non-published Flutter package; the lockfile can be refreshed within the declared `material_ui` range during the fix pass.

## Axis D — forward-only compliance

The appropriate direction is to make malformed serialized input fail visibly and preserve nullable data faithfully. No compatibility shim should preserve the lossy null-to-zero behavior as a supported contract.

## Axis E — agent clarity

OBS-E-1 and OBS-E-2. Template documentation and sparse tests leave future agents guessing at public contracts. `Aware` also contains old commented-out implementations that should be removed once the canonical implementation is corrected.

## Axis F — pragmatism

All findings are local and testable with small unit/widget tests. No network, platform plugin, golden-file, or device harness is needed.

## Axis G — blind spots

Before this review there was no behavioral coverage for nullable size JSON, curve round trips or malformed curve names, size-string malformed input, orientation mismatch handling, valid JSON emission, deterministic color selection, or device-orientation parsing.

## Axis H — breaking-point conclusion

The current SHA requires a fix pass before approval. The defects are bounded and should be fixed test-first in this product.

## Specification fit

The repository does not yet satisfy its own implied contract as a reusable helpers package: core helper behavior is undocumented and several conversions do not preserve or validate data reliably.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model unchanged |
| README | Yes | Replace template TODOs with real public API documentation |
| CHANGELOG | Yes | Correct wrong product name and record contract fixes |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | No | Product-local correction |
| Generated artifacts | No | No generated source surface |

## Questions for the author

No blocking questions.
