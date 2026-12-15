---
reviewId: REVIEW-CODE-2026-12-15-23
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
      path: products/thematic_names/lib/src/names/names.dart
      line: 107
    claim: >-
      The public `Names` constructor relies on asserts for non-empty title/data and stores the caller-owned mutable set directly. In normal execution an empty title is accepted, empty data later fails with an incidental null type cast, clearing the input set after construction drops `count` to zero, and duplicate titles can enter a custom theme even though the package contract promises unique names.
    fix: >-
      Validate constructor input unconditionally: reject empty titles, empty data, and duplicate titles with `ArgumentError`; copy the supplied set into private iteration storage so later caller mutation cannot corrupt the stream. Cover each regression directly.
    resolution: >-
      Resolved in product commit `6847fb4 fix: restore thematic name stream contracts`: constructor validation now rejects empty/blank theme titles, empty data, empty entry titles, and duplicate entry titles with `ArgumentError`; input is copied into private ordered storage before optional shuffling. Red-first evidence: the empty-title case threw `_AssertionError` rather than `ArgumentError`, the mutable-input regression dropped count from 2 to 0, and empty/duplicate input constructors did not throw the required error. The focused regression tests now pass.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 7
    claim: >-
      Public arguments fail incidentally or silently: `languageCode: SupportedLanguage.undefined` hits a force-unwrapped map lookup and throws `_TypeError: Null check operator used on a null value`, while `skip(-1)` silently does nothing even though a negative count is meaningless.
    fix: >-
      Validate supported language codes before lookup and reject negative skip counts with `ArgumentError`; keep zero skip as an explicit no-op. Add exact-exception regression tests.
    resolution: >-
      Resolved in `6847fb4`: localized factory construction validates language availability once before data lookup, and `skip` rejects negative counts while preserving zero as a no-op. Red-first evidence was `_TypeError: Null check operator used on a null value` for `SupportedLanguage.undefined` and a silent return for `skip(-1)`; exact-exception tests now pass.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 156
    claim: >-
      Iteration state is both exposed and read-corrupting. `it` is a public mutable iterator, so consumers can replace the stream state (a probe made `next` return an injected title). Separately `current` catches iterator misuse and advances the iterator on first read: after `current` returns `Aether`, the first `next` returns `Aetheria`, so a read changes the sequence and contradicts the documented first-`next` output.
    fix: >-
      Hide iteration state behind private index-based storage, remove the public mutable iterator, and make `current` non-consuming while preserving the contract that the first `next` returns the first name. Pin the sequence with regression tests.
    resolution: >-
      Resolved in `6847fb4`: iteration is private index-based state, the public mutable `it` member is gone, and `current` no longer advances the stream. Red-first evidence: reading `current` produced `Aether`, after which the first `next` incorrectly produced `Aetheria`; the new regression expects first `next == firstFromAll` and now passes. Loop-wrap tests still pass.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/thematic_names/test/names_principles_test.dart
      line: 133
    claim: >-
      The principles suite contains a stillborn oracle: `name.length < 2 && name.length > 120` can never be true, so the documented 2..120 length invariant is not tested. The suite also proves only that each theme has 1000 records, not 1000 unique titles, even though README claims unique names and a differing synopsis would make duplicate titles survive the record-set count.
    fix: >-
      Correct the length predicate to a range violation (`< 2 || > 120`), add direct boundary oracle tests for the checker, and assert unique-title count in addition to record count for every curated theme.
    resolution: >-
      Resolved in `6847fb4`: the predicate is now `< 2 || > 120`, the helper is renamed to the documented 120-character boundary, direct boundary tests prove the oracle can fail, and every bundled theme must have both 1000 records and 1000 unique titles. Red-first evidence: the direct boundary test expected `false` for a one-character and a 121-character title but the old oracle returned `true`.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/thematic_names/example/main.dart
      line: 12
    claim: >-
      The example writes `all_names.txt` into the caller's working directory; running it from the package checkout created a 15,294 byte untracked repository-root file. Example documentation explicitly teaches that root-dirtying behavior.
    fix: >-
      Write generated output under ignored `_output`, create the directory deliberately, and synchronize the example documentation plus its Fresher overlay input.
    resolution: >-
      Resolved in `6847fb4`: the example writes `_output/all_names.txt`, creates the directory recursively, uses `stdout` rather than print suppression, and the example README/Fresher overlay describe the real path. Post-fix smoke exited 0, printed ``All names written to `_output/all_names.txt`.`` plus four names, produced a 15,294 byte output file, and left no root `all_names.txt`.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/thematic_names/lib/src/names/names.dart
      line: 141
    claim: >-
      `dart doc --dry-run` reports two warnings: unresolved references `[names_principles_test.dart]` and `[randomizeOnConstruct]`; the second also names a parameter that does not exist. CI still runs non-fatal `dart analyze`, so docs/test hygiene can regress without a failing gate even though strict local analysis is clean.
    fix: >-
      Rephrase both doc comments without unresolved link syntax, correct the option name, document validation/current semantics accurately, synchronize generated README inputs, and make CI analysis fatal for infos and warnings through the template-owned workflow path.
    resolution: >-
      Resolved in `6847fb4`: API comments now reference real parameters and plain prose, validation/current/skip semantics are documented, `dart doc --dry-run` reports `Found 0 warnings and 0 errors`, and the template-owned workflow runs `dart analyze --fatal-infos --fatal-warnings`. README inputs, verification notes, example README, and workflow overlay were synchronized in `products/dart_flutter_fresher` commit `f1eb381`; Fresher `--no-changes` exits 0.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/thematic_names/pubspec.yaml
      line: 24
    claim: >-
      `json_annotation` is declared as a dev dependency but appears only in `pubspec.yaml`; there is no generated JSON code or test use. This is dependency noise in a package whose README promises dependency-free operation.
    fix: >-
      Remove the unused dev dependency and refresh the lockfile with ordinary package-manager commands.
    resolution: >-
      Resolved in `6847fb4`: `dart pub remove json_annotation` removed the unused dev dependency and lockfile entry. `dart pub outdated` reports `Found no outdated packages` after the cleanup.
