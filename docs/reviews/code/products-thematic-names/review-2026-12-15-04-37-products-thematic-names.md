---
reviewId: REVIEW-CODE-2026-12-15-22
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
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 107
    claim: >-
      The public `Names` constructor relies on asserts for non-empty title/data and stores the caller-owned mutable set directly. In normal execution an empty title is accepted, empty data later fails with an incidental null type cast, clearing the input set after construction drops `count` to zero, and duplicate titles can enter a custom theme even though the package contract promises unique names.
    fix: >-
      Validate constructor input unconditionally: reject empty titles, empty data, and duplicate titles with `ArgumentError`; copy the supplied set into private iteration storage so later caller mutation cannot corrupt the stream. Cover each regression directly.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 7
    claim: >-
      Public arguments fail incidentally or silently: `languageCode: SupportedLanguage.undefined` hits a force-unwrapped map lookup and throws `_TypeError: Null check operator used on a null value`, while `skip(-1)` silently does nothing even though a negative count is meaningless.
    fix: >-
      Validate supported language codes before lookup and reject negative skip counts with `ArgumentError`; keep zero skip as an explicit no-op. Add exact-exception regression tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 156
    claim: >-
      Iteration state is both exposed and read-corrupting. `it` is a public mutable iterator, so consumers can replace the stream state (a probe made `next` return an injected title). Separately `current` catches iterator misuse and advances the iterator on first read: after `current` returns `Aether`, the first `next` returns `Aetheria`, so a read changes the sequence and contradicts the documented first-`next` output.
    fix: >-
      Hide iteration state behind private index-based storage, remove the public mutable iterator, and make `current` non-consuming while preserving the contract that the first `next` returns the first name. Pin the sequence with regression tests.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/thematic_names/test/names_principles_test.dart
      line: 133
    claim: >-
      The principles suite contains a stillborn oracle: `name.length < 2 && name.length > 120` can never be true, so the documented 2..120 length invariant is not tested. The suite also proves only that each theme has 1000 records, not 1000 unique titles, even though README claims unique names and a differing synopsis would make duplicate titles survive the record-set count.
    fix: >-
      Correct the length predicate to a range violation (`< 2 || > 120`), add direct boundary oracle tests for the checker, and assert unique-title count in addition to record count for every curated theme.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/thematic_names/example/main.dart
      line: 12
    claim: >-
      The example writes `all_names.txt` into the caller's working directory; running it from the package checkout created a 15,294 byte untracked repository-root file. Example documentation explicitly teaches that root-dirtying behavior.
    fix: >-
      Write generated output under ignored `_output`, create the directory deliberately, and synchronize the example documentation plus its Fresher overlay input.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 141
    claim: >-
      `dart doc --dry-run` reports two warnings: unresolved references `[names_principles_test.dart]` and `[randomizeOnConstruct]`; the second also names a parameter that does not exist. CI still runs non-fatal `dart analyze`, so docs/test hygiene can regress without a failing gate even though strict local analysis is clean.
    fix: >-
      Rephrase both doc comments without unresolved link syntax, correct the option name, document validation/current semantics accurately, synchronize generated README inputs, and make CI analysis fatal for infos and warnings through the template-owned workflow path.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/thematic_names/pubspec.yaml
      line: 24
    claim: >-
      `json_annotation` is declared as a dev dependency but appears only in `pubspec.yaml`; there is no generated JSON code or test use. This is dependency noise in a package whose README promises dependency-free operation.
    fix: >-
      Remove the unused dev dependency and refresh the lockfile with ordinary package-manager commands.
