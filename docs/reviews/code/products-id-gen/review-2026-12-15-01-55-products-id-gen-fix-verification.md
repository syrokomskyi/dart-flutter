---
reviewId: REVIEW-CODE-2026-12-15-12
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
      path: products/id_gen/lib/src/time_id_gen.dart
      line: 26
    claim: >-
      `TimeIdGen` did not retain the last emitted value, so wall-clock regression could violate the documented monotonic contract; it also busy-waited for clock ticks.
    fix: >-
      Исправлено в `d14bd57 fix: restore identifier generator contracts`: generation is `max(clockValue, last + 1)` per time type, process-local static state preserves ordering across instances, and the busy loop is removed. A visible-for-testing clock constructor makes regression deterministic. Red-first evidence: the regression test initially did not compile because no clock seam existed; after implementation it passes together with strict ordering checks.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/id_gen/lib/src/human_id_gen.dart
      line: 77
    claim: >-
      Multi-character separators were accepted but silently malformed because trimming treated separator text as a non-atomic character regex.
    fix: >-
      Исправлено в `d14bd57`: the public contract is explicit — separator must be empty or one UTF-16 code unit — and longer values throw `ArgumentError`. Separator trimming uses `RegExp.escape`. Red-first evidence: separator `--` produced `-alpha-beta-gama-`; the validation test failed before implementation. During the pass the audit was corrected: repeated-character squeezing is documented/intentional behavior, not a defect, and explicit regression coverage now preserves that contract.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/id_gen/lib/src/extensions/uuid_ext.dart
      line: 22
    claim: >-
      Public validation was assert-only and custom UUID prefixes were interpolated into regexes without escaping.
    fix: >-
      Исправлено в `d14bd57`: invalid prefix/casing configuration throws durable `ArgumentError`s, while regex-special prefixes are escaped. Red-first evidence: tests observed `AssertionError` instead of `ArgumentError`, and a `p+` prefix did not match literally.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/id_gen/lib/src/extensions/uuid_ext.dart
      line: 61
    claim: >-
      Automatic prefix negation was inconsistent (`isUuidWithPrefix()` and `isNotUuidWithPrefix()` could both be true), and negative matchers matched every string because `item! is String` was used instead of `item is! String`.
    fix: >-
      Исправлено в `d14bd57`: null prefixes now select automatic detection in the negation helper, and both negative matchers use correct type tests. Red-first evidence: a valid prefixed UUID failed direct negation and negative-matcher inversion; all 42 tests now pass.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: fixed
    location:
      path: products/id_gen/pubspec.yaml
      line: 24
    claim: >-
      The full `test` runner was a direct runtime dependency solely for optional custom matchers.
    fix: >-
      Исправлено в `d14bd57`: matcher implementations import `package:matcher/matcher.dart`, `matcher` is the direct dependency, and `test` is a dev dependency. Lockfile confirms `matcher: direct main` and `test: direct dev`.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/id_gen/example/main.dart
      line: 1
    claim: >-
      The example README claimed a `HasStringIdMix` demonstration that the executable did not contain.
    fix: >-
      Исправлено в `d14bd57`: the example defines `Quant with HasStringIdMix` and prints generated/human IDs. `dart run example/main.dart` exits 0 and ends with a generated UUID plus `aerwyna`.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/id_gen/test/human_id_gen_test.dart
      line: 104
    claim: >-
      Regression coverage was missing for separator validation, literal regex-special input, durable argument errors, negative matchers, automatic prefix negation, deterministic clock regression, and the documented repeated-character squeeze.
    fix: >-
      Исправлено в `d14bd57`: focused tests were added. The suite grew from 33 to 42 tests and passes with `--concurrency=1`.
