---
reviewId: REVIEW-CODE-2026-12-14-30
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
      path: products/dart_helpers/lib/src/classes/anchor1d.dart
      line: 2
    claim: >-
      `Anchor1D` and `Anchor2D` are value types but do not implement equality. Runtime probe shows `Anchor1D(0) == Anchor1D.left` and `Anchor1D(0).byLeft` are both false; `Anchor2D(0, 0).byLeft` is also false. Values parsed through `buildAnchor*` therefore fail the predicates they should satisfy.
    fix: >-
      Implement consistent value equality/hashCode/toString semantics for both anchor types and add regression evidence for freshly constructed and parsed values.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/dart_helpers/lib/src/extensions/random.dart
      line: 61
    claim: >-
      `randomInt` can never return a positive value despite documenting a signed 32-bit range: it samples only `[0, 2^31)` and subtracts `2^31`, yielding `[-2^31, 0)`. Separately, `randomIntRange` documents `[min; max)` but uses `max - min + 1`, making `max` reachable.
    fix: >-
      Sample the full unsigned 32-bit space before centering `randomInt`, make range generation honor the exclusive upper bound, validate invalid ranges, and add boundary-oriented regression evidence.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_helpers/lib/src/extensions/color_string.dart
      line: 13
    claim: >-
      Color string validation checks only length after removing `#`: `'zzzzzz'.isColor` is true, while `toColorInt` then throws instead of returning the documented default. `colorIntToRgbString` also serializes full ARGB integers as eight hex digits instead of the RGB low 24 bits.
    fix: >-
      Validate hexadecimal digits, use non-throwing parse behavior consistent with `defaultColorInt`, mask RGB serialization to 24 bits, and add regression evidence.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_helpers/lib/src/extensions/color_byte_data.dart
      line: 34
    claim: >-
      Three-byte pixel reads call `getUint32`, reading a fourth byte and throwing `IndexError` at the end of a 3-byte buffer. Writes accept `bytesPerColor` but always write four bytes, corrupting adjacent pixels for 1/2/3-byte layouts.
    fix: >-
      Implement width-aware reads/writes for supported byte widths and add regression evidence at buffer boundaries.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_helpers/lib/src/converters/vector_json_converter.dart
      line: 13
    claim: >-
      Nullable vector converters declare `JsonConverter<Vector2?, List<num>?>` but encode null as an empty list rather than JSON null, changing the represented value shape even though null is in the converter's output type.
    fix: >-
      Preserve null as null in both nullable converters and cover round trips.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/dart_helpers/lib/src/constants/string.dart
      line: 7
    claim: >-
      `newLine` returns classic-Mac `\r` on modern macOS, where the platform line terminator is `\n` like other Unix systems.
    fix: >-
      Return `\n` on macOS and simplify the platform fallback.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/dart_helpers/pubspec.yaml
      line: 17
    claim: >-
      Direct dependency `dartx: any` is an unbounded constraint even for this internal library, making resolution non-reviewable against future incompatible releases.
    fix: >-
      Pin the currently verified major line with a normal caret/compatible range.
diffRange: products/dart_helpers:6c9b6a26ef6756697c46472d17158ca30c32c5e0...HEAD
candidateSha: a589163c881693260856cc969bc36499c009951c
filesReviewed:
  - products/dart_helpers/pubspec.yaml
  - products/dart_helpers/README.md
  - products/dart_helpers/lib/dart_helpers.dart
  - products/dart_helpers/lib/src/classes/anchor1d.dart
  - products/dart_helpers/lib/src/classes/anchor2d.dart
  - products/dart_helpers/lib/src/classes/base_equatable.dart
  - products/dart_helpers/lib/src/classes/preferred_aspect.dart
  - products/dart_helpers/lib/src/classes/size.dart
  - products/dart_helpers/lib/src/constants/network.dart
  - products/dart_helpers/lib/src/constants/string.dart
  - products/dart_helpers/lib/src/converters/vector_json_converter.dart
  - products/dart_helpers/lib/src/extensions/anchor1d.dart
  - products/dart_helpers/lib/src/extensions/anchor2d.dart
  - products/dart_helpers/lib/src/extensions/color_byte_data.dart
  - products/dart_helpers/lib/src/extensions/color_int.dart
  - products/dart_helpers/lib/src/extensions/color_string.dart
  - products/dart_helpers/lib/src/extensions/directory.dart
  - products/dart_helpers/lib/src/extensions/duration.dart
  - products/dart_helpers/lib/src/extensions/enum.dart
  - products/dart_helpers/lib/src/extensions/json.dart
  - products/dart_helpers/lib/src/extensions/num.dart
  - products/dart_helpers/lib/src/extensions/random.dart
  - products/dart_helpers/lib/src/extensions/string.dart
  - products/dart_helpers/lib/src/extensions/vector.dart
  - products/dart_helpers/lib/src/builders.dart
  - products/dart_helpers/lib/src/checkers.dart
  - products/dart_helpers/lib/src/log.dart
  - products/dart_helpers/lib/src/utils.dart
  - products/dart_helpers/test/preferred_aspect_test.dart
  - products/dart_helpers/test/random_test.dart
  - products/dart_helpers/test/string_ext_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/dart_helpers/pubspec.yaml
  - products/dart_helpers/lib/src/classes/anchor1d.dart
  - products/dart_helpers/lib/src/classes/anchor2d.dart
  - products/dart_helpers/lib/src/constants/string.dart
  - products/dart_helpers/lib/src/converters/vector_json_converter.dart
  - products/dart_helpers/lib/src/extensions/color_byte_data.dart
  - products/dart_helpers/lib/src/extensions/color_int.dart
  - products/dart_helpers/lib/src/extensions/color_string.dart
  - products/dart_helpers/lib/src/extensions/random.dart
---

# Code review: products/dart_helpers full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical floor зелёный, но multiple central helper contracts are objectively broken and current tests do not touch them.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 30 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+15: All tests passed!`, exit 0.
- Publish dry-run неприменим: `publish_to: none`.
- Working tree before review was clean.

## Ось A — структурная корректность

OBS-A-1..OBS-A-5. Runtime probe confirmed anchor identity failure, `'zzzzzz'.isColor == true`, RGB serializes as `ff123456`, 3-byte buffer read throws `IndexError`, nullable vector null encodes as `[]`.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

OBS-C-1. `dartx` is re-exported, so its constraint is part of the product's downstream contract and should not be `any`.

## Ось D — forward-only compliance

Fix canonical semantics in-place. No deprecated logging redesign is part of this pass because it is already explicitly deprecated and not a correctness defect.

## Ось E — ясность для агентов

OBS-E-1. README calls the library stable/well-tested, but many exported helpers lack direct tests; regression additions should focus on proven contract violations rather than broad coverage theater.

## Ось F — прагматизм

All fixes are localized extension/value semantics. No dependency removal or architectural rewrite is justified.

## Ось G — слепые зоны

Anchor equality, integer random boundaries, color validation, byte-width boundary behavior, nullable vector round trips, and platform newline are currently untested.

## Ось H — вывод о переломе

OBS-A-1/OBS-A-2 hard-block acceptance because these are core utility contracts consumed by other products.

## Соответствие спецификации

The package promises reusable stable helpers. Object identity, documented random ranges, color format validation, and byte-width honoring are minimum semantic contracts for such helpers.

## Вопросы автору

Нет блокирующих вопросов.
