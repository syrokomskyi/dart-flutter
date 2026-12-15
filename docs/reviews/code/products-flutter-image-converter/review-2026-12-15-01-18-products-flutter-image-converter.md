---
reviewId: REVIEW-CODE-2026-12-15-09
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
      path: products/flutter_image_converter/lib/src/extensions/image_provider.dart
      line: 8
    claim: >-
      `ImageProvider.uiImage` installs an `ImageStreamListener` without an error callback and never removes it. A decoding/provider failure therefore never completes the returned future: a probe with `MemoryImage([1,2,3])` timed out with `TimeoutException after 0:00:00.500000: Future not completed` instead of completing with the codec error. For cached providers the abandoned listener can also accumulate on the cached image stream across repeated conversions. The implementation additionally uses `Completer<dynamic>` and an unchecked cast rather than the type-safe image API.
    fix: >-
      Keep the resolved stream and listener in locals, use a typed completer, complete either with the first image or with the provider error/stack, and remove the listener on both success and failure. Add regression tests for invalid bytes and listener removal/single completion behavior where practical.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/flutter_image_converter/lib/src/extensions/uint8_list.dart
      line: 11
    claim: >-
      Malformed byte input is reported as a generic `Exception` (`Decoder for image not found.`), and the decode-failure message contains a typo (`Can't decoded`). Bytes are external data, so callers need a stable malformed-input exception type rather than an untyped implementation artifact. The new regression test fails because the thrown value is not a `FormatException`.
    fix: >-
      Throw `FormatException` with accurate messages for undetectable/undecodable image bytes and cover both paths where practical.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/flutter_image_converter/docs/conversions.md
      line: 1
    claim: >-
      `dart pub publish --dry-run` on the clean candidate exits 65 with exactly one warning: the top-level `docs` directory violates the package-layout convention and must be named `doc`. This contradicts the zero-warning publishing bar. The directory is referenced by README, the package skill, and the conversion-map SVG/WebP, so the rename must keep documentation and generated visual assets consistent.
    fix: >-
      Rename `docs/` to `doc/`, update all textual links/references, regenerate or refresh the conversion-map WebP from the edited SVG, and re-run publish dry-run after the product commit to prove zero warnings.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/flutter_image_converter/example/pubspec.yaml
      line: 22
    claim: >-
      The example depends on `material_ui: any`, giving up version-compatibility discipline. Its lock already resolves material_ui 1.13.0 even though 1.14.0 is available, while that dependency line requires Dart >=3.13/Flutter >=3.47 although the example declares only SDK >=3.0.0 and no Flutter floor.
    fix: >-
      Pin the compatible material_ui range, refresh the example lockfile, and align example SDK/environment metadata with the dependency's real minimums.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/flutter_image_converter/test/list_int.dart
      line: 1
    claim: >-
      Two test suites are not discovered by the test runner because their filenames do not end in `_test.dart`: `test/list_int.dart` and `test/uint8_list.dart`. The green `+25` run therefore silently excludes all `List<int>` and direct `Uint8List` conversion coverage. Copying them to temporary `_test.dart` names shows ten additional tests that should have run.
    fix: >-
      Rename both files to `_test.dart`, run the expanded suite, and keep the discovery invariant visible in verification output.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/flutter_image_converter/test/helpers/check_image.dart
      line: 7
    claim: >-
      Existing conversion assertions compare dimensions/byte counts/channel counts but not pixel content or encoded output format. BMP conversion members, malformed byte input, and ImageProvider failure paths have no durable coverage. Shape-only tests can pass while image data is corrupted or conversion output format is wrong.
    fix: >-
      Strengthen regression coverage with representative pixel equality or checksums, PNG/BMP signature verification, malformed-input failure tests, and provider-error tests; avoid broad golden-image infrastructure.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/flutter_image_converter/example/lib/main.dart
      line: 35
    claim: >-
      The example documentation and package skill tell consumers to handle loading failures, but the example's FutureBuilders ignore `snapshot.error` and render a permanent blank SizedBox on failure. The demo therefore teaches the opposite failure behavior from the documented contract.
    fix: >-
      Add a small shared error/loading builder in the example so failed conversions render visible error text while pending conversions render a deliberate loading state.
