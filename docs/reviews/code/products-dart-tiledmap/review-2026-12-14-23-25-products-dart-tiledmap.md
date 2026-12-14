---
reviewId: REVIEW-CODE-2026-12-14-32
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
      path: products/dart_tiledmap/lib/src/tiled_map.dart
      line: 396
    claim: >-
      The advertised JSON parser drops or misreads core Tiled JSON structures. Runtime probes on shipped fixtures parsed every JSON tileset list as empty because the code reads XML-style singular `tileset`; object groups read `object` instead of JSON `objects`, so objectgroup.json yielded zero objects; flattened tileset image fields (`image`, `imagewidth`, `imageheight`) and singular object-valued children such as text/image/objectgroup are not handled; missing boolean object markers also throw once objects are reached.
    fix: >-
      Implement format-specific JSON key/shape handling for tilesets, object groups, flattened images, singular child objects, and optional boolean markers; add regression evidence comparing parsed fixture content rather than only map type.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/dart_tiledmap/lib/src/layer.dart
      line: 616
    claim: >-
      `Group` is constructed with `LayerType.imageLayer`, corrupting the public layer model for every parsed group. Its `convert` implementation then unconditionally throws `UnimplementedError`, so a valid map containing groups cannot be serialized.
    fix: >-
      Use `LayerType.group` and implement recursive group serialization with regression evidence on the infinite-map fixture.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_tiledmap/lib/src/objects/tiled_object.dart
      line: 106
    claim: >-
      TMX object serialization is lossy: ellipse/point/polygon/polyline markers and custom properties parsed from input are omitted from output. `ObjectGroup.defaultColorHex` is also `%a0a0a4` rather than the documented `#a0a0a4`, exposing a malformed color string.
    fix: >-
      Serialize supported object markers/point lists/properties faithfully, correct the default hex string, and add round-trip regression evidence.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_tiledmap/lib/src/objects/text.dart
      line: 73
    claim: >-
      Text object parsing/serialization uses camelCase XML attribute names (`fontFamily`, `pixelSize`, `hAlign`, `vAlign`) although the TMX specification and this file's own documentation require lowercase names (`fontfamily`, `pixelsize`, `halign`, `valign`). Non-default text formatting produced by Tiled is therefore ignored and re-emitted under non-interoperable names.
    fix: >-
      Read/write canonical lowercase TMX names and add regression evidence with non-default formatting.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/dart_tiledmap/lib/src/tile_map_converter.dart
      line: 4
    claim: >-
      Public `TileMapConverter.convertToJson` is a permanently throwing placeholder. A throwing unimplemented method in the exported converter API advertises a capability the library does not provide.
    fix: >-
      Either implement JSON conversion honestly or remove the unsupported public placeholder in this pre-1.0 API; record the decision in the changelog.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/dart_tiledmap/pubspec.yaml
      line: 3
    claim: >-
      Publish hygiene is not zero-warning: `dart pub publish --dry-run` exits 65 because CHANGELOG does not mention current version 0.12.0. Metadata also points at `signmotion/dart_tiledmap` while the actual remote is `syrokomskyi/dart_tiledmap`, and README usage contains obvious typo/double-semicolon defects.
    fix: >-
      Update changelog/version notes, canonical repository metadata, and README examples; re-run dry-run to zero warnings.