diffRange: products/thematic_names:160104e079acfe0e8f4c5bdd5b3fb9e7de6dd62a
candidateSha: 160104e079acfe0e8f4c5bdd5b3fb9e7de6dd62a
filesReviewed:
  - products/thematic_names/README.md
  - products/thematic_names/CHANGELOG.md
  - products/thematic_names/pubspec.yaml
  - products/thematic_names/pubspec.lock
  - products/thematic_names/analysis_options.yaml
  - products/thematic_names/.github/workflows/dart-ci.yml
  - products/thematic_names/lib/thematic_names.dart
  - products/thematic_names/lib/src/names/name_r.dart
  - products/thematic_names/lib/src/names/names.dart
  - products/thematic_names/lib/src/names/supported_language.dart
  - products/thematic_names/lib/src/names/agis/en.dart
  - products/thematic_names/lib/src/names/bakeries/en.dart
  - products/thematic_names/lib/src/names/fantasy_countries/en.dart
  - products/thematic_names/lib/src/names/planets/en.dart
  - products/thematic_names/lib/src/names/stars/en.dart
  - products/thematic_names/lib/src/names/volcanos/en.dart
  - products/thematic_names/test/helpers/string_ext.dart
  - products/thematic_names/test/names_principles_test.dart
  - products/thematic_names/test/names_test.dart
  - products/thematic_names/example/main.dart
  - products/thematic_names/example/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/thematic_names/lib/src/names/names.dart
  - products/thematic_names/lib/src/names/supported_language.dart
  - products/thematic_names/test/names_principles_test.dart
  - products/thematic_names/test/names_test.dart
  - products/thematic_names/example/main.dart
  - products/thematic_names/example/README.md
  - products/thematic_names/README.md
  - products/thematic_names/CHANGELOG.md
  - products/thematic_names/pubspec.yaml
  - products/thematic_names/.github/workflows/dart-ci.yml
---

# Code review: products/thematic_names

## Verdict: Needs revision (blockLevel: warning)

The mechanical analyzer/test/publish floor is mostly green, but semantic inspection finds input-validation, iterator-state, test-oracle, documentation, and example hygiene defects. `dart doc` is not zero-warning, and some of the tests that supposedly pin the README principles cannot fail for the violations they describe.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — exit 0, 20 files, 0 changed.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+15: All tests passed!`.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart doc --dry-run` — exit 0 but `Found 2 warnings and 0 errors`.
- `dart pub publish --dry-run` in a clean copy — exit 0, `Package has 0 warnings`, compressed archive about 338 KB.
- Data probe across all six themes — exactly 1000 records and 1000 unique titles per theme today, no duplicate titles, no length violations, no empty non-null synopses.
- Contract probes — undefined language produces a null-check `_TypeError`; empty constructor data produces a null cast on `next`; external mutation can drop count to zero; replacing public `it` injects stream state; reading `current` before `next` consumes the first name.
- Git status before review — clean on `master` at candidate SHA.

## Axis A — structural correctness

OBS-A-1 through OBS-A-3. Constructor and argument misuse is not deliberate, internal iteration state is public, and `current` is not a stable read. The core stream logic is small enough to repair without redesigning the data model.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

The runtime package is genuinely dependency-free and small. The only dependency issue is unused dev dependency noise. Fresher ownership matters because README, example README, and CI workflow are generated/template-owned surfaces.

## Axis D — forward-only compliance

Invalid input should fail deliberately, and accidental public mutation seams should be removed rather than preserved behind compatibility glue. The iterator member is undocumented and test coverage does not depend on it.

## Axis E — agent clarity

OBS-E-1 through OBS-E-4. Test names/oracles, example output behavior, documentation references, and dependency declarations currently mislead agents or fail the explicit zero-warning requirement.

## Axis F — pragmatism

The fixes are local: validation, a private index-based iterator, corrected test predicates, output-path and documentation corrections, strict CI, and dependency cleanup. No data regeneration or redesign of the curated lists is required.

## Axis G — blind spots

There is no test for constructor input validation, unsupported language behavior, negative skip, external data mutation, non-consuming `current`, unique titles, or the boundary behavior of the length oracle. The live data is clean today; the missing tests are what allow future corruption.

## Axis H — breaking-point conclusion

Four findings are warning-level because they affect API correctness confidence or the explicit zero-warning gate; three are observation-level hygiene issues. Publish dry-run is zero-warning, but the product is not semantically clean.

## Specification fit

The implementation mostly fits the high-level endless-stream README, but not its first-name determinism once `current` is read, unique-name guarantee for custom input, validation expectations, or zero-warning documentation standard.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Yes | Validation, current/iteration semantics, skip behavior, and verification truth need correction through Fresher inputs |
| CHANGELOG | Yes | User-visible API/input corrections and hygiene fixes need Unreleased entries |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant established |
| Templates | Yes | README, example README, and workflow changes must be synchronized into `products/dart_flutter_fresher` |
| Generated artifacts | Yes | Example-generated output should go to ignored `_output` |

## Questions for the author

No blocking questions. The first-`next` contract is anchored by the README examples; `current` is therefore treated as a non-consuming read rather than an operation that may alter the stream.
