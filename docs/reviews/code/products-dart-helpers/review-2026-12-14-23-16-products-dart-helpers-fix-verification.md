---
reviewId: REVIEW-CODE-2026-12-14-31
date: 2026-12-14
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
    severity: critical
    status: fixed
    location:
      path: products/dart_helpers/lib/src/classes/anchor1d.dart
      line: 2
    claim: >-
      Anchor value types depended on object identity, so equal coordinates did not satisfy equality or anchor predicates.
    fix: >-
      Исправлено в `cb164c3 fix: restore helper value and conversion contracts`: `Anchor1D` and `Anchor2D` now implement value equality/hashCode. Regression tests initially failed for fresh const/non-const values and parsed anchors; they now verify equality, hash agreement, and `byLeft` behavior.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/dart_helpers/lib/src/extensions/random.dart
      line: 61
    claim: >-
      `randomInt` never returned positive values and `randomIntRange` included its documented-exclusive upper bound.
    fix: >-
      Исправлено в `cb164c3`: `randomInt` samples the full unsigned 32-bit space before centering; range generation uses exclusive width and rejects empty/reversed ranges. Boundary tests initially observed no positive values and observed upper-bound leakage; after the fix 200 samples stay in range with positive and negative coverage, `randomIntRange(0, 1)` stays zero, and invalid ranges throw.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_helpers/lib/src/extensions/color_string.dart
      line: 13
    claim: >-
      Color validation accepted non-hex digits, invalid parsing could throw, and RGB serialization included alpha.
    fix: >-
      Исправлено в `cb164c3`: validation requires hex digits after a single leading `#`, invalid input returns `defaultColorInt`, RGB serialization masks to low 24 bits. While fixing byte conversion, the inverse RGBA-to-ARGB bit rotation was also corrected and round-trip pinned. Regression tests cover invalid/valid strings, alpha omission, and conversion round trips.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_helpers/lib/src/extensions/color_byte_data.dart
      line: 30
    claim: >-
      Partial-byte color reads/writes were not width-aware and could read out of bounds or overwrite adjacent bytes.
    fix: >-
      Исправлено в `cb164c3`: writes serialize only the supported leading RGBA bytes, reads reconstruct missing channels with opaque alpha, and unsupported widths throw. Regression evidence proves 3-byte writes preserve the adjacent byte and reads recover RGB channels without index errors.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_helpers/lib/src/converters/vector_json_converter.dart
      line: 13
    claim: >-
      Nullable vector converters encoded null as an empty list.
    fix: >-
      Исправлено в `cb164c3`: both nullable converters now return null for null. Regression tests cover null and nullable round-trip shape.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/dart_helpers/lib/src/constants/string.dart
      line: 7
    claim: >-
      Modern macOS incorrectly selected classic-Mac `\r` as newline.
    fix: >-
      Исправлено в `cb164c3`: Windows selects `\r\n`; all other modern platforms select `\n`.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: fixed
    location:
      path: products/dart_helpers/pubspec.yaml
      line: 17
    claim: >-
      `dartx: any` was unbounded.
    fix: >-
      Исправлено в `cb164c3`: dependency is bounded as `^1.2.0` after resolution verification. Repository/homepage metadata was also corrected from `signmotion/dart_helpers` to the actual `syrokomskyi/dart_helpers` remote.
diffRange: products/dart_helpers:a589163c881693260856cc969bc36499c009951c...cb164c3ecb39dbea80f9fd3bb713d0bf70e388a3
candidateSha: cb164c3ecb39dbea80f9fd3bb713d0bf70e388a3
filesReviewed:
  - products/dart_helpers/CHANGELOG.md
  - products/dart_helpers/README.md
  - products/dart_helpers/lib/src/classes/anchor1d.dart
  - products/dart_helpers/lib/src/classes/anchor2d.dart
  - products/dart_helpers/lib/src/constants/string.dart
  - products/dart_helpers/lib/src/converters/vector_json_converter.dart
  - products/dart_helpers/lib/src/extensions/color_byte_data.dart
  - products/dart_helpers/lib/src/extensions/color_int.dart
  - products/dart_helpers/lib/src/extensions/color_string.dart
  - products/dart_helpers/lib/src/extensions/random.dart
  - products/dart_helpers/pubspec.yaml
  - products/dart_helpers/test/anchor_test.dart
  - products/dart_helpers/test/color_test.dart
  - products/dart_helpers/test/random_test.dart
  - products/dart_helpers/test/vector_json_converter_test.dart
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

# Code review: products/dart_helpers fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-14-30` исправлены в `cb164c3`. Открытых findings на candidate SHA `cb164c3ecb39dbea80f9fd3bb713d0bf70e388a3` не осталось.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 33 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+24: All tests passed!`, exit 0.
- Downstream smoke: `dart analyze --fatal-infos --fatal-warnings` in `products/base_server` — `No issues found!`, exit 0.
- `git diff --check` для agent-touched files перед commit — exit 0; `git status --short` после commit — пусто.
- Publish dry-run неприменим: `publish_to: none`.

## Ось A — структурная корректность

Identity, random bounds, hex validation, byte rotation/width handling, nullable JSON shape, and newline selection now match explicit contracts. Regression count rose from +15 to +24.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена.

## Ось C — соответствие экосистеме

`dartx` now has a reviewed major-line constraint; downstream base_server analysis remains clean.

## Ось D — forward-only compliance

Broken semantics fixed canonically. No compatibility preserve-wrong-behavior adapters added.

## Ось E — ясность для агентов

Tests now name the actual contracts instead of relying on probabilistic/manual inspection. Repository links match the actual remote.

## Ось F — прагматизм

Diff remains localized. Random boundary tests use 200 samples because the generator does not expose seed injection; the pre-fix defects were deterministic/proven, and post-fix distribution assertions have negligible flake probability.

## Ось G — слепые зоны

New tests cover proven defects. Broader helper coverage remains incomplete, but no additional confirmed defect is left open by this pass.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA available gates зелёные.

## Соответствие спецификации

Helpers now behave as reusable value/conversion utilities rather than identity- or platform-dependent accidental implementations. User-visible fixes записаны в `CHANGELOG.md` под `Unreleased`.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes — updated | Repository links corrected |
| CHANGELOG | Yes — updated | Contract fixes записаны |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов.
