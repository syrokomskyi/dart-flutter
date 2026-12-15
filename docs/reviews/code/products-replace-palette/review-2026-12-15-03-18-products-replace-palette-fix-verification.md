---
reviewId: REVIEW-CODE-2026-12-15-19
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
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 15
    claim: >-
      `Dresser.dress` assumed uint8 channel storage even though `package:image` supports wider, narrower, signed, floating-point, grayscale, and indexed-palette representations. High uint16 channel values were written back as nearly black, indexed pixel indices were overwritten as if they were color channels, and grayscale sources could not represent RGB palette output.
    fix: >-
      Use normalized channel access for source pixels, write output in the source channel scale, recolor indexed images through palette entries without touching pixel indices, promote grayscale images to RGB/RGBA before applying an RGB palette, and cover these representations with deterministic regression tests.
    resolution: >-
      Resolved in `8289732 fix: restore palette conversion contracts`: non-palette pixels are read through normalized channel accessors and written through normalized setters; indexed palettes are recolored entry-by-entry while pixel indices remain unchanged; grayscale frames are converted in place to RGB/RGBA before dressing. Red-first evidence: indexed index 0 became 255, a dark uint16 pixel became 255 instead of remaining below 100, and a grayscale image remained one-channel. Focused and full regression tests now pass.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 85
    claim: >-
      `dressBytes` force-unwrapped `decodeImage(source)!`, so undecodable bytes failed with an incidental null-check error rather than a deliberate malformed-input contract.
    fix: >-
      Throw `FormatException` when the `image` package cannot decode input bytes and cover the exact exception type asynchronously.
    resolution: >-
      Resolved in `8289732`: undecodable bytes now throw `FormatException('Unsupported or corrupted image bytes.')`. Red-first evidence was `_TypeError: Null check operator used on a null value`; the exact-exception regression test now passes.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: products/replace_palette/lib/src/dresser.dart
      line: 93
    claim: >-
      `dressFile` used synchronous file I/O inside an async API intended to keep Flutter UI responsive.
    fix: >-
      Use asynchronous file reading before decoding and dressing.
    resolution: >-
      Resolved in `8289732`: `dressFile` awaits `File.readAsBytes()` and no longer blocks the event loop during input loading.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/replace_palette/test/dresser_test.dart
      line: 11
    claim: >-
      The only test wrote output PNGs without assertions, so incorrect colors, indexed-image corruption, malformed-input behavior, alpha loss, and multi-frame regressions could not fail the suite.
    fix: >-
      Turn existing deterministic outputs into golden comparisons and add small in-memory tests for nearest-color mapping, alpha preservation, indexed palettes, multi-frame inputs, grayscale promotion, non-8-bit scaling, mutation identity, and malformed bytes.
    resolution: >-
      Resolved in `8289732`: the suite now has eight tests. Seven real-palette transformations are compared pixel-by-pixel against the existing deterministic PNG artifacts instead of blindly rewriting them, and six contract tests exercise the previously untested behaviors. Final result: `+8: All tests passed!`.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/replace_palette/lib/src/detector.dart
      line: 1
    claim: >-
      `Detector` and three exported extension files were empty placeholders that confused the source and generated API surface while providing no behavior.
    fix: >-
      Remove the dead placeholders and their part declarations, or implement them deliberately.
    resolution: >-
      Resolved in `8289732`: the empty detector and extension files were removed from the git-tracked source tree, and `replace_palette.dart` now exposes only the operative `Dresser` implementation. The removal is reversible through git history.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/replace_palette/example/main.dart
      line: 20
    claim: >-
      The example misreported its output folder and contained an uncalled placeholder referencing missing assets; README did not state mutation, alpha, malformed-input, grayscale, or indexed-image contracts.
    fix: >-
      Correct the example output message, remove the non-runnable placeholder, and document the behavioral contracts accurately.
    resolution: >-
      Resolved in `8289732`: the example now reports `_output`, the missing-asset placeholder is gone, and README documents in-place mutation, alpha preservation, `FormatException` on undecodable bytes, normalized channel conversion, grayscale promotion, indexed-palette behavior, and multi-frame processing. An isolated copy of the example ran successfully and printed the corrected message.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/replace_palette/pubspec.lock
      line: 460
    claim: >-
      The lockfile pinned upgradable transitive `wfile` 0.5.5, and CI used non-fatal analysis despite a clean strict local gate.
    fix: >-
      Refresh the compatible lockfile entry and make CI analysis fatal for infos and warnings.
    resolution: >-
      Resolved in `8289732`: `wfile` is locked at 0.5.6, `dart pub outdated` reports `Found no outdated packages`, and CI runs `dart analyze --fatal-infos --fatal-warnings`.
