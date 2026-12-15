---
reviewId: REVIEW-CODE-2026-12-15-45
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
    path: products/flutter_image_converter/lib/src/extensions/image_provider.dart
    line: 8
  claim: '`ImageProvider.uiImage` installs an `ImageStreamListener` without an error callback and never
    removes it. A decoding/provider failure therefore never completes the returned future: a probe with
    `MemoryImage([1,2,3])` timed out with `TimeoutException after 0:00:00.500000: Future not completed`
    instead of completing with the codec error. For cached providers the abandoned listener can also accumulate
    on the cached image stream across repeated conversions. The implementation additionally uses `Completer<dynamic>`
    and an unchecked cast rather than the type-safe image API.'
  fix: Keep the resolved stream and listener in locals, use a typed completer, complete either with the
    first image or with the provider error/stack, and remove the listener on both success and failure.
    Add regression tests for invalid bytes and listener removal/single completion behavior where practical.
  resolution: 'Исправлено в `1cff705 fix: restore image conversion error contracts`: the stream/listener
    are retained in locals, the completer is typed as `ui.Image`, errors complete the future with their
    original error/stack, and the listener detaches exactly once on success or failure. Red-first evidence:
    invalid bytes timed out (`Future not completed`) and the instrumented completer showed one missing
    removal; both regression tests now pass.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/flutter_image_converter/lib/src/extensions/uint8_list.dart
    line: 11
  claim: Malformed byte input is reported as a generic `Exception` (`Decoder for image not found.`), and
    the decode-failure message contains a typo (`Can't decoded`). Bytes are external data, so callers
    need a stable malformed-input exception type rather than an untyped implementation artifact. The new
    regression test fails because the thrown value is not a `FormatException`.
  fix: Throw `FormatException` with accurate messages for undetectable/undecodable image bytes and cover
    both paths where practical.
  resolution: 'Исправлено в `1cff705`: both malformed-input branches throw precise `FormatException`s.
    The red-first test failed with generic `_Exception`; it now passes.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: warning
  status: resolved
  location:
    path: products/flutter_image_converter/doc/conversions.md
    line: 1
  claim: '`dart pub publish --dry-run` on the clean candidate exits 65 with exactly one warning: the top-level
    `docs` directory violates the package-layout convention and must be named `doc`. This contradicts
    the zero-warning publishing bar. The directory is referenced by README, the package skill, and the
    conversion-map SVG/WebP, so the rename must keep documentation and generated visual assets consistent.'
  fix: Rename `docs/` to `doc/`, update all textual links/references, regenerate or refresh the conversion-map
    WebP from the edited SVG, and re-run publish dry-run after the product commit to prove zero warnings.
  resolution: 'Исправлено в `1cff705`: `docs/` is now `doc/`; README, package skill, conversion-map SVG,
    and the rendered conversion-map WebP were updated. Post-commit `dart pub publish --dry-run` ends with
    `Package has 0 warnings`, exit 0.'
