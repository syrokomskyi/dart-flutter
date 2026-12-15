---
reviewId: REVIEW-CODE-2026-12-15-14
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
      path: products/json_dart/lib/src/extensions/string.dart
      line: 30
    claim: >-
      `sjsonWithoutWrappers` detected wrappers on a trimmed string but sliced the untrimmed original, leaving closing wrappers in whitespace-padded input; malformed input was silently truncated or failed with incidental range errors.
    fix: >-
      Исправлено в `82e0730 fix: restore json string contracts`: slicing uses the trimmed source, matching closing wrappers are validated, and malformed input throws `FormatException`. Red-first evidence: padded `[10,11]` returned `10,11]` and malformed `[10,11` returned `10,1`; both regression tests now pass while existing indentation expectations remain green.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/json_dart/lib/src/extensions/proto3.dart
      line: 47
    claim: >-
      `sJsonWithSignificantFields` returned Dart `Map.toString()` text rather than parseable JSON.
    fix: >-
      Исправлено в `82e0730`: the getter delegates to the significant map's `sjson`. Red-first evidence: `{ok: true}` was emitted and `jsonMap` rejected it; exact output `{\n  "ok": true\n}` now round-trips through `jsonMap`.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/json_dart/lib/src/extensions/proto3.dart
      line: 23
    claim: >-
      `blured` did not mask newline characters despite documenting that every character is replaced.
    fix: >-
      Исправлено в `82e0730`: masking uses a `[\s\S]` character class. Red-first evidence: `a\nb` became `*\n*`; it now becomes `***`.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/json_dart/test/object_test.dart
      line: 104
    claim: >-
      Central decode/wrapper/string-form/masking boundaries lacked regression coverage.
    fix: >-
      Исправлено в `82e0730`: direct `jsonMap`/`jsonList`, padded-wrapper, malformed-wrapper, significant-field parseability, and newline-masking tests were added. The suite grew from 21 to 26 tests, all passing.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/json_dart/example/main.dart
      line: 6
    claim: >-
      The example contained user-visible spelling errors in explanatory comments.
    fix: >-
      Исправлено в `82e0730`: `bluring`/`keepeing` are corrected. `dart run example/main.dart` exits 0.
diffRange: products/json_dart:65d3d82df12151bdaa44aeef7c1e8ed6bc3b55c6...82e073098bcfa900e77bfa78f9d3e176d73b4687
candidateSha: 82e073098bcfa900e77bfa78f9d3e176d73b4687
filesReviewed:
  - products/json_dart/CHANGELOG.md
  - products/json_dart/README.md
  - products/json_dart/example/main.dart
  - products/json_dart/lib/src/extensions/proto3.dart
  - products/json_dart/lib/src/extensions/string.dart
  - products/json_dart/test/json_map_test.dart
  - products/json_dart/test/object_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/json_dart/lib/src/extensions/string.dart
  - products/json_dart/lib/src/extensions/proto3.dart
  - products/json_dart/test/json_map_test.dart
  - products/json_dart/test/object_test.dart
  - products/json_dart/example/main.dart
  - products/json_dart/README.md
  - products/json_dart/CHANGELOG.md
---

# Code review: products/json_dart fix verification

## Verdict: Approved (blockLevel: observation)

All open findings from `REVIEW-CODE-2026-12-15-13` are fixed in product commit `82e0730 fix: restore json string contracts`. No open findings remain on candidate SHA `82e073098bcfa900e77bfa78f9d3e176d73b4687`.

## Mechanical floor

- Red-first evidence was captured before source edits: newline masking, non-JSON significant-field output, whitespace-padded wrapper leakage, and malformed-wrapper silent truncation all failed as expected.
- Post-commit `dart format --output=none --set-exit-if-changed .` — exit 0.
- Post-commit `dart analyze --fatal-infos --fatal-warnings` — exit 0, no issues.
- Post-commit `dart test --concurrency=1` — `+26: All tests passed!`, exit 0.
- Post-commit `dart run example/main.dart` — exit 0.
- Post-commit `dart pub publish --dry-run` — `Package has 0 warnings`, exit 0.
- `git diff --check` before commit — exit 0; `git status --short` after commit — empty.

## Axis A — structural correctness

Wrapper stripping now operates on the same trimmed string used for detection and validates structure. Significant-field string output is parseable JSON. Masking covers line terminators.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment remains skipped.

## Axis C — ecosystem fit

The package remains small, dependency-light, current, and zero-warning publishable.

## Axis D — forward-only compliance

Malformed wrapper behavior now fails deliberately through `FormatException`; no fallback preserves silent truncation. The `sJsonWithSignificantFields` behavior correction is documented in the changelog.

## Axis E — agent clarity

README, example comments, executable behavior, and tests now agree on wrapper errors, JSON-encoded significant-field strings, and masking semantics.

## Axis F — pragmatism

The fix is local to two small extension files and focused regression tests. No parser dependency or broad abstraction was introduced.

## Axis G — blind spots

The suite now covers typed decoding getters, padded wrappers, malformed wrappers, exact parseable significant-field output, and newline masking. Deep JSON parser conformance remains delegated to `dart:convert`, as designed.

## Axis H — breaking-point conclusion

No remarks remain. All available product gates, including strict analysis and zero-warning publish dry-run, are green on the candidate SHA.

## Specification fit

The repository now satisfies its documented JSON encoding, decoding, wrapper-stripping, masking, and significant-field contracts at the reviewed boundaries.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model unchanged |
| README | Yes — updated | JSON string form and malformed-wrapper contract clarified |
| CHANGELOG | Yes — updated | Fixes recorded under `Unreleased` |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | No | Product-local correction |
| Generated artifacts | No | No generated binary assets involved |

## Questions for the author

No blocking questions.