diffRange: products/replace_palette:a4b6d4224780c1d306e47f65491bc2e5bff7929e...8289732cb6566453ef936e532bf2d1e658afec8b
candidateSha: 8289732cb6566453ef936e532bf2d1e658afec8b
filesReviewed:
  - products/replace_palette/.github/workflows/dart-ci.yml
  - products/replace_palette/CHANGELOG.md
  - products/replace_palette/README.md
  - products/replace_palette/example/main.dart
  - products/replace_palette/lib/replace_palette.dart
  - products/replace_palette/lib/src/dresser.dart
  - products/replace_palette/lib/src/detector.dart
  - products/replace_palette/lib/src/extensions/bytes.dart
  - products/replace_palette/lib/src/extensions/file.dart
  - products/replace_palette/lib/src/extensions/image.dart
  - products/replace_palette/pubspec.lock
  - products/replace_palette/test/dresser_test.dart
  - products/replace_palette/test/utils.dart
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

# Code review: products/replace_palette fix verification

## Verdict: Approved (blockLevel: pass)

All seven open findings from the replace_palette audit report at `docs/reviews/code/products-replace-palette/review-2026-12-15-02-40-products-replace-palette.md` are resolved in product commit `8289732 fix: restore palette conversion contracts`. No open code findings remain on candidate SHA `8289732cb6566453ef936e532bf2d1e658afec8b`.

Note on evidence identity: while this pass was running, the control plane gained parallel publish_tools reports. That parallel work already consumed `REVIEW-CODE-2026-12-15-17` and `-18`; this verification therefore uses `-19` and cites the replace_palette audit by path rather than relying on numeric uniqueness. The original immutable audit report is not edited.

## Red-first evidence

Before source edits, deterministic regression tests failed for the exact defects:

- Indexed palette: expected pixel index `<0>`, actual `<255>` — direct channel writes corrupted palette indices.
- uint16 dark input: expected channel `<100`, actual `<255>` — input scaling and output channel scaling were both wrong.
- Undecodable bytes: expected `FormatException`, actual `_TypeError: Null check operator used on a null value` from `decodeImage(source)!`.
- Grayscale input: expected promotion to at least 3 channels, actual 1 channel — grayscale storage could not represent RGB palette output.

The focused post-fix runs for these tests passed before the full suite was run.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — exit 0, `0 changed`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+8: All tests passed!`.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`.
- `dart pub publish --dry-run` in a copy excluding `.git`/`.dart_tool` — exit 0, `Package has 0 warnings`. A direct in-tree dry-run had only the expected dirty-git warning because verification ran before the product commit; the clean-copy result is the meaningful package-validation evidence.
- Example smoke in an isolated copy: `dart pub get`, then `cd example && dart main.dart` — exit 0, printed `Files created in the _output folder`.
- Product working tree after commit `8289732` — clean apart from being ahead of `origin/master` by the local product commit.

## Axis A — structural correctness

Channel conversion is now representation-aware. The implementation preserves alpha, handles indexed images through palette entries, promotes grayscale storage when RGB output requires it, and throws a deliberate exception for malformed bytes. File input is asynchronous.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis remains skipped rather than treated as a defect.

## Axis C — ecosystem fit

No new dependency was added. The only lockfile movement is the compatible `wfile` 0.5.5 to 0.5.6 refresh. The public API becomes smaller only by removing empty extensions with no members and a detector that was not included in the library part graph.

## Axis D — forward-only compliance

Malformed input now fails deliberately. Dead placeholders were removed rather than wrapped in compatibility shims. No legacy fallback was introduced.

## Axis E — agent-facing clarity

Tests now encode the package's real contracts. README, CHANGELOG, CI, and example output agree with implementation behavior.

## Axis F — pragmatism

The patch remains local and small: one implementation file, focused tests, documentation, CI, and lockfile hygiene. No redesign of palette distance or encoding was introduced.

## Axis G — blind spots

The prior blind spot is materially reduced: exact pixel outcomes, indexed palettes, alpha, animation, grayscale, uint16 scaling, malformed bytes, mutation identity, and seven real-palette golden transformations are now covered. Remaining untested exotic combinations (for example unusual signed/float indexed palettes) are not warnings because the core normalized channel path is now representation-aware and deterministic coverage covers the supported common families.

## Axis H — breaking-point conclusion

No open warning or observation-level code findings remain. Publish validation is zero-warning in a clean package copy.

## Specification fit

The implementation now fits the README claim much more closely: any image representation decoded by `package:image` is either preserved where RGB output is representable or deliberately promoted from grayscale to RGB/RGBA when promotion is required. Animated inputs are processed frame by frame.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | No new fleet-level invariant; existing review-evidence discipline already covers the parallel-ID lesson |
| README | Already updated | Mutation, alpha, malformed-input, channel-format, grayscale, indexed-image, and animation contracts documented |
| CHANGELOG | Already updated | User-visible corrections recorded under Unreleased |
| Compass XML | No | Compass headers are not used in this product |
| architecture-dna.md | No | Product-local representation handling does not establish a new fleet invariant |
| Templates | No | Product-local correction |
| Generated artifacts | No further action | Existing `_output` PNGs are now used as golden expectations rather than blindly regenerated |

## Questions for the author

No blocking questions.
