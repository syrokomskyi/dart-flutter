---
reviewId: REVIEW-CODE-2026-12-15-10
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: observation
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/flutter_image_converter/lib/src/extensions/image_provider.dart
      line: 8
    claim: >-
      `ImageProvider.uiImage` lacked an error callback, never detached its listener, and used an untyped completer/cast.
    fix: >-
      Исправлено в `1cff705 fix: restore image conversion error contracts`: the stream/listener are retained in locals, the completer is typed as `ui.Image`, errors complete the future with their original error/stack, and the listener detaches exactly once on success or failure. Red-first evidence: invalid bytes timed out (`Future not completed`) and the instrumented completer showed one missing removal; both regression tests now pass.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/flutter_image_converter/lib/src/extensions/uint8_list.dart
      line: 11
    claim: >-
      Undetectable/undecodable image bytes threw generic `Exception` values, one with a typo, rather than a stable malformed-input type.
    fix: >-
      Исправлено в `1cff705`: both malformed-input branches throw precise `FormatException`s. The red-first test failed with generic `_Exception`; it now passes.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: fixed
    location:
      path: products/flutter_image_converter/doc/conversions.md
      line: 1
    claim: >-
      The package used the non-conventional top-level `docs/` directory and publish dry-run exited with one warning.
    fix: >-
      Исправлено в `1cff705`: `docs/` is now `doc/`; README, package skill, conversion-map SVG, and the rendered conversion-map WebP were updated. Post-commit `dart pub publish --dry-run` ends with `Package has 0 warnings`, exit 0.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: fixed
    location:
      path: products/flutter_image_converter/example/pubspec.yaml
      line: 13
    claim: >-
      The example used `material_ui: any`, locked an older compatible version, and declared SDK bounds below the dependency's actual requirements.
    fix: >-
      Исправлено в `1cff705`: `material_ui` is pinned to `^1.14.0`, the lock resolves 1.14.0, and example metadata declares Dart `>=3.13.0 <4.0.0` / Flutter `>=3.47.0 <4.0.0`.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/flutter_image_converter/test/list_int_test.dart
      line: 1
    claim: >-
      `test/list_int.dart` and `test/uint8_list.dart` were not discovered because their names lacked the `_test.dart` suffix.
    fix: >-
      Исправлено в `1cff705`: both suites are renamed and discovered by the normal runner. The suite grew from the misleading green 25 tests to 42 tests, all passing.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/flutter_image_converter/test/helpers/check_image.dart
      line: 10
    claim: >-
      Coverage was shape-only in key paths and lacked BMP/format/malformed-input/provider-error assertions.
    fix: >-
      Исправлено в `1cff705`: added exact pixel comparison helpers and representative pixel tests, PNG/BMP signature and decode checks, malformed byte coverage, provider codec-error coverage, and listener-lifecycle coverage.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/flutter_image_converter/example/lib/main.dart
      line: 47
    claim: >-
      Example FutureBuilders ignored errors and rendered permanent blank states despite documentation instructing callers to handle failures.
    fix: >-
      Исправлено в `1cff705`: asynchronous demo rows now share a deliberate loading/error/success builder; the example README documents those states. `flutter analyze --fatal-infos --fatal-warnings` in `example` passes with no issues.