diffRange: products/thematic_names:160104e079acfe0e8f4c5bdd5b3fb9e7de6dd62a...6847fb48cef42712118cc9d4341f3b5db08d7d23
candidateSha: 6847fb48cef42712118cc9d4341f3b5db08d7d23
filesReviewed:
  - products/thematic_names/.github/workflows/dart-ci.yml
  - products/thematic_names/CHANGELOG.md
  - products/thematic_names/README.md
  - products/thematic_names/example/README.md
  - products/thematic_names/example/main.dart
  - products/thematic_names/lib/src/names/names.dart
  - products/thematic_names/pubspec.lock
  - products/thematic_names/pubspec.yaml
  - products/thematic_names/test/names_principles_test.dart
  - products/thematic_names/test/names_test.dart
  - products/dart_flutter_fresher/dart/thematic_names/+/.github/workflows/dart-ci.yml
  - products/dart_flutter_fresher/dart/thematic_names/+/+README.md/capability_map.md
  - products/dart_flutter_fresher/dart/thematic_names/+/+README.md/platform_notes.md
  - products/dart_flutter_fresher/dart/thematic_names/+/+README.md/verification_notes.md
  - products/dart_flutter_fresher/dart/thematic_names/+/example/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/thematic_names/lib/src/names/names.dart
  - products/thematic_names/test/names_principles_test.dart
  - products/thematic_names/test/names_test.dart
  - products/thematic_names/example/main.dart
  - products/thematic_names/example/README.md
  - products/thematic_names/README.md
  - products/thematic_names/CHANGELOG.md
  - products/thematic_names/pubspec.yaml
  - products/thematic_names/pubspec.lock
  - products/thematic_names/.github/workflows/dart-ci.yml
  - products/dart_flutter_fresher/dart/thematic_names
---

# Code review: products/thematic_names fix verification

## Verdict: Approved (blockLevel: pass)

All seven open findings from the thematic_names audit report at `docs/reviews/code/products-thematic-names/review-2026-12-15-04-37-products-thematic-names.md` are resolved in product commit `6847fb4 fix: restore thematic name stream contracts`. No open code findings remain on candidate SHA `6847fb48cef42712118cc9d4341f3b5db08d7d23`.