- id: OBS-C-2
  kind: finding
  axis: C
  severity: observation
  status: resolved
  location:
    path: products/flutter_image_converter/example/pubspec.yaml
    line: 13
  claim: 'The example depends on `material_ui: any`, giving up version-compatibility discipline. Its lock
    already resolves material_ui 1.13.0 even though 1.14.0 is available, while that dependency line requires
    Dart >=3.13/Flutter >=3.47 although the example declares only SDK >=3.0.0 and no Flutter floor.'
  fix: Pin the compatible material_ui range, refresh the example lockfile, and align example SDK/environment
    metadata with the dependency's real minimums.
  resolution: 'Исправлено в `1cff705`: `material_ui` is pinned to `^1.14.0`, the lock resolves 1.14.0,
    and example metadata declares Dart `>=3.13.0 <4.0.0` / Flutter `>=3.47.0 <4.0.0`.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/flutter_image_converter/test/list_int_test.dart
    line: 1
  claim: 'Two test suites are not discovered by the test runner because their filenames do not end in
    `_test.dart`: `test/list_int.dart` and `test/uint8_list.dart`. The green `+25` run therefore silently
    excludes all `List<int>` and direct `Uint8List` conversion coverage. Copying them to temporary `_test.dart`
    names shows ten additional tests that should have run.'
  fix: Rename both files to `_test.dart`, run the expanded suite, and keep the discovery invariant visible
    in verification output.
  resolution: 'Исправлено в `1cff705`: both suites are renamed and discovered by the normal runner. The
    suite grew from the misleading green 25 tests to 42 tests, all passing.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/flutter_image_converter/test/helpers/check_image.dart
    line: 10
  claim: Existing conversion assertions compare dimensions/byte counts/channel counts but not pixel content
    or encoded output format. BMP conversion members, malformed byte input, and ImageProvider failure
    paths have no durable coverage. Shape-only tests can pass while image data is corrupted or conversion
    output format is wrong.
  fix: Strengthen regression coverage with representative pixel equality or checksums, PNG/BMP signature
    verification, malformed-input failure tests, and provider-error tests; avoid broad golden-image infrastructure.
  resolution: 'Исправлено в `1cff705`: added exact pixel comparison helpers and representative pixel tests,
    PNG/BMP signature and decode checks, malformed byte coverage, provider codec-error coverage, and listener-lifecycle
    coverage.'
- id: OBS-E-3
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/flutter_image_converter/example/lib/main.dart
    line: 47
  claim: The example documentation and package skill tell consumers to handle loading failures, but the
    example's FutureBuilders ignore `snapshot.error` and render a permanent blank SizedBox on failure.
    The demo therefore teaches the opposite failure behavior from the documented contract.
  fix: Add a small shared error/loading builder in the example so failed conversions render visible error
    text while pending conversions render a deliberate loading state.
  resolution: 'Исправлено в `1cff705`: asynchronous demo rows now share a deliberate loading/error/success
    builder; the example README documents those states. `flutter analyze --fatal-infos --fatal-warnings`
    in `example` passes with no issues.'
diffRange: products/flutter_image_converter:6e7d75b8b203abb22307abeabf70cb15e7f91a0f...HEAD
candidateSha: 1cff7058764011a3ccb484d079038d01a7d0d29c
filesReviewed:
- products/flutter_image_converter/lib/src/extensions/image_provider.dart
- products/flutter_image_converter/lib/src/extensions/uint8_list.dart
- products/flutter_image_converter/doc/conversions.md
- products/flutter_image_converter/example/pubspec.yaml
- products/flutter_image_converter/test/list_int_test.dart
- products/flutter_image_converter/test/helpers/check_image.dart
- products/flutter_image_converter/example/lib/main.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/flutter_image_converter/lib/src/extensions/image_provider.dart
- products/flutter_image_converter/lib/src/extensions/uint8_list.dart
- products/flutter_image_converter/doc/conversions.md
- products/flutter_image_converter/example/pubspec.yaml
- products/flutter_image_converter/test/list_int_test.dart
- products/flutter_image_converter/test/helpers/check_image.dart
- products/flutter_image_converter/example/lib/main.dart
---

# Corrected Verification Review: products/flutter_image_converter

This is a create-only schema correction for `review-2026-12-15-01-30-products-flutter-image-converter-fix-verification.md` (`REVIEW-CODE-2026-12-15-10`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `1cff705`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-01-18-products-flutter-image-converter.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-01-18-products-flutter-image-converter.md` (`REVIEW-CODE-2026-12-15-09`)
- Legacy verification: `review-2026-12-15-01-30-products-flutter-image-converter-fix-verification.md` (`REVIEW-CODE-2026-12-15-10`)
- Corrected review: `REVIEW-CODE-2026-12-15-45`
- Candidate SHA: `1cff7058764011a3ccb484d079038d01a7d0d29c`