diffRange: products/flutter_image_converter:6e7d75b8b203abb22307abeabf70cb15e7f91a0f...1cff7058764011a3ccb484d079038d01a7d0d29c
candidateSha: 1cff7058764011a3ccb484d079038d01a7d0d29c
filesReviewed:
  - products/flutter_image_converter/CHANGELOG.md
  - products/flutter_image_converter/README.md
  - products/flutter_image_converter/doc/conversions.md
  - products/flutter_image_converter/example/README.md
  - products/flutter_image_converter/example/lib/main.dart
  - products/flutter_image_converter/example/pubspec.lock
  - products/flutter_image_converter/example/pubspec.yaml
  - products/flutter_image_converter/images/conversion-map.svg
  - products/flutter_image_converter/images/conversion-map.webp
  - products/flutter_image_converter/lib/src/extensions/image_provider.dart
  - products/flutter_image_converter/lib/src/extensions/uint8_list.dart
  - products/flutter_image_converter/skills/flutter-image-converter-image-conversion/SKILL.md
  - products/flutter_image_converter/test/helpers/check_image.dart
  - products/flutter_image_converter/test/image_image_test.dart
  - products/flutter_image_converter/test/image_provider_error_test.dart
  - products/flutter_image_converter/test/list_int_test.dart
  - products/flutter_image_converter/test/ui_image_test.dart
  - products/flutter_image_converter/test/uint8_list_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/flutter_image_converter/lib/src/extensions/image_provider.dart
  - products/flutter_image_converter/lib/src/extensions/uint8_list.dart
  - products/flutter_image_converter/doc/conversions.md
  - products/flutter_image_converter/example/pubspec.yaml
  - products/flutter_image_converter/example/lib/main.dart
  - products/flutter_image_converter/test/list_int_test.dart
  - products/flutter_image_converter/test/uint8_list_test.dart
  - products/flutter_image_converter/test/image_provider_error_test.dart
  - products/flutter_image_converter/README.md
  - products/flutter_image_converter/CHANGELOG.md
---

# Code review: products/flutter_image_converter fix verification

## Verdict: Approved (blockLevel: observation)

All open findings from `REVIEW-CODE-2026-12-15-09` are fixed in product commit `1cff705 fix: restore image conversion error contracts`. No open findings remain on candidate SHA `1cff7058764011a3ccb484d079038d01a7d0d29c`.

## Mechanical floor

- Red-first evidence was captured before source edits: invalid `MemoryImage` bytes timed out instead of completing, the instrumented stream showed a missing listener removal, and malformed bytes threw generic `_Exception` instead of `FormatException`.
- `dart format --output=none --set-exit-if-changed .`: `Formatted 17 files (0 changed)`, exit 0.
- `flutter analyze --fatal-infos --fatal-warnings` at package root: `No issues found!`, exit 0.
- `flutter test`: `+42: All tests passed!`, exit 0. The previously undiscovered `List<int>` and `Uint8List` suites are included.
- `flutter analyze --fatal-infos --fatal-warnings` in `example`: `No issues found!`, exit 0.
- `dart run skills_lint --skills-directory ./skills --published-skill-name --check-relative-paths`: skill valid, exit 0.
- Post-commit `dart pub publish --dry-run`: `Package has 0 warnings`, exit 0.
- `git diff --check` before commit: exit 0; `git status --short` after commit: empty.

## Axis A — structural correctness

Provider conversion now completes exactly once for success or failure and detaches listeners. Malformed byte input has a stable typed failure contract. Pixel, PNG, and BMP regression coverage passes.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment remains skipped.

## Axis C — ecosystem fit

The package now passes publish dry-run with zero warnings. Example dependency constraints and environment metadata are explicit and current.

## Axis D — forward-only compliance

The Pub-conventional `doc/` layout is now canonical, and provider errors propagate rather than preserving a silent-hang compatibility accident.

## Axis E — agent clarity

Documentation, package skill instructions, example behavior, and executable tests now agree: byte contracts, failure behavior, loading/error rendering, and verification expectations are visible.

## Axis F — pragmatism

The added coverage uses local bytes, an in-process memory provider, and a small instrumented image stream completer. No device, network, or golden-image harness was introduced.

## Axis G — blind spots

Normal test discovery now includes direct byte and `List<int>` conversions. Durable coverage exists for provider failure, listener detachment, malformed input, PNG/BMP signatures, and exact representative pixels. Full codec-matrix and platform-runtime coverage remains outside this pass by design.

## Axis H — breaking-point conclusion

No remarks remain. All available product gates, including zero-warning publish dry-run, are green on the candidate SHA.

## Specification fit

The repository now satisfies its documented conversion and error-handling contracts and its zero-warning package-quality bar.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model unchanged |
| README | Yes — updated | `doc/` links and error contracts corrected |
| CHANGELOG | Yes — updated | Fix pass recorded under `Unreleased` |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | No | Product-local correction |
| Generated artifacts | Yes — updated | Conversion-map SVG text edited and WebP regenerated at 960x540 |

## Questions for the author

No blocking questions.
