---
reviewId: REVIEW-CODE-2026-12-15-27
date: 2026-12-15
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
    severity: critical
    status: resolved
    location:
      path: products/dart_tiledmap/lib/src/tiled_map.dart
      line: 396
    claim: >-
      JSON parsing dropped tilesets, object-group objects, and image metadata because the parser used XML-style singular keys/shapes for Tiled JSON.
    fix: >-
      Parse format-specific JSON keys and node shapes: plural `tilesets`/`objects`, singleton object-valued children, flattened image fields, optional shape booleans, safe wang id lists, and JSON terrain arrays.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: `TiledMap.parse` selects `tilesets` for JSON and `tileset` for XML, object groups read `objects` in JSON, `JsonParser` accepts singleton map children, image-owning sites decode flattened JSON image fields, optional `ellipse`/`point` markers default false, and `test/json_format_test.dart` covers real fixture tilesets/images/objects/text plus flattened image layers.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: resolved
    location:
      path: products/dart_tiledmap/lib/src/layer.dart
      line: 627
    claim: >-
      Groups were typed as image layers and group serialization threw unconditionally; infinite map chunk output was also absent from the converter path.
    fix: >-
      Use `LayerType.group`, serialize nested layers recursively, and serialize chunks with the same encoding/compression semantics as flat layer data.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: `Group` reports `LayerType.group`, recursively writes nested `group`/`imagelayer`/`objectgroup`/`layer` elements, `TileLayer` writes chunk children when chunks exist, `Chunk.convert` emits coordinates and data, and `test/tmx_group_converter_test.dart` proves group type, recursive output, all 33 fixture chunks, and first-chunk data round-trip.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/dart_tiledmap/lib/src/objects/tiled_object.dart
      line: 125
    claim: >-
      Object serialization omitted shape markers, polygon/polyline points, and custom properties; `ObjectGroup.defaultColorHex` exposed malformed `%a0a0a4`.
    fix: >-
      Serialize supported object markers, point lists, and properties faithfully; use canonical `#a0a0a4`.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: ellipse/point children, polygon/polyline points, custom properties, color hex values, and multiline string inner text serialize; `ObjectGroup.defaultColorHex` is `#a0a0a4`; focused converter tests cover these outputs.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/dart_tiledmap/lib/src/objects/text.dart
      line: 73
    claim: >-
      Text parsing/serialization used non-canonical camelCase TMX attributes, losing Tiled formatting and producing non-interoperable output.
    fix: >-
      Read and write canonical lowercase `fontfamily`, `pixelsize`, `halign`, and `valign` attributes.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: parser and serializer use the lowercase names in both directions; regression evidence covers non-default serif/24/center/bottom formatting.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/dart_tiledmap/lib/src/tile_map_converter.dart
      line: 4
    claim: >-
      Public `TileMapConverter.convertToJson` was a permanently throwing placeholder that advertised an unsupported capability.
    fix: >-
      Remove the unsupported pre-1.0 placeholder or implement it honestly; record the chosen contract change in the changelog.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: the permanently throwing method was removed from the pre-1.0 API and the contract decision is recorded in `CHANGELOG.md`; no fleet consumer referenced it.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/dart_tiledmap/pubspec.yaml
      line: 3
    claim: >-
      Publish hygiene warned about missing `0.12.0` changelog metadata, repository metadata pointed at the wrong organization, and README examples contained typo/API defects.
    fix: >-
      Update changelog/version notes, canonical repository metadata, and README examples; rerun publish dry-run to zero warnings.
    resolution: >-
      Resolved in `313e0ab228a8540d75a2594bb192de5782c9e798`: `CHANGELOG.md` has `0.12.0` plus current Unreleased notes, homepage points to `syrokomskyi/dart_tiledmap`, README spelling/method/double-semicolon defects are fixed, and post-fix publish dry-run reports 0 warnings.
  - id: OBS-G-1
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: products/dart_tiledmap/lib/dart_tiledmap.dart
      line: 1
    claim: >-
      `dart doc --dry-run` exits 0 but still reports the pre-existing warning that the library has no library-level documentation comment.
    resolution: >-
      Waived for this verification scope: the warning is pre-existing documentation hygiene, not introduced by `313e0ab`, while package publish validation is zero-warning. It remains a candidate for a separate documentation pass rather than a blocker for this parser/serializer fix.
  - id: OBS-H-1
    kind: note
    axis: H
    severity: observation
    status: waived
    location:
      path: docs/reviews/code/products-dart-tiledmap/review-2026-12-14-23-45-products-dart-tiledmap-fix-verification.md
    claim: >-
      The earlier verification narrative used non-canonical machine values (`blockLevel: observation`, `status: fixed`) and therefore is retained only as immutable context, not operative approval evidence.
    resolution: >-
      Waived because this fresh schema-valid verification re-checks the same candidate SHA directly; the malformed report remains unmodified per create-only evidence policy.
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
  - products/dart_tiledmap/CHANGELOG.md
  - products/dart_tiledmap/README.md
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
  - products/dart_tiledmap/test/json_format_test.dart
  - products/dart_tiledmap/test/tmx_converter_test.dart
  - products/dart_tiledmap/test/tmx_group_converter_test.dart
