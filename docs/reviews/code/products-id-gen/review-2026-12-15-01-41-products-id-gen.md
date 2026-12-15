---
reviewId: REVIEW-CODE-2026-12-15-11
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
      path: products/id_gen/lib/src/time_id_gen.dart
      line: 16
    claim: >-
      `TimeIdGen` does not implement the documented process-local monotonic contract under wall-clock regression. Each call compares only two fresh `DateTime.now()` samples and busy-waits until they differ; no last emitted value is retained. If the system clock moves backwards between calls, a later call can return a lower or repeated value relative to an earlier emission. The loop also burns CPU while waiting for the clock tick.
    fix: >-
      Track the last emitted value per generator and return `max(currentClock, last + 1)`. Add a deterministic clock seam so regression behavior is testable without changing the system clock, while preserving the existing const construction API if feasible.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/id_gen/lib/src/human_id_gen.dart
      line: 33
    claim: >-
      Human slug generation corrupts ordinary words and custom separators. Runtime probe evidence: lowercase defaults convert `book` to `bok`, `mississippi` to `misisipi`, and `hello world` to `helo-world`; with separator `--`, input ` abc xyz ` becomes `-abc-xyz-` rather than a trimmed ID using the two-character separator atomically. The cause is squeezing every repeated UTF-16 code unit plus composing separator-trimming regular expressions from unescaped, non-atomic separator text.
    fix: >-
      Squeeze repeated occurrences of the configured separator as an atomic string, not repeated letters in the source. Escape the separator with `RegExp.escape`, handle empty separators deliberately, trim leading/trailing separator occurrences atomically, and update documentation/changelog to state the corrected contract.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/id_gen/lib/src/extensions/uuid_ext.dart
      line: 29
    claim: >-
      Public input validation is assert-only: `isUuidWithPrefix`, `bittenOfAllUuids`, and mutually exclusive `HumanIdGenOptions` casing rely on assertions that disappear in production. In addition, `bittenOfAllUuids` interpolates a custom prefix directly into a regular expression, so regex metacharacters in an otherwise legal prefix are not treated literally.
    fix: >-
      Replace configuration validation with durable `ArgumentError`s and escape literal prefix text with `RegExp.escape` before regex composition.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/id_gen/pubspec.yaml
      line: 20
    claim: >-
      The full `test` package is a direct runtime dependency only because the optional matcher entrypoint imports `package:test/expect.dart`. Every downstream application therefore resolves the large test-runner transitive closure even when it never uses `id_gen_tests.dart`.
    fix: >-
      Depend on the small `matcher` package for the exported custom matchers, move `test` to `dev_dependencies` for this repository's own suite, and refresh the lockfile.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/id_gen/example/README.md
      line: 3
    claim: >-
      The example README says the single-file program demonstrates `HasStringIdMix`, but `example/main.dart` never uses the mixin. Operator-facing documentation therefore sends readers to evidence that does not exist.
    fix: >-
      Add a concise mixin demonstration to the executable example or correct the README; prefer making the example truthful.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/id_gen/test/human_id_gen_test.dart
      line: 1
    claim: >-
      Test truth is weak at the newly identified boundaries: there is no coverage that ordinary repeated letters survive slug generation, multi-character or regex-special separators behave atomically, invalid public configuration throws durable argument errors, regex-special UUID prefixes are literal, time IDs are strictly ordered across regression, or the example's claimed mixin behavior is executable.
    fix: >-
      Add focused regression tests before source edits where feasible and keep the existing 33 tests green.
