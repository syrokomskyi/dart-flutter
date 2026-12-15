---
reviewId: REVIEW-CODE-2026-12-15-48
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
    path: products/json_dart/lib/src/extensions/string.dart
    line: 30
  claim: '`sjsonWithoutWrappers` violates its documented edge-whitespace contract because it detects the
    wrapper on a trimmed copy but slices the untrimmed original. Probe evidence: `''  [10,11]  ''.sjsonWithoutWrappers`
    returns `10,11]` including the closing bracket, and `'' { "a": 1 } ''` returns `"a": 1 }` including
    the closing brace. The helper also assumes rather than validates the closing wrapper and can throw
    incidental range errors for short malformed input.'
  fix: Strip wrappers from the trimmed source, validate matching closing wrappers (`{`/`}`, `[`/`]`, `"`/`"`)
    with a deliberate `FormatException` for malformed input, and preserve the existing indentation-removal
    behavior.
  resolution: 'Исправлено в `82e0730 fix: restore json string contracts`: slicing uses the trimmed source,
    matching closing wrappers are validated, and malformed input throws `FormatException`. Red-first evidence:
    padded `[10,11]` returned `10,11]` and malformed `[10,11` returned `10,1`; both regression tests now
    pass while existing indentation expectations remain green.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/json_dart/lib/src/extensions/proto3.dart
    line: 47
  claim: '`sJsonWithSignificantFields` is named and documented as a JSON string form but returns Dart
    `Map.toString()` text. Probe evidence: `{''ok'': true, ''zero'': 0}.sJsonWithSignificantFields` is
    `{ok: true}`, which `jsonMap` cannot parse (`FormatException` at character 2).'
  fix: Return canonical encoded JSON through the package's own `sjson`/`jsonEncoder` path and test both
    exact output and round-trip parseability.
  resolution: 'Исправлено в `82e0730`: the getter delegates to the significant map''s `sjson`. Red-first
    evidence: `{ok: true}` was emitted and `jsonMap` rejected it; exact output `{\n  "ok": true\n}` now
    round-trips through `jsonMap`.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/json_dart/lib/src/extensions/proto3.dart
    line: 23
  claim: '`blured` does not mask every character as documented: RegExp `.` does not match line terminators.
    Probe evidence: value `a\nb` becomes `*\n*`, preserving the newline rather than producing three masked
    characters.'
  fix: Use a character class or rune-aware implementation that masks line terminators as well, with explicit
    regression coverage.
  resolution: 'Исправлено в `82e0730`: masking uses a `[\s\S]` character class. Red-first evidence: `a\nb`
    became `*\n*`; it now becomes `***`.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/json_dart/test/object_test.dart
    line: 104
  claim: 'Test truth is thin at central boundaries: there are no direct tests for `jsonMap`/`jsonList`,
    whitespace-padded wrapper stripping, malformed wrapper failure, parseability of `sJsonWithSignificantFields`,
    or masking values containing newlines. The current green 21-test suite therefore misses all three
    behavioral defects above.'
  fix: Add focused regression tests before source edits where feasible and keep existing output contracts
    green.
  resolution: 'Исправлено в `82e0730`: direct `jsonMap`/`jsonList`, padded-wrapper, malformed-wrapper,
    significant-field parseability, and newline-masking tests were added. The suite grew from 21 to 26
    tests, all passing.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/json_dart/example/main.dart
    line: 6
  claim: The executable example contains user-visible spelling errors (`bluring`, `keepeing`). They are
    small, but this package's example is one of its primary operator-facing teaching surfaces.
  fix: Correct the comments and update the changelog with the behavior fixes.
  resolution: 'Исправлено в `82e0730`: `bluring`/`keepeing` are corrected. `dart run example/main.dart`
    exits 0.'
diffRange: products/json_dart:65d3d82df12151bdaa44aeef7c1e8ed6bc3b55c6
candidateSha: 82e073098bcfa900e77bfa78f9d3e176d73b4687
filesReviewed:
- products/json_dart/lib/src/extensions/string.dart
- products/json_dart/lib/src/extensions/proto3.dart
- products/json_dart/test/object_test.dart
- products/json_dart/example/main.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/json_dart/lib/src/extensions/string.dart
- products/json_dart/lib/src/extensions/proto3.dart
- products/json_dart/test/object_test.dart
- products/json_dart/example/main.dart
---

# Corrected Verification Review: products/json_dart

This is a create-only schema correction for `review-2026-12-15-02-04-products-json-dart-fix-verification.md` (`REVIEW-CODE-2026-12-15-14`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `82e0730`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-01-59-products-json-dart.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-01-59-products-json-dart.md` (`REVIEW-CODE-2026-12-15-13`)
- Legacy verification: `review-2026-12-15-02-04-products-json-dart-fix-verification.md` (`REVIEW-CODE-2026-12-15-14`)
- Corrected review: `REVIEW-CODE-2026-12-15-48`
- Candidate SHA: `82e073098bcfa900e77bfa78f9d3e176d73b4687`