The generated documentation inputs and product-owned CI workflow overlay were synchronized separately in `products/dart_flutter_fresher` commit `f1eb381 docs: sync thematic names template inputs`, and the Fresher projection check is clean.

## Red-first evidence

Before source edits, deterministic regression tests failed for the exact defects:

- Constructor validation: the empty-title case threw `_AssertionError` rather than `ArgumentError`; other invalid constructor input did not throw the required error.
- Input aliasing: expected count `<2>` after clearing the caller-owned set, actual `<0>`.
- Unsupported language: expected `ArgumentError`, actual `_TypeError: Null check operator used on a null value`.
- Negative skip: expected `ArgumentError`, actual silent return.
- Non-consuming current: expected first `next` to be `Aether`, actual `Aetheria` after reading `current`.
- Length oracle: expected boundary violations to return `false`, actual `true` because the old predicate used an impossible conjunction.

The focused post-fix runs for these tests passed before the full suite was run.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 20 files (0 changed)`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+22: All tests passed!`.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`; generated `doc` artifacts are absent afterward.
- `dart pub publish --dry-run` in a clean copy excluding `.git`/`.dart_tool`/`_output` — exit 0, `Package has 0 warnings`; compressed archive about 339 KB.
- Example smoke: `dart run example/main.dart` — exit 0, wrote `_output/all_names.txt` (15,294 bytes), printed four names, and did not create root `all_names.txt`.
- Fresher projection: `dart ../fresher/bin/fresher.dart --projects thematic_names --no-upgrade --no-git-logs --no-changes .` — exit 0 with no modified or added files.
- Product working tree after commit `6847fb4` — clean apart from being ahead of `origin/master` by the local product commit.
- `products/dart_flutter_fresher` working tree after commit `f1eb381` — clean apart from the local template-sync commits for this sweep.

## Axis A — structural correctness

Input validation is deliberate, custom data cannot be corrupted through caller-owned mutable state, language and skip misuse have exact exceptions, and iteration state is private with non-consuming `current` semantics.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis remains skipped rather than treated as a defect.

## Axis C — ecosystem fit

No runtime dependency was added. The unused `json_annotation` dev dependency was removed through `dart pub remove`, and template-owned documentation/workflow surfaces are synchronized through Fresher.

## Axis D — forward-only compliance

The accidental public iterator mutation seam was removed rather than wrapped. Invalid input now fails directly, and no legacy compatibility path was introduced.

## Axis E — agent-facing clarity

Tests now encode construction, language, skip, non-consuming-current, unique-title, and boundary-oracle contracts. README, API docs, example behavior, CI, and Fresher inputs agree.

## Axis F — pragmatism

The patch remains local: one implementation file, focused test corrections, docs/template inputs, example output hygiene, strict CI, and dependency cleanup. The curated datasets are unchanged.

## Axis G — blind spots

The prior blind spot is materially reduced: invalid constructor input, aliasing, unsupported language, negative skip, stream consumption, loop wrapping, unique titles, and length boundaries are covered. Data remains clean today and the oracles can now fail if it regresses.

## Axis H — breaking-point conclusion

No open warning or observation-level code findings remain. Analysis, tests, dartdoc, dependency freshness, example smoke, publish validation, and Fresher projection are all zero-warning/green.

## Specification fit

The implementation now fits the corrected README contract: an endless stream whose first `next` is stable even after reading `current`, validated custom input, deliberate argument errors, unique bundled titles, and strict verification truth.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | No new fleet-level invariant; existing generated-documentation and review-evidence rules already cover the lessons |
| README | Already updated | Constructor validation, current/skip semantics, language errors, and strict verification documented through Fresher |
| CHANGELOG | Already updated | User-visible corrections recorded under Unreleased |
| Compass XML | No | Compass headers are not used in this product |
| architecture-dna.md | No | Product-local stream encapsulation does not establish a new fleet invariant |
| Templates | Already updated | `products/dart_flutter_fresher` thematic_names overlays synchronized and committed as `f1eb381` |
| Generated artifacts | No further action | Example output is ignored `_output`; no curated data regeneration required |

## Questions for the author

No blocking questions.