diffRange: products/dart_tiledmap:6bd9142c2ea85f0aa71796475793add67ad05022...HEAD
candidateSha: 538e098ab7c11c1c9dfdc67d7ccca99cfd0c8e71
filesReviewed:
  - products/dart_tiledmap/pubspec.yaml
  - products/dart_tiledmap/README.md
  - products/dart_tiledmap/CHANGELOG.md
  - products/dart_tiledmap/lib/dart_tiledmap.dart
  - products/dart_tiledmap/lib/src/chunk.dart
  - products/dart_tiledmap/lib/src/common/enums.dart
  - products/dart_tiledmap/lib/src/common/flips.dart
  - products/dart_tiledmap/lib/src/common/frame.dart
  - products/dart_tiledmap/lib/src/common/gid.dart
  - products/dart_tiledmap/lib/src/common/point.dart
  - products/dart_tiledmap/lib/src/common/property.dart
  - products/dart_tiledmap/lib/src/common/tiled_image.dart
  - products/dart_tiledmap/lib/src/converter.dart
  - products/dart_tiledmap/lib/src/editor_setting/chunk_size.dart
  - products/dart_tiledmap/lib/src/editor_setting/editor_setting.dart
  - products/dart_tiledmap/lib/src/editor_setting/export.dart
  - products/dart_tiledmap/lib/src/helpers.dart
  - products/dart_tiledmap/lib/src/layer.dart
  - products/dart_tiledmap/lib/src/objects/text.dart
  - products/dart_tiledmap/lib/src/objects/tiled_object.dart
  - products/dart_tiledmap/lib/src/parser.dart
  - products/dart_tiledmap/lib/src/template.dart
  - products/dart_tiledmap/lib/src/tile_map_converter.dart
  - products/dart_tiledmap/lib/src/tile_map_parser.dart
  - products/dart_tiledmap/lib/src/tiled_map.dart
  - products/dart_tiledmap/lib/src/tileset/grid.dart
  - products/dart_tiledmap/lib/src/tileset/terrain.dart
  - products/dart_tiledmap/lib/src/tileset/tile.dart
  - products/dart_tiledmap/lib/src/tileset/tile_offset.dart
  - products/dart_tiledmap/lib/src/tileset/tileset.dart
  - products/dart_tiledmap/lib/src/tileset/wang/wang_color.dart
  - products/dart_tiledmap/lib/src/tileset/wang/wang_set.dart
  - products/dart_tiledmap/lib/src/tileset/wang/wang_tile.dart
  - products/dart_tiledmap/lib/src/tsx_provider.dart
  - products/dart_tiledmap/test/complexmap_infinite_test.dart
  - products/dart_tiledmap/test/image_layer_test.dart
  - products/dart_tiledmap/test/isometric_staggered_test.dart
  - products/dart_tiledmap/test/isometric_test.dart
  - products/dart_tiledmap/test/layer_test.dart
  - products/dart_tiledmap/test/map_test.dart
  - products/dart_tiledmap/test/object_alignment_test.dart
  - products/dart_tiledmap/test/object_group_test.dart
  - products/dart_tiledmap/test/overflow_bug_test.dart
  - products/dart_tiledmap/test/parser_compare_test.dart
  - products/dart_tiledmap/test/parser_test.dart
  - products/dart_tiledmap/test/rectangle_map_test.dart
  - products/dart_tiledmap/test/tile_test.dart
  - products/dart_tiledmap/test/tileset_test.dart
  - products/dart_tiledmap/test/tmx_converter_test.dart
  - products/dart_tiledmap/test/tmx_object_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/dart_tiledmap/pubspec.yaml
  - products/dart_tiledmap/lib/src/layer.dart
  - products/dart_tiledmap/lib/src/objects/text.dart
  - products/dart_tiledmap/lib/src/objects/tiled_object.dart
  - products/dart_tiledmap/lib/src/parser.dart
  - products/dart_tiledmap/lib/src/tile_map_converter.dart
  - products/dart_tiledmap/lib/src/tile_map_parser.dart
  - products/dart_tiledmap/lib/src/tiled_map.dart
  - products/dart_tiledmap/lib/src/tileset/tileset.dart
---

# Code review: products/dart_tiledmap full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical tests are green, but the advertised JSON format path is structurally broken and grouped maps cannot round-trip through the public TMX converter.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 47 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+134: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — exit 65, one warning: CHANGELOG doesn't mention current version `0.12.0`.
- Working tree before review was clean.

## Ось A — структурная корректность

OBS-A-1..OBS-A-5. Probe evidence: `testcsv.json`, compressed variants, isometric JSON, and complexmap JSON all produced `tilesets 0`; `objectgroup.json` produced `objects 0`. Existing parser-compare tests assert only `map.type`, so they cannot detect this content loss.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Repository metadata points at the wrong GitHub organization. No fleet consumer currently calls `convertToJson`, so a pre-1.0 API correction is feasible.

## Ось D — forward-only compliance

Fix parser/serializer semantics canonically. Do not preserve malformed `%` color or camelCase TMX attributes for compatibility; TMX interoperability is the contract.

## Ось E — ясность для агентов

README examples contain typo/double semicolon. Publish warning is concrete and easy to eliminate.

## Ось F — прагматизм

JSON output is not currently documented in README and is unused in the fleet. If full implementation would require a separate format mapper rather than the XML-centric converter abstraction, removing the placeholder is the honest pre-1.0 correction.

## Ось G — слепые зоны

Current +134 tests miss JSON tilesets/objects/images, group layer type/serialization, object shape round-trip, text formatting attributes, and publish metadata.

## Ось H — вывод о переломе

OBS-A-1/OBS-A-2 hard-block because JSON parsing is advertised and grouped TMX conversion throws.

## Соответствие спецификации

README explicitly documents `TileMapParser.parseJson`; Tiled JSON is not merely XML with singular/plural keys changed, so the parser must model the actual format. TMX serialization must preserve valid parsed input.

## Вопросы автору

Нет блокирующих вопросов.
