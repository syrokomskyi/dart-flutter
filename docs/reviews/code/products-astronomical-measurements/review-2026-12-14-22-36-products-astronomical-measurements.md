---
reviewId: REVIEW-CODE-2026-12-14-24
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: hard-block
verdict: rejected
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/astronomical_measurements/lib/src/unit.dart
      line: 273
    claim: >-
      `Unit.operator ==` contradicts the documented type-safe exact equality contract and violates the equality/hash agreement. It compares values after converting the other unit to this unit and rounding with this object's `equalsDigits`; consequently `Unit.kilometre(1) == Unit.metre(1000)` is true while their hashCodes differ, so equal keys can be lost in hash collections. Equality is also asymmetric when two instances carry different `equalsDigits`.
    fix: >-
      Make equality and hashCode honor one explicit symmetric contract: the documented exact `value`/`type` value equality. Add regression evidence for cross-type inequality, hash agreement for equal units, and symmetric behavior when `equalsDigits` differs.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/astronomical_measurements/lib/src/unit.dart
      line: 135
    claim: >-
      `round()` and `roundValue()` default `decimalPlaces` to 0 even though the public contract says `equalsDigits` controls default decimal places. A unit configured with `equalsDigits: 2` therefore rounds `1.234` to `1.0` instead of `1.23` when no override is passed.
    fix: >-
      Use the existing sentinel path so omitted decimal places resolve through `equalsDigits`, while preserving an explicit zero override; add regression evidence.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/astronomical_measurements/pubspec.yaml
      line: 10
    claim: >-
      Pubspec topic `lenght` is a misspelling of `length`, weakening package metadata and discovery.
    fix: >-
      Correct the topic spelling.
diffRange: products/astronomical_measurements:f7f575137f6d9744ab6c4f4676c1ac1fbb306f75...HEAD
candidateSha: f135372726e5a6262725d7125c9be219a5d511f1
filesReviewed:
  - products/astronomical_measurements/pubspec.yaml
  - products/astronomical_measurements/README.md
  - products/astronomical_measurements/example/main.dart
  - products/astronomical_measurements/lib/astronomical_measurements.dart
  - products/astronomical_measurements/lib/src/distance.dart
  - products/astronomical_measurements/lib/src/unit.dart
  - products/astronomical_measurements/lib/src/unit_type.dart
  - products/astronomical_measurements/test/distance_test.dart
  - products/astronomical_measurements/test/unit_test.dart
  - products/dart_flutter_fresher/dart/astronomical_measurements/+/+README.md/capability_map.md
  - products/dart_flutter_fresher/dart/astronomical_measurements/+/+README.md/opening_statement.md
  - products/dart_flutter_fresher/dart/astronomical_measurements/+/+README.md/platform_notes.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/astronomical_measurements/pubspec.yaml
  - products/astronomical_measurements/lib/src/unit.dart
  - products/dart_flutter_fresher/dart/astronomical_measurements/+/+README.md/capability_map.md
  - products/dart_flutter_fresher/dart/astronomical_measurements/+/+README.md/platform_notes.md
---

# Code review: products/astronomical_measurements full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical floor зелёный, но central value equality нарушает Dart hash contract и собственный documented contract.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 7 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+11: All tests passed!`, exit 0.
- `dart pub publish --dry-run` в clean temporary worktree на committed `HEAD` — `Package has 0 warnings.`, exit 0.
- В working tree присутствуют foreign concurrent `README.md` modification и untracked `images/warpgogol-mark.png`; они не входят в review diff и не перезаписывались.

## Ось A — структурная корректность

OBS-A-1/OBS-A-2. Runtime probe подтвердил: cross-type equal units have different hashCodes, а `equalsDigits` asymmetry gives `a == b` true and `b == a` false.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

`Equatable` already provides exact value-type equality and consistent hashing once the conflicting manual overrides are removed.

## Ось D — forward-only compliance

Fix should canonicalize the documented equality contract rather than adding compatibility aliases or partial patches.

## Ось E — ясность для агентов

OBS-E-1. Template-owned README clearly documents exact value/type equality; implementation must align rather than documentation being weakened.

## Ось F — прагматизм

Required implementation is small: remove conflicting equality/hash overrides, keep Equatable, correct rounding sentinel, and update metadata. Tests for conversion chains should assert numeric tolerance explicitly because README already acknowledges floating-point accumulation.

## Ось G — слепые зоны

Existing tests pass because they exercise the same approximate equality that violates the contract; they do not test hash collections, asymmetric precision, or default rounding precision.

## Ось H — вывод о переломе

OBS-A-1 hard-blocks acceptance: value equality is part of the central API and currently corrupts hash-based usage.

## Соответствие спецификации

README capability map/platform notes say equality compares value and type exactly and `equalsDigits` controls default rounding. Implementation contradicts both statements.

## Вопросы автору

Нет блокирующих вопросов: written contract уже выбирает exact type-safe equality.