---

# Code review: products/dart_tiledmap verification

## Вердикт: Approved (blockLevel: pass)

Кандидат `313e0ab228a8540d75a2594bb192de5782c9e798` закрывает все шесть open findings из `REVIEW-CODE-2026-12-14-32`. Открытых findings нет; два note — waived: pre-existing dartdoc warning и non-operative malformed evidence в старом immutable report.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 49 files (0 changed)`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+143: All tests passed!`.
- `git diff --check HEAD^..HEAD` — exit 0.
- `dart doc --dry-run .` — exit 0, `Found 1 warning and 0 errors`; warning — отсутствие library-level documentation comment в `lib/dart_tiledmap.dart`.
- `dart pub publish --dry-run` — exit 0, `Package has 0 warnings`, compressed archive 297 KB.
- `.github/workflows` в `products/dart_tiledmap` отсутствует; remote CI gate для этого репозитория не объявлен.
- Fresher overlay для `dart_tiledmap` не найден; template projection не требуется.

## Axis A — структурная корректность

Замечаний нет. JSON parser теперь различает форматные key/shape semantics, TMX converter рекурсивно сериализует groups/chunks, object/property/text semantics сохраняются, а base64 data path кодирует uint32 little-endian bytes до compression.

## Axis B — DNA alignment

Product-local architecture-dna/invariant file не найден; axis skipped.

## Axis C — ecosystem fit

Замечаний нет. Metadata указывает на фактический `syrokomskyi/dart_tiledmap` remote; зависимости не менялись; удалённый `convertToJson` не использовался fleet consumers.

## Axis D — forward-only compliance

Замечаний нет. Malformed TMX attributes, `%a0a0a4`, group misclassification и fake JSON API исправлены напрямую, без compatibility shim.

## Axis E — agent-facing clarity

Замечаний нет. Regression tests читают реальные fixtures и проверяют семантику, а README/CHANGELOG синхронизированы с actual API/metadata.

## Axis F — pragmatism

Замечаний нет. Изменение остаётся в parser/model/converter/test surface и не пытается реализовать полный JSON writer или спекулятивную Tiled 1.12 modernization.

## Axis G — blind spots

Открытых findings нет. JSON tilesets/objects/images, group recursion, chunks/data bytes, object shapes/properties, text formatting и publish metadata покрыты. Единственный residual — waived dartdoc warning.

## Axis H — fracture inference

Открытых findings нет. Предыдущий verification report malformed и не использовался как operative evidence; этот отчёт заново привязан к candidate SHA и свежему mechanical floor.

## Specification fit

| Требование | Статус | Evidence |
| --- | --- | --- |
| `parseJson` должен сохранять реальные Tiled JSON tilesets/objects/images | Done | `test/json_format_test.dart`, `TiledMap.parse`, `JsonParser`, `parseTiledImage` |
| Group layers должны сохранять `LayerType.group` и сериализоваться рекурсивно | Done | `test/tmx_group_converter_test.dart`, `Group.convert` |
| Infinite chunks должны round-trip через TMX converter | Done | `Chunk.convert`, `TileLayer._convertData`, `test/tmx_group_converter_test.dart` |
| Object shape/property/text semantics должны сохраняться в TMX | Done | `TiledObject.convert`, `Property.convert`, canonical lowercase text attributes |
| Publish metadata должен быть zero-warning | Done | `dart pub publish --dry-run` reports `Package has 0 warnings` |

## Questions for the author

Нет blocking questions.