diffRange: products/id_gen:5231c74d9853fb9fa88d9b4409a8bec6f15a13a5
candidateSha: 5231c74d9853fb9fa88d9b4409a8bec6f15a13a5
filesReviewed:
  - products/id_gen/README.md
  - products/id_gen/CHANGELOG.md
  - products/id_gen/pubspec.yaml
  - products/id_gen/pubspec.lock
  - products/id_gen/analysis_options.yaml
  - products/id_gen/.github/workflows/dart-ci.yml
  - products/id_gen/example/main.dart
  - products/id_gen/example/README.md
  - products/id_gen/lib/id_gen.dart
  - products/id_gen/lib/id_gen_helpers.dart
  - products/id_gen/lib/id_gen_tests.dart
  - products/id_gen/lib/src/human_id_gen.dart
  - products/id_gen/lib/src/time_id_gen.dart
  - products/id_gen/lib/src/transit_id.dart
  - products/id_gen/lib/src/transit_id_gen.dart
  - products/id_gen/lib/src/uuid_gen.dart
  - products/id_gen/lib/src/extensions/string_ext.dart
  - products/id_gen/lib/src/extensions/uuid_ext.dart
  - products/id_gen/lib/src/mixins/has_id_mix.dart
  - products/id_gen/lib/src/test_matchers/is_uuid.dart
  - products/id_gen/lib/src/test_matchers/is_uuid_with_prefix.dart
  - products/id_gen/test/human_id_gen_test.dart
  - products/id_gen/test/time_id_gen_test.dart
  - products/id_gen/test/transit_id_test.dart
  - products/id_gen/test/transit_id_gen_test.dart
  - products/id_gen/test/uuid_ext_test.dart
  - products/id_gen/test/has_id_mix_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/id_gen/lib/src/time_id_gen.dart
  - products/id_gen/lib/src/human_id_gen.dart
  - products/id_gen/lib/src/extensions/uuid_ext.dart
  - products/id_gen/pubspec.yaml
  - products/id_gen/example/main.dart
  - products/id_gen/example/README.md
  - products/id_gen/test/human_id_gen_test.dart
  - products/id_gen/test/time_id_gen_test.dart
  - products/id_gen/test/uuid_ext_test.dart
  - products/id_gen/README.md
  - products/id_gen/CHANGELOG.md
---

# Code review: products/id_gen

## Verdict: Changes requested (blockLevel: warning)

The mechanical floor is green on candidate `5231c74d9853fb9fa88d9b4409a8bec6f15a13a5`: format is clean, strict analysis reports no issues, 33 tests pass, dependencies are current, and publish dry-run reports zero warnings. Semantic review nevertheless finds two warning-level contract defects in the ID generators plus dependency-discipline, example-truth, validation, and regression-blind-spot findings.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — `Formatted 29 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+33: All tests passed!`, exit 0.
- `dart pub outdated --no-dev-dependencies` — `Found no outdated packages`.
- `dart pub publish --dry-run` — `Package has 0 warnings`, exit 0.
- Git status before review — clean on `master` at `5231c74d9853fb9fa88d9b4409a8bec6f15a13a5`.

## Axis A — structural correctness

OBS-A-1 and OBS-A-2 are warning-level because both violate central value propositions in the README: monotonic time IDs and human-readable slugs. OBS-A-3 is an observation because invalid configuration is programmer-controlled, but production validation and literal prefix semantics should still be durable.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

OBS-C-1. The optional matcher entrypoint is legitimate, but using the whole `test` runner as a runtime dependency is not the minimal published dependency contract.

## Axis D — forward-only compliance

No backwards-compatibility shims or dual implementations were found. Fixes should preserve the documented public API where possible, but incorrect slug output may intentionally change as a bug fix in this 0.x package.

## Axis E — agent clarity

OBS-E-1 and OBS-E-2. The README and example contract are partly aspirational rather than executable, and tests do not cover the newly exposed edge behavior. Documentation should state exact dependency, error, separator, and monotonicity contracts after the fix.

## Axis F — pragmatism

The current implementation is small and dependency-light apart from the `test` dependency. Fixes should remain local and should not introduce a service, code generation, or broad abstraction layer.

## Axis G — blind spots

The existing green suite did not exercise wall-clock regression, natural repeated letters, multi-character separators, regex metacharacters, production-mode validation, or the claimed mixin example. Runtime probes proved representative failures.

## Axis H — breaking-point conclusion

Two remarks remain at warning level and four at observation level. The package is publishable mechanically, but the generator semantics are not yet trustworthy at their documented boundaries.

## Specification fit

The implementation partially fits its written specification. UUID/transit basic behavior is covered and green; monotonic time and slug boundary behavior diverge from the documentation's strongest claims.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Yes | Slug repetition and monotonicity contracts need precise wording after fixes |
| CHANGELOG | Yes | User-visible behavior and dependency corrections need an Unreleased entry |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant established |
| Templates | No | Product-local corrections only |
| Generated artifacts | No | No generated binary assets involved |

## Questions for the author

No blocking questions. The observed behavior is treated as a defect because it conflicts with the package's human-readable and monotonic-ID value propositions.