diffRange: products/id_gen:5231c74d9853fb9fa88d9b4409a8bec6f15a13a5...d14bd575de5b412c16d1a56c3843d60803d96227
candidateSha: d14bd575de5b412c16d1a56c3843d60803d96227
filesReviewed:
  - products/id_gen/CHANGELOG.md
  - products/id_gen/README.md
  - products/id_gen/example/main.dart
  - products/id_gen/lib/src/extensions/uuid_ext.dart
  - products/id_gen/lib/src/human_id_gen.dart
  - products/id_gen/lib/src/test_matchers/is_uuid.dart
  - products/id_gen/lib/src/test_matchers/is_uuid_with_prefix.dart
  - products/id_gen/lib/src/time_id_gen.dart
  - products/id_gen/pubspec.lock
  - products/id_gen/pubspec.yaml
  - products/id_gen/test/human_id_gen_test.dart
  - products/id_gen/test/time_id_gen_test.dart
  - products/id_gen/test/uuid_ext_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/id_gen/lib/src/time_id_gen.dart
  - products/id_gen/lib/src/human_id_gen.dart
  - products/id_gen/lib/src/extensions/uuid_ext.dart
  - products/id_gen/lib/src/test_matchers/is_uuid.dart
  - products/id_gen/lib/src/test_matchers/is_uuid_with_prefix.dart
  - products/id_gen/pubspec.yaml
  - products/id_gen/example/main.dart
  - products/id_gen/test/human_id_gen_test.dart
  - products/id_gen/test/time_id_gen_test.dart
  - products/id_gen/test/uuid_ext_test.dart
  - products/id_gen/README.md
  - products/id_gen/CHANGELOG.md
---

# Code review: products/id_gen fix verification

## Verdict: Approved (blockLevel: observation)

All open findings from `REVIEW-CODE-2026-12-15-11` are fixed in product commit `d14bd57 fix: restore identifier generator contracts`. No open findings remain on candidate SHA `d14bd575de5b412c16d1a56c3843d60803d96227`.

## Mechanical floor

- Red-first evidence was captured before source edits: repeated-character/multi-separator probes, assert-vs-`ArgumentError` failures, regex-special prefix non-match, missing clock-seam compilation failure, and automatic prefix negation inconsistency.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 29 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+42: All tests passed!`, exit 0.
- `dart run example/main.dart` — exit 0; output includes UUIDs, slug, transit/time IDs, generated object ID, and `aerwyna`.
- Post-commit `dart pub publish --dry-run` — `Package has 0 warnings`, exit 0.
- `dart pub outdated --no-dev-dependencies` — `Found no outdated packages`.
- `git diff --check` before commit — exit 0; `git status --short` after commit — empty.

## Axis A — structural correctness

Time IDs now remain monotonic under clock regression without CPU-burning waits. Human separator misuse fails explicitly. UUID validation and negative predicates/matchers are logically consistent.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment remains skipped.

## Axis C — ecosystem fit

Published runtime dependencies are smaller and more precise: consumers no longer resolve the full test runner merely because optional matchers exist. Publish dry-run is zero-warning.

## Axis D — forward-only compliance

The implementation has one contract path. Incorrect validator behavior now fails loudly; no compatibility shim preserves malformed multi-character separator behavior.

## Axis E — agent clarity

README, executable example, changelog, and tests now agree. The audit itself was corrected during implementation where evidence showed repeated-character squeezing was intentional documented behavior.

## Axis F — pragmatism

The fix stays local: small validator changes, direct matcher dependency, static monotonic counters, and focused tests. No broad abstraction or generated harness was added.

## Axis G — blind spots

The normal suite now covers deterministic wall-clock regression, automatic prefix negation, negative matcher inversion, regex-special prefixes/separators, durable validation, documented repeated-character squeezing, and the mixin example through executable verification.

## Axis H — breaking-point conclusion

No remarks remain. All available product gates, including strict analysis and zero-warning publish dry-run, are green on the candidate SHA.

## Specification fit

The repository now satisfies its documented generator, slug, UUID-prefix, dependency, and example contracts at the reviewed boundaries.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model unchanged |
| README | Yes — updated | Monotonicity and separator constraints clarified |
| CHANGELOG | Yes — updated | User-visible fixes recorded under `Unreleased` |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | No | Product-local correction |
| Generated artifacts | No | No generated binary assets involved |

## Questions for the author

No blocking questions.