diffRange: products/flutter_image_converter:6e7d75b8b203abb22307abeabf70cb15e7f91a0f...HEAD
candidateSha: 6e7d75b8b203abb22307abeabf70cb15e7f91a0f
filesReviewed:
  - products/flutter_image_converter/pubspec.yaml
  - products/flutter_image_converter/pubspec.lock
  - products/flutter_image_converter/analysis_options.yaml
  - products/flutter_image_converter/README.md
  - products/flutter_image_converter/CHANGELOG.md
  - products/flutter_image_converter/docs/conversions.md
  - products/flutter_image_converter/skills/flutter-image-converter-image-conversion/SKILL.md
  - products/flutter_image_converter/lib/flutter_image_converter.dart
  - products/flutter_image_converter/lib/src/extensions/image_image.dart
  - products/flutter_image_converter/lib/src/extensions/image_provider.dart
  - products/flutter_image_converter/lib/src/extensions/list_int.dart
  - products/flutter_image_converter/lib/src/extensions/ui_image.dart
  - products/flutter_image_converter/lib/src/extensions/uint8_list.dart
  - products/flutter_image_converter/lib/src/extensions/widget_image.dart
  - products/flutter_image_converter/test/file_test.dart
  - products/flutter_image_converter/test/helpers/check_image.dart
  - products/flutter_image_converter/test/image_image_test.dart
  - products/flutter_image_converter/test/image_provider_test.dart
  - products/flutter_image_converter/test/list_int.dart
  - products/flutter_image_converter/test/ui_image_test.dart
  - products/flutter_image_converter/test/uint8_list.dart
  - products/flutter_image_converter/test/widget_image_test.dart
  - products/flutter_image_converter/example/pubspec.yaml
  - products/flutter_image_converter/example/pubspec.lock
  - products/flutter_image_converter/example/README.md
  - products/flutter_image_converter/example/lib/main.dart
  - products/flutter_image_converter/images/conversion-map.svg
contractSemantics: reviewed
contractImpactSurfaces:
  - products/flutter_image_converter/lib/src/extensions/image_provider.dart
  - products/flutter_image_converter/lib/src/extensions/uint8_list.dart
  - products/flutter_image_converter/docs/conversions.md
  - products/flutter_image_converter/example/pubspec.yaml
  - products/flutter_image_converter/example/lib/main.dart
  - products/flutter_image_converter/test/list_int.dart
  - products/flutter_image_converter/test/uint8_list.dart
  - products/flutter_image_converter/test/helpers/check_image.dart
  - products/flutter_image_converter/README.md
  - products/flutter_image_converter/CHANGELOG.md
---

# Code review: products/flutter_image_converter full-tree pass

## Verdict: Rejected (blockLevel: warning)

The static mechanical floor is green and the documentation is unusually complete, but the green test count is partly illusory because two suites are undiscovered. More importantly, provider errors can leave callers awaiting forever, and publish dry-run still has one packaging warning.

## Mechanical floor

- `flutter pub get`: success for root and example; only framework-pinned `material_color_utilities` has a newer unresolvable transitive release.
- `dart format --output=none --set-exit-if-changed .`: `Formatted 16 files (0 changed)`, exit 0.
- `flutter analyze --fatal-infos --fatal-warnings`: `No issues found!`, exit 0.
- `flutter test`: `+25: All tests passed!`, exit 0 — but see OBS-E-1; the runner discovers only five of seven suite files.
- `dart run skills_lint --skills-directory ./skills --published-skill-name --check-relative-paths`: valid, exit 0.
- `dart pub publish --dry-run`: exit 65 with 1 warning for top-level `docs/`; see OBS-C-1.
- Repository state before review: branch `master`, HEAD `6e7d75b8b203abb22307abeabf70cb15e7f91a0f`, clean tracked tree, 178 tracked files.

## Axis A — structural correctness

OBS-A-1 and OBS-A-2. The provider conversion boundary violates basic future/error resource semantics, while malformed byte input lacks a stable typed failure contract.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment is skipped for this pass.

## Axis C — ecosystem fit

OBS-C-1 and OBS-C-2. Publishing does not yet meet the zero-warning bar, and the example's dependency/environment metadata is looser than fleet discipline.

## Axis D — forward-only compliance

The right correction is to complete provider conversions with their real error and update package layout/links canonically. No compatibility shim is needed for internal implementation details.

## Axis E — agent clarity

OBS-E-1 through OBS-E-3. Test discovery, executable assertions, and the example's failure behavior do not currently match the otherwise strong documentation.

## Axis F — pragmatism

The required tests are small and deterministic: malformed memory bytes, format signatures, pixel equality, and renamed discovery suites. No network or device harness is required.

## Axis G — blind spots

Before this review there was no discovered coverage for `List<int>`/direct `Uint8List` suites in normal runs, no durable ImageProvider error-path test, no listener-detach evidence, no BMP verification, and no pixel-content comparison.

## Axis H — breaking-point conclusion

The current SHA requires a fix pass before approval. The defects are bounded and local.

## Specification fit

The repository does not yet satisfy its own zero-warning/publishing and failure-handling documentation contracts, even though ordinary happy-path conversions pass.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model unchanged |
| README | Yes | Update conversion-reference links after `doc/` rename and record corrected example behavior if needed |
| CHANGELOG | Yes | Add an Unreleased entry for provider-error, packaging, test-discovery, and example corrections |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | No | Product-local correction |
| Generated artifacts | Yes | Refresh conversion-map WebP if its rendered `docs/conversions.md` text remains after the rename |

## Questions for the author

No blocking questions.
