---
reviewId: REVIEW-CODE-2026-12-15-47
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
    path: products/id_gen/lib/src/time_id_gen.dart
    line: 26
  claim: '`TimeIdGen` does not implement the documented process-local monotonic contract under wall-clock
    regression. Each call compares only two fresh `DateTime.now()` samples and busy-waits until they differ;
    no last emitted value is retained. If the system clock moves backwards between calls, a later call
    can return a lower or repeated value relative to an earlier emission. The loop also burns CPU while
    waiting for the clock tick.'
  fix: Track the last emitted value per generator and return `max(currentClock, last + 1)`. Add a deterministic
    clock seam so regression behavior is testable without changing the system clock, while preserving
    the existing const construction API if feasible.
  resolution: 'Исправлено в `d14bd57 fix: restore identifier generator contracts`: generation is `max(clockValue,
    last + 1)` per time type, process-local static state preserves ordering across instances, and the
    busy loop is removed. A visible-for-testing clock constructor makes regression deterministic. Red-first
    evidence: the regression test initially did not compile because no clock seam existed; after implementation
    it passes together with strict ordering checks.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/id_gen/lib/src/human_id_gen.dart
    line: 77
  claim: 'Custom separator length is unconstrained and longer values are silently malformed. Runtime probe
    evidence: with separator `--`, input ` abc xyz ` becomes `-abc-xyz-` rather than a trimmed ID, because
    separator-trimming regular expressions are composed as non-atomic character patterns and general repeated-character
    squeezing collapses the separator''s individual characters. Repeated-character squeezing itself is
    documented and covered by existing tests, so it is intentional behavior rather than a defect.'
  fix: Make the separator contract explicit. Validate that it is empty or one character with a durable
    `ArgumentError` (or otherwise implement atomic multi-character support deliberately), escape separator
    text with `RegExp.escape`, and update documentation/changelog.
  resolution: 'Исправлено в `d14bd57`: the public contract is explicit — separator must be empty or one
    UTF-16 code unit — and longer values throw `ArgumentError`. Separator trimming uses `RegExp.escape`.
    Red-first evidence: separator `--` produced `-alpha-beta-gama-`; the validation test failed before
    implementation. During the pass the audit was corrected: repeated-character squeezing is documented/intentional
    behavior, not a defect, and explicit regression coverage now preserves that contract.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/id_gen/lib/src/extensions/uuid_ext.dart
    line: 22
  claim: 'Public input validation is assert-only: `isUuidWithPrefix`, `bittenOfAllUuids`, and mutually
    exclusive `HumanIdGenOptions` casing rely on assertions that disappear in production. In addition,
    `bittenOfAllUuids` interpolates a custom prefix directly into a regular expression, so regex metacharacters
    in an otherwise legal prefix are not treated literally.'
  fix: Replace configuration validation with durable `ArgumentError`s and escape literal prefix text with
    `RegExp.escape` before regex composition.
  resolution: 'Исправлено в `d14bd57`: invalid prefix/casing configuration throws durable `ArgumentError`s,
    while regex-special prefixes are escaped. Red-first evidence: tests observed `AssertionError` instead
    of `ArgumentError`, and a `p+` prefix did not match literally.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/id_gen/lib/src/extensions/uuid_ext.dart
    line: 61
  claim: 'Automatic prefix negation is logically inconsistent. Probe evidence for `s-44030040-ca6d-43a3-9fda-0d121401f268`:
    `isUuidWithPrefix()` and `isNotUuidWithPrefix()` both return true. The negation helper defaults to
    an empty string rather than null, so it uses the explicit-prefix path instead of automatic prefix
    detection. The exported negative matchers additionally use `item! is String` where `item is! String`
    was intended, making them match every string.'
  fix: Pass a null prefix through automatic detection in the negation helper, correct the negative matcher
    type tests, and add direct plus matcher-level regression coverage.
  resolution: 'Исправлено в `d14bd57`: null prefixes now select automatic detection in the negation helper,
    and both negative matchers use correct type tests. Red-first evidence: a valid prefixed UUID failed
    direct negation and negative-matcher inversion; all 42 tests now pass.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: observation
  status: resolved
  location:
    path: products/id_gen/pubspec.yaml
    line: 24
  claim: The full `test` package is a direct runtime dependency only because the optional matcher entrypoint
    imports `package:test/expect.dart`. Every downstream application therefore resolves the large test-runner
    transitive closure even when it never uses `id_gen_tests.dart`.
  fix: Depend on the small `matcher` package for the exported custom matchers, move `test` to `dev_dependencies`
    for this repository's own suite, and refresh the lockfile.
  resolution: 'Исправлено в `d14bd57`: matcher implementations import `package:matcher/matcher.dart`,
    `matcher` is the direct dependency, and `test` is a dev dependency. Lockfile confirms `matcher: direct
    main` and `test: direct dev`.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/id_gen/example/main.dart
    line: 1
  claim: The example README says the single-file program demonstrates `HasStringIdMix`, but `example/main.dart`
    never uses the mixin. Operator-facing documentation therefore sends readers to evidence that does
    not exist.
  fix: Add a concise mixin demonstration to the executable example or correct the README; prefer making
    the example truthful.
  resolution: 'Исправлено в `d14bd57`: the example defines `Quant with HasStringIdMix` and prints generated/human
    IDs. `dart run example/main.dart` exits 0 and ends with a generated UUID plus `aerwyna`.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/id_gen/test/human_id_gen_test.dart
    line: 104
  claim: 'Test truth is weak at the newly identified boundaries: there is no explicit coverage of documented
    repeated-character squeezing, separator-length validation, durable argument errors for invalid public
    configuration, literal regex-special UUID prefixes, strictly ordered time IDs across regression, or
    the example''s claimed mixin behavior.'
  fix: Add focused regression tests before source edits where feasible and keep the existing 33 tests
    green.
  resolution: 'Исправлено в `d14bd57`: focused tests were added. The suite grew from 33 to 42 tests and
    passes with `--concurrency=1`.'
diffRange: products/id_gen:5231c74d9853fb9fa88d9b4409a8bec6f15a13a5
candidateSha: d14bd575de5b412c16d1a56c3843d60803d96227
filesReviewed:
- products/id_gen/lib/src/time_id_gen.dart
- products/id_gen/lib/src/human_id_gen.dart
- products/id_gen/lib/src/extensions/uuid_ext.dart
- products/id_gen/pubspec.yaml
- products/id_gen/example/main.dart
- products/id_gen/test/human_id_gen_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/id_gen/lib/src/time_id_gen.dart
- products/id_gen/lib/src/human_id_gen.dart
- products/id_gen/lib/src/extensions/uuid_ext.dart
- products/id_gen/pubspec.yaml
- products/id_gen/example/main.dart
- products/id_gen/test/human_id_gen_test.dart
---

# Corrected Verification Review: products/id_gen

This is a create-only schema correction for `review-2026-12-15-01-55-products-id-gen-fix-verification.md` (`REVIEW-CODE-2026-12-15-12`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `d14bd57`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-01-41-products-id-gen.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-01-41-products-id-gen.md` (`REVIEW-CODE-2026-12-15-11`)
- Legacy verification: `review-2026-12-15-01-55-products-id-gen-fix-verification.md` (`REVIEW-CODE-2026-12-15-12`)
- Corrected review: `REVIEW-CODE-2026-12-15-47`
- Candidate SHA: `d14bd575de5b412c16d1a56c3843d60803d96227`
