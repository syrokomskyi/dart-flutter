---
reviewId: REVIEW-CODE-2026-12-15-13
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
      path: products/json_dart/lib/src/extensions/string.dart
      line: 31
    claim: >-
      `sjsonWithoutWrappers` violates its documented edge-whitespace contract because it detects the wrapper on a trimmed copy but slices the untrimmed original. Probe evidence: `'  [10,11]  '.sjsonWithoutWrappers` returns `10,11]` including the closing bracket, and `' { "a": 1 } '` returns `"a": 1 }` including the closing brace. The helper also assumes rather than validates the closing wrapper and can throw incidental range errors for short malformed input.
    fix: >-
      Strip wrappers from the trimmed source, validate matching closing wrappers (`{`/`}`, `[`/`]`, `"`/`"`) with a deliberate `FormatException` for malformed input, and preserve the existing indentation-removal behavior.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/json_dart/lib/src/extensions/proto3.dart
      line: 47
    claim: >-
      `sJsonWithSignificantFields` is named and documented as a JSON string form but returns Dart `Map.toString()` text. Probe evidence: `{'ok': true, 'zero': 0}.sJsonWithSignificantFields` is `{ok: true}`, which `jsonMap` cannot parse (`FormatException` at character 2).
    fix: >-
      Return canonical encoded JSON through the package's own `sjson`/`jsonEncoder` path and test both exact output and round-trip parseability.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/json_dart/lib/src/extensions/proto3.dart
      line: 23
    claim: >-
      `blured` does not mask every character as documented: RegExp `.` does not match line terminators. Probe evidence: value `a\nb` becomes `*\n*`, preserving the newline rather than producing three masked characters.
    fix: >-
      Use a character class or rune-aware implementation that masks line terminators as well, with explicit regression coverage.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/json_dart/test/object_test.dart
      line: 1
    claim: >-
      Test truth is thin at central boundaries: there are no direct tests for `jsonMap`/`jsonList`, whitespace-padded wrapper stripping, malformed wrapper failure, parseability of `sJsonWithSignificantFields`, or masking values containing newlines. The current green 21-test suite therefore misses all three behavioral defects above.
    fix: >-
      Add focused regression tests before source edits where feasible and keep existing output contracts green.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/json_dart/example/main.dart
      line: 4
    claim: >-
      The executable example contains user-visible spelling errors (`bluring`, `keepeing`). They are small, but this package's example is one of its primary operator-facing teaching surfaces.
    fix: >-
      Correct the comments and update the changelog with the behavior fixes.
diffRange: products/json_dart:65d3d82df12151bdaa44aeef7c1e8ed6bc3b55c6
candidateSha: 65d3d82df12151bdaa44aeef7c1e8ed6bc3b55c6
filesReviewed:
  - products/json_dart/README.md
  - products/json_dart/CHANGELOG.md
  - products/json_dart/pubspec.yaml
  - products/json_dart/analysis_options.yaml
  - products/json_dart/.github/workflows/dart-ci.yml
  - products/json_dart/example/main.dart
  - products/json_dart/example/README.md
  - products/json_dart/lib/json_dart.dart
  - products/json_dart/lib/src/decoder.dart
  - products/json_dart/lib/src/encoder.dart
  - products/json_dart/lib/src/extensions/json_list.dart
  - products/json_dart/lib/src/extensions/json_map.dart
  - products/json_dart/lib/src/extensions/object.dart
  - products/json_dart/lib/src/extensions/proto3.dart
  - products/json_dart/lib/src/extensions/string.dart
  - products/json_dart/lib/src/extensions/vector2.dart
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

# Code review: products/json_dart

## Verdict: Changes requested (blockLevel: warning)

The mechanical floor is green on candidate `65d3d82df12151bdaa44aeef7c1e8ed6bc3b55c6`: formatting and strict analysis are clean, 21 tests pass, dependencies are current, and publish dry-run reports zero warnings. Semantic probes nevertheless show two warning-level JSON contract defects and one masking edge defect.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — 0 changed, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+21: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings`, exit 0.
- `dart pub outdated --no-dev-dependencies` — `Found no outdated packages`.
- Git status before review — clean on `master` at candidate SHA.

## Axis A — structural correctness

OBS-A-1 and OBS-A-2 are warning-level because they make advertised JSON string forms malformed or misleading at normal boundaries. OBS-A-3 is an observation because newline positions rather than secret content are exposed, but the implementation still contradicts “every character”.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

The package is small, pure Dart, dependency-light, current, and publishable. No ecosystem finding beyond the contract impact of the defects above.

## Axis D — forward-only compliance

No dual implementations or compatibility shims were found. Fixing `sJsonWithSignificantFields` to actual JSON is a behavior correction in a 0.x package and should be documented in the changelog.

## Axis E — agent clarity

OBS-E-1 and OBS-E-2. The example is mostly truthful, but tests do not prove core decode/wrapper/string-form boundaries, and small spelling errors weaken a teaching surface.

## Axis F — pragmatism

The implementation is compact. Fixes should stay within the two small extension files and focused tests; no parser dependency or large abstraction is justified.

## Axis G — blind spots

Malformed/whitespace-padded wrappers, JSON round-trip parseability of significant-field output, newline masking, and direct decoding getters are untested. Runtime probes proved representative failures.

## Axis H — breaking-point conclusion

Two remarks remain at warning level and three at observation level. Mechanical publication quality is green, but JSON string semantics are not yet trustworthy.

## Specification fit

The implementation partially fits its written specification. Encoding/decoding basics pass; wrapper stripping and significant-field string output diverge from the JSON contract.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Possibly | Clarify exact masked-character and string-form contracts if behavior wording changes |
| CHANGELOG | Yes | User-visible behavior corrections need an Unreleased entry |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant established |
| Templates | No | Product-local corrections only |
| Generated artifacts | No | No generated binary assets involved |

## Questions for the author

No blocking questions.
