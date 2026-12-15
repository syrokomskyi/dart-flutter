---
reviewId: REVIEW-CODE-2026-12-15-17
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: changes-requested
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 15
    claim: >-
      `Dresser.dress` assumes every image channel is already in the 0..255 uint8 range. `package:image` explicitly supports uint1/2/4/8/16/32, signed integers, and floating-point formats with normalized channel accessors. For a uint16 mid-gray value such as 40000, the current `toInt()` + `int24` path effectively keeps only low bits for distance/cache behavior and therefore selects black instead of white for a black/white palette; even when the correct palette color is selected, writing `255` back into a uint16 pixel represents nearly black rather than white. The README claims any format decoded by `package:image` can be recolored.
    fix: >-
      Use normalized channel accessors when reading source pixels and normalized channel setters when writing palette colors, preserving the source image format. Add a deterministic uint16 regression test that proves mid/high gray maps to the correct palette endpoint at full channel scale.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 44
    claim: >-
      `dressBytes` force-unwraps `decodeImage(source)!`. Undecodable bytes therefore fail with an incidental null-check error rather than a deliberate image-format error contract, making failures hard for callers to distinguish from programmer bugs.
    fix: >-
      Treat undecodable bytes as malformed input and throw `FormatException` with a useful message before dressing. Cover the exact exception type in an async regression test.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 49
    claim: >-
      `dressFile` performs synchronous file I/O inside an async API whose implementation comments explicitly care about keeping Flutter UI responsive. Reading a large source image can block the event loop before the first yield.
    fix: >-
      Use asynchronous file reading. This is a small contract correction; no network or external service is involved.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/replace_palette/test/dresser_test.dart
      line: 18
    claim: >-
      The only test writes seven output PNGs but has no assertion at all. It cannot fail for incorrect nearest-color selection, channel corruption, missing output palette membership, mutation regressions, or malformed-input behavior. It also writes into the repository `_output` tree as a side effect rather than treating those files as golden expectations. Small deterministic unit coverage for palette mapping, alpha preservation, and multi-frame behavior is absent.
    fix: >-
      Convert the existing deterministic outputs into assertions/golden comparisons instead of blind writes, and add small in-memory unit tests for exact palette mapping, non-8-bit channel scaling, alpha preservation, multi-frame processing, and malformed bytes.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/replace_palette/lib/src/detector.dart
      line: 1
    claim: >-
      `Detector` has been an empty placeholder since the initial commit and is not even included as a part in `replace_palette.dart`; the three exported extension files are likewise empty placeholders. This dead surface confuses readers and generated API documentation while providing no behavior.
    fix: >-
      Remove the dead detector/extensions and their part declarations, or implement them deliberately. Removal is preferable here because the implemented API already centers on `Dresser` and the placeholder extensions have no members to preserve.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/replace_palette/example/main.dart
      line: 20
    claim: >-
      The example reports that files are created in the `example` folder while actually writing to repository-root `_output`; `dressExample` is an uncalled placeholder referencing missing `my_palette.json` and `my_image.webp` assets. README also does not state the important mutation/alpha contracts of `dress`.
    fix: >-
      Correct the example output message, remove or rewrite the non-runnable placeholder as documentation, and document that `dress` mutates and returns the supplied image, preserves alpha, and recolors RGB channels.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/replace_palette/pubspec.lock
      line: 460
    claim: >-
      The lockfile pins transitive `wfile` 0.5.5 although 0.5.6 is upgradable within constraints; `dart pub get`/publish resolution prints newer-version noise. CI also runs plain `dart analyze` rather than fatal-info/fatal-warning analysis even though the stricter local gate is clean.
    fix: >-
      Refresh the lockfile with the compatible dependency upgrade and make CI analysis fatal for infos and warnings.
