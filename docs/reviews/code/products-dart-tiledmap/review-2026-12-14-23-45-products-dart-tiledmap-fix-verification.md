---
reviewId: REVIEW-CODE-2026-12-14-33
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
      path: products/dart_tiledmap/lib/src/tiled_map.dart
      line: 396
    claim: >-
      JSON parsing dropped tilesets/objects/images and mishandled singular JSON child objects.
    fix: >-
      Исправлено в `313e0ab fix: restore tiled json and tmx conversion contracts`: JSON uses plural `tilesets`/`objects`, singleton object-valued children are accepted, flattened tileset/tile/image-layer images are parsed, optional ellipse/point markers default false, wang id lists cast safely, and JSON terrain arrays are supported. Regression tests initially observed empty tilesets/objects and a String/List cast failure; they now verify fixture tilesets/images/objects/text and flattened image layers.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/dart_tiledmap/lib/src/layer.dart
      line: 616
    claim: >-
      Groups were typed as image layers and recursive group serialization threw unconditionally.
    fix: >-
      Исправлено в `313e0ab`: groups use `LayerType.group` and serialize nested layers recursively. Regression tests cover parsed group type and recursive output. During verification, infinite chunk serialization and base64 uint32 little-endian encoding were also fixed; 33 fixture chunks now survive serialization and first-chunk data round-trips exactly.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_tiledmap/lib/src/objects/tiled_object.dart
      line: 106
    claim: >-
      Object serialization omitted shape markers/point lists/properties and the object-group default color string was malformed.
    fix: >-
      Исправлено в `313e0ab`: ellipse/point markers, polygon/polyline points, custom properties serialize; `%a0a0a4` corrected to `#a0a0a4`. Color properties preserve hex text and multiline strings serialize as element text. Existing custom-property regression was strengthened from TODO exclusions to exact assertions.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_tiledmap/lib/src/objects/text.dart
      line: 73
    claim: >-
      Text formatting used non-canonical camelCase TMX attributes.
    fix: >-
      Исправлено в `313e0ab`: parser/serializer use lowercase `fontfamily`, `pixelsize`, `halign`, and `valign`. Regression evidence covers non-default serif/24/center/bottom formatting in both directions.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/dart_tiledmap/lib/src/tile_map_converter.dart
      line: 4
    claim: >-
      Public `convertToJson` was a permanently throwing placeholder.
    fix: >-
      Исправлено в `313e0ab`: the unsupported placeholder was removed in this pre-1.0 API rather than preserving a false capability. The decision is recorded in CHANGELOG. No fleet consumer referenced the method.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/dart_tiledmap/pubspec.yaml
      line: 3
    claim: >-
      Publish dry-run warned about missing 0.12.0 changelog metadata; repository links and README examples were inaccurate.
    fix: >-
      Исправлено в `313e0ab`: changelog now contains `0.12.0` plus current Unreleased notes, homepage points to the actual `syrokomskyi/dart_tiledmap` remote, README spelling/method/double-semicolon defects corrected. Post-commit dry-run reports 0 warnings.
diffRange: products/dart_tiledmap:538e098ab7c11c1c9dfdc67d7ccca99cfd0c8e71...313e0ab228a8540d75a2594bb192de5782c9e798
candidateSha: 313e0ab228a8540d75a2594bb192de5782c9e798
filesReviewed:
  - products/dart_tiledmap/CHANGELOG.md
  - products/dart_tiledmap/README.md
  - products/dart_tiledmap/lib/src/chunk.dart
  - products/dart_tiledmap/lib/src/common/property.dart
  - products/dart_tiledmap/lib/src/common/tiled_image.dart
  - products/dart_tiledmap/lib/src/converter.dart
  - products/dart_tiledmap/lib/src/layer.dart
  - products/dart_tiledmap/lib/src/objects/text.dart
  - products/dart_tiledmap/lib/src/objects/tiled_object.dart
  - products/dart_tiledmap/lib/src/parser.dart
  - products/dart_tiledmap/lib/src/tile_map_converter.dart
  - products/dart_tiledmap/lib/src/tiled_map.dart
  - products/dart_tiledmap/lib/src/tileset/tile.dart
  - products/dart_tiledmap/lib/src/tileset/tileset.dart
  - products/dart_tiledmap/pubspec.yaml
  - products/dart_tiledmap/test/json_format_test.dart
  - products/dart_tiledmap/test/tmx_converter_test.dart
  - products/dart_tiledmap/test/tmx_group_converter_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/dart_tiledmap/pubspec.yaml
  - products/dart_tiledmap/lib/src/chunk.dart
  - products/dart_tiledmap/lib/src/common/property.dart
  - products/dart_tiledmap/lib/src/common/tiled_image.dart
  - products/dart_tiledmap/lib/src/converter.dart
  - products/dart_tiledmap/lib/src/layer.dart
  - products/dart_tiledmap/lib/src/objects/text.dart
  - products/dart_tiledmap/lib/src/objects/tiled_object.dart
  - products/dart_tiledmap/lib/src/parser.dart
  - products/dart_tiledmap/lib/src/tile_map_converter.dart
  - products/dart_tiledmap/lib/src/tiled_map.dart
  - products/dart_tiledmap/lib/src/tileset/tile.dart
  - products/dart_tiledmap/lib/src/tileset/tileset.dart
---

# Code review: products/dart_tiledmap fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-14-32` исправлены в `313e0ab`. Открытых findings на candidate SHA `313e0ab228a8540d75a2594bb192de5782c9e798` не осталось.

## Механический уровень

- `dart format --output=none --set-exit-if-changed .` — `Formatted 49 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+143: All tests passed!`, exit 0.
- `dart pub publish --dry-run` after the product commit — `Package has 0 warnings.`, exit 0.
- `git diff --check` для agent-touched files перед commit — exit 0; `git status --short` после commit — пусто.

## Ось A — структурная корректность

JSON fixture content is now materially parsed rather than silently dropped. TMX conversion no longer throws for groups, writes recursive groups/chunks, encodes uint32 tile data little-endian before compression/base64, supports CSV output, and preserves tested object/property/text semantics.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена.

## Ось C — соответствие экосистеме

No fleet consumer used the removed `convertToJson` placeholder. Metadata now matches the actual remote.

## Ось D — forward-only compliance

Malformed color/default attribute spellings and fake JSON conversion API were corrected rather than compat-shimmed.

## Ось E — ясность для агентов

Regression tests now assert real content structure rather than only `map.type`; README examples no longer contain obvious typos.

## Ось F — прагматизм

The pass did not attempt a speculative full JSON writer. Removing the unused pre-1.0 placeholder is smaller and more honest than implementing a second complex format mapper under review pressure.

## Ось G — слепые зоны

Covered: JSON tilesets/objects/images, group recursion, infinite chunks/data bytes, object shapes/properties, text formatting, publish metadata. Remaining serializer completeness for rarely used editor settings/templates/wang sets is not claimed as exhaustive, but no confirmed open defect blocks this pass.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA all available gates зелёные, including publish dry-run.

## Соответствие спецификации

`parseJson` now honors core Tiled JSON shapes documented in README usage; TMX output is interoperable for the tested canonical structures. User-visible fixes и API removal записаны в `CHANGELOG.md` под `Unreleased`.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes — updated | Method spelling/typos fixed |
| CHANGELOG | Yes — updated | 0.12.0 metadata and current fixes recorded |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов.