diffRange: products/replace_palette:a4b6d4224780c1d306e47f65491bc2e5bff7929e
candidateSha: a4b6d4224780c1d306e47f65491bc2e5bff7929e
filesReviewed:
  - products/replace_palette/README.md
  - products/replace_palette/CHANGELOG.md
  - products/replace_palette/pubspec.yaml
  - products/replace_palette/pubspec.lock
  - products/replace_palette/analysis_options.yaml
  - products/replace_palette/dart_test.yaml
  - products/replace_palette/.github/workflows/dart-ci.yml
  - products/replace_palette/lib/replace_palette.dart
  - products/replace_palette/lib/src/detector.dart
  - products/replace_palette/lib/src/dresser.dart
  - products/replace_palette/lib/src/extensions/bytes.dart
  - products/replace_palette/lib/src/extensions/file.dart
  - products/replace_palette/lib/src/extensions/image.dart
  - products/replace_palette/test/dresser_test.dart
  - products/replace_palette/test/utils.dart
  - products/replace_palette/example/main.dart
  - products/replace_palette/example/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/replace_palette/lib/replace_palette.dart
  - products/replace_palette/lib/src/dresser.dart
  - products/replace_palette/test/dresser_test.dart
  - products/replace_palette/test/utils.dart
  - products/replace_palette/example/main.dart
  - products/replace_palette/README.md
  - products/replace_palette/CHANGELOG.md
  - products/replace_palette/pubspec.lock
  - products/replace_palette/.github/workflows/dart-ci.yml
---

# Code review: products/replace_palette

## Verdict: Changes requested (blockLevel: warning)

The mechanical floor appears green: formatting and strict analysis are clean, the single heavy test passes, and publish dry-run reports zero warnings. Semantic inspection shows that the green test is assertion-free, while the core color conversion is incorrect for non-8-bit image formats supported by `package:image`. Malformed bytes also fail through an incidental null assertion rather than a deliberate input contract.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — 0 changed, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — one test passed after processing seven palettes, but that test contains no assertions.
- `dart pub outdated` — direct/dev dependencies current; transitive `wfile` 0.5.5 can upgrade to 0.5.6.
- `dart pub publish --dry-run` — `Package has 0 warnings`, exit 0; dependency resolution notes the stale locked `wfile` version.
- Git status before review — clean on `master` at candidate SHA.

## Axis A — structural correctness

OBS-A-1 is the most important product defect: palette distance and output writes are format-unsafe for non-uint8 images. OBS-A-2 and OBS-A-3 concern input failure and event-loop behavior.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

The dependency shape is small and appropriate, but the stale transitive lock entry should be refreshed. No cross-product API break is required.

## Axis D — forward-only compliance

Malformed input should fail deliberately; no compatibility fallback should preserve null-check accidents. Dead placeholder APIs should be removed rather than wrapped.

## Axis E — agent clarity

OBS-E-1 through OBS-E-4. The current test suite gives false confidence, dead source placeholders mislead readers, and example text contradicts actual output locations.

## Axis F — pragmatism

The correct fix is small: normalized channel access, explicit decode validation, async file read, meaningful assertions, and documentation/CI hygiene. No redesign of palette distance or image encoding is needed.

## Axis G — blind spots

There is no coverage of exact pixel outcomes, non-8-bit images, malformed bytes, alpha preservation, multi-frame sources, or even comparison to the repository's existing output PNGs.

## Axis H — breaking-point conclusion

Two remarks are warning-level structural issues, one warning-level verification gap, and four observation-level clarity/hygiene issues. Publication mechanics are zero-warning, but behavioral confidence is not established.

## Specification fit

The implementation only partially fits the README claim that any image format decoded by `package:image` can be recolored. It is correct for common uint8 inputs but incorrect for wider-channel formats.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Yes | Mutation, alpha, malformed-input, and channel-format contracts need accurate documentation |
| CHANGELOG | Yes | User-visible behavior and test corrections need an Unreleased entry |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant established |
| Templates | No | Product-local correction |
| Generated artifacts | Yes | Existing `_output` PNGs should become asserted golden artifacts or be regenerated deliberately |

## Questions for the author

No blocking questions. Dead placeholder removal is treated as reversible source cleanup inside the git-tracked product, not as destruction of operator data.
