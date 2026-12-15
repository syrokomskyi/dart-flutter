---
reviewId: REVIEW-CODE-2026-12-15-24
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/tiled_map.dart
      line: 337
    claim: >-
      `TileMapParser.parseJson` silently drops every tileset. Tiled JSON stores them in the plural `tilesets` array, but `TiledMap.parse` asks the format-neutral parser for singular XML-style `tileset` children. Consequently a valid JSON map such as the repository's own `testcsv.json` parses with zero tilesets while layer GIDs remain, making image/tile lookup impossible without any error.
    fix: >-
      Parse tilesets format-specifically (`tileset` children for XML, the `tilesets` array for JSON) and pin a JSON regression that proves tileset count, image metadata, properties, and tile lookup rather than only map type.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/parser.dart
      line: 62
    claim: >-
      The JSON parser does not model Tiled's JSON node shapes. `getChildren` assumes every non-null value is a `List`, but singleton nodes such as `grid`, `tileoffset`, `objectgroup`, and `text` are JSON objects; tileset/tile/layer `image` is a scalar string plus `imagewidth`/`imageheight`; object `ellipse` and `point` are optional booleans. The repository's valid `objectgroup.json` therefore fails on the rectangle object with a missing-required-field `ParsingException`, and once plural tilesets are exposed, valid tileset JSON hits casts or silently loses image, grid, collision, and text metadata.
    fix: >-
      Teach `JsonParser` to accept singleton object values as one child, decode JSON image fields explicitly at image-owning call sites, treat absent `ellipse`/`point` as false, and parse JSON text objects. Add direct regressions using `objectgroup.json` and `testcsv.json` rather than synthetic-only shapes.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/objects/text.dart
      line: 72
    claim: >-
      Text object styling is read with camelCase keys (`fontFamily`, `pixelSize`, `hAlign`, `vAlign`) although both TMX attributes and Tiled JSON fields are lowercase (`fontfamily`, `pixelsize`, `halign`, `valign`). Only `wrap` survives because it is already lowercase; font, size, and alignment are silently replaced by defaults.
    fix: >-
      Read the lowercase format keys and add XML plus JSON regressions proving every non-default text attribute survives.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/tileset/terrain.dart
      line: 26
    claim: >-
      Terrain metadata is unreachable or corrupt. XML stores terrain entries below `<terraintypes><terrain .../>`, but the tileset parser looks for direct `terrains` children; even when JSON's direct `terrains` array is used, `Terrain.parse` reads the local tile id from the `name` attribute instead of `tile`, so valid input either disappears or throws a missing-field error. The repository fixture `map_with_empty_terrains.tmx` contains three terrain definitions that are never surfaced.
    fix: >-
      Parse XML terrain entries through the `terraintypes` container, read the `tile` field for both formats, and pin names, tile ids, and tile terrain indexes from the existing fixture.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_tile.dart
      line: 37
    claim: >-
      Wang tile data is dropped and corrupted. XML `<wangtile>` elements are direct children of `<wangset>`, but the parser asks for a plural `wangtiles` child; the comma-separated eight-index wangid is then packed pairwise into synthetic uint32 values instead of preserved as the documented color indexes; JSON's decoded `List<dynamic>` does not satisfy `as List<int>`; and modern JSON's unified `colors` array is ignored entirely. The existing isometric fixtures contain 24 wang tiles, yet none are exposed.
    fix: >-
      Parse singular XML wangtile children, preserve modern eight-index wangids, decode legacy 32-bit wangids deliberately if encountered, cast JSON lists dynamically, expose unified colors without breaking the legacy corner/edge accessors, and pin the existing fixture's first and last wang tiles.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/layer.dart
      line: 533
    claim: >-
      Group-layer semantics are internally inconsistent: the `Group` constructor reports `LayerType.imageLayer` instead of `LayerType.group`, and `TiledMap.objectById` scans only top-level object groups even though `layerByName` explicitly supports recursive groups. A consumer filtering by declared type misclassifies groups, and objects inside grouped object layers are invisible to the documented unique-id lookup.
    fix: >-
      Return `LayerType.group` from `Group`, make object lookup traverse groups recursively and cache the result, and pin both behaviors with direct regressions.
  - id: OBS-A-7
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/tileset/tileset.dart
      line: 225
    claim: >-
      Generated tile rectangles are wrong in two ways. `_generateTiles` ignores `margin` and `spacing` even though `computeDrawRect` correctly includes them, and an explicit `<tile>` used only for properties/animation replaces the generated tile wholesale while `Tile.parse` manufactures a zero-size rectangle when x/y/width/height are absent. Thus a normal atlas tile with metadata loses its correct source rectangle.
    fix: >-
      Generate atlas rectangles with margin and spacing, represent absent explicit sub-rectangle data as absent rather than zero-sized, merge explicit tile metadata with generated rectangle data when the file does not override it, and pin a property-bearing tile plus a spacing/margin atlas.
  - id: OBS-A-8
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/layer.dart
      line: 218
    claim: >-
      Several valid TMX forms are rejected or dropped: an image layer may omit its optional `<image>` child but parsing requires one; unencoded layer data may be represented by `<tile gid="..."/>` children but the parser only accepts a single text node and returns null; and `<grid>` orientation defaults to orthogonal in the format but is required here. These are not unknown forward-compatible fields — they are documented forms of already supported elements.
    fix: >-
      Accept imageless image layers as an empty `TiledImage`, decode unencoded tile-child data for layers and chunks, default missing grid orientation to orthogonal, and add focused fixtures/tests for each form.
  - id: OBS-A-9
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/layer.dart
      line: 419
    claim: >-
      `ObjectGroup.defaultColorHex` is the invalid string `%a0a0a4` rather than the documented `#a0a0a4`. An object group without an explicit color therefore exposes malformed hex even though the parsed color falls back to the intended gray.
    fix: >-
      Correct the constant and pin the default hex/color pair.
  - id: OBS-A-10
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/tiled_dart/packages/tiled/lib/src/tile_map_parser.dart
      line: 15
    claim: >-
      A non-TMX XML document is rejected by throwing the bare string `XML is not in TMX format`. This bypasses typed error handling and contradicts the package's own `ParsingException` discipline.
    fix: >-
      Throw a deliberate exception object with the same public message and update the regression from bare-string equality to type plus message.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/README.md
      line: 1
    claim: >-
      The package README is a git symlink to `../../README.md`. On the Windows working tree it is a 15-byte file containing that path, and `dart pub publish --dry-run` packages it as `<1 KB`; consumers of the packed artifact do not receive the real usage documentation even though validation reports zero warnings.
    fix: >-
      Materialize package-owned README content in `packages/tiled/README.md` (or otherwise make the packed artifact self-contained) and prove the dry-run archive reports a real README size/content rather than a symlink target.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/tiled_dart/packages/tiled/test/parser_compare_test.dart
      line: 88
    claim: >-
      The parser comparison suite is a stillborn oracle: every test only compares `map.type`, a value that is constant for all valid maps, while the valid `objectgroup.json` fixture is never parsed at all. Terrain, wang, group, image, text, and tileset regressions therefore remain invisible despite a green 126-test suite.
    fix: >-
      Replace type-only comparisons with semantic JSON/XML equivalence checks for tilesets, layers, object shapes, text, terrain, wang data, and image metadata; parse the existing objectgroup JSON fixture directly.
diffRange: products/tiled_dart:1508bb4b9cfe1827032dd653d4cfb0e7a4834f3b...1508bb4b9cfe1827032dd653d4cfb0e7a4834f3b
candidateSha: 1508bb4b9cfe1827032dd653d4cfb0e7a4834f3b
filesReviewed:
  - products/tiled_dart/README.md
  - products/tiled_dart/CHANGELOG.md
  - products/tiled_dart/melos.yaml
  - products/tiled_dart/pubspec.yaml
  - products/tiled_dart/.github/workflows/cicd.yaml
  - products/tiled_dart/packages/tiled/pubspec.yaml
  - products/tiled_dart/packages/tiled/README.md
  - products/tiled_dart/packages/tiled/lib/tiled.dart
  - products/tiled_dart/packages/tiled/lib/src/parser.dart
  - products/tiled_dart/packages/tiled/lib/src/tile_map_parser.dart
  - products/tiled_dart/packages/tiled/lib/src/tiled_map.dart
  - products/tiled_dart/packages/tiled/lib/src/layer.dart
  - products/tiled_dart/packages/tiled/lib/src/chunk.dart
  - products/tiled_dart/packages/tiled/lib/src/objects/tiled_object.dart
  - products/tiled_dart/packages/tiled/lib/src/objects/text.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/tileset.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/tile.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/terrain.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_set.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_tile.dart
  - products/tiled_dart/packages/tiled/test/parser_compare_test.dart
  - products/tiled_dart/packages/tiled/test/parser_test.dart
  - products/tiled_dart/packages/tiled/test/map_test.dart
  - products/tiled_dart/packages/tiled/test/tile_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/tiled_dart/README.md
  - products/tiled_dart/packages/tiled/README.md
  - products/tiled_dart/packages/tiled/lib/src/parser.dart
  - products/tiled_dart/packages/tiled/lib/src/tile_map_parser.dart
  - products/tiled_dart/packages/tiled/lib/src/tiled_map.dart
  - products/tiled_dart/packages/tiled/lib/src/layer.dart
  - products/tiled_dart/packages/tiled/lib/src/objects/tiled_object.dart
  - products/tiled_dart/packages/tiled/lib/src/objects/text.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/tileset.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/tile.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/terrain.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_set.dart
  - products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_tile.dart
  - products/tiled_dart/packages/tiled/test
---

# Code review: products/tiled_dart

## Verdict: Needs revision (blockLevel: warning)

The mechanical floor is green at candidate SHA `1508bb4b9cfe1827032dd653d4cfb0e7a4834f3b` on branch `parse_multilinetext_fix`: strict Flutter analysis, format, `dart doc --dry-run`, 126 Flutter tests, and publish dry-run all pass. That green floor is misleading: semantic review found silent loss of valid JSON tilesets, broken object JSON parsing, terrain/wang data loss, group misclassification, incorrect generated tile rectangles, and a package README artifact that contains only a symlink target. Twelve findings are open; no source or test files were edited during review.

## Mechanical floor

- `flutter pub get` in `packages/tiled` — exit 0.
- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 43 files (0 changed)`.
- `flutter analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `flutter test --concurrency=1` — exit 0, `+126: All tests passed!`.
- `flutter pub outdated` — direct and dev dependencies up-to-date; only constrained transitive packages have newer versions (`material_color_utilities`, `package_config`, `test_api`).
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`.
- `dart pub publish --dry-run` — exit 0, `Package has 0 warnings and 1 hint`; the sole hint is upstream version lineage (`0.10.2` earlier than latest published `0.12.0`). README is packaged as `<1 KB` because it is the symlink target text.

## Axis A — structural correctness

Critical format-semantic defects are present in JSON tileset/object parsing; warning-level data loss affects text, terrain, wang, group, tile rectangle, layer, object-group color, and typed error behavior. The issues are not speculative style concerns: valid repository fixtures and documented TMX/JSON forms demonstrate them.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

The package depends on Flutter solely for `dart:ui` types (`Color`, `Rect`) even though it is described as a Dart Tiled library. That is an existing architectural choice compatible with Flame and not flagged in this pass. Dependencies are otherwise current within constraints.

## Axis D — forward-only compliance

The parser keeps legacy corner/edge Wang accessors and old Tiled forms. Fixes should preserve existing valid behavior while adding correct modern/unified representations deliberately; no wrapper-only compatibility layer is recommended.

## Axis E — agent-facing clarity

Public documentation says `parseJson` supports JSON maps, but the implementation drops tilesets and tests validate only a constant enum. The package README is not self-contained in the publish artifact. These surfaces actively mislead future agents and consumers.

## Axis F — pragmatism

The required fixes are localized to the parser/model layer and tests. No full Tiled 1.12 modernization is required for this pass: oblique maps, capsule objects, transformations, custom class properties, and other genuinely unsupported newer features remain outside scope unless separately specified.

## Axis G — blind spots

The largest blind spot is JSON semantic equivalence. Existing tests load JSON fixtures but do not inspect tilesets or object shapes, so critical format loss is invisible. Terrain and wang fixture content is likewise unasserted. Red-first regressions must use the real fixtures before implementation.

## Axis H — breaking-point conclusion

This pass should not merge as-is under the sweep's zero-defect standard. Twelve findings require resolution or explicit operator waiver. Mechanical green is necessary but insufficient evidence here.

## Specification fit

The implementation currently does not fit the documented TMX/JSON forms it already claims to parse. The audit deliberately does not require full modernization to every Tiled 1.12 feature; it requires correct behavior for fields and model types already represented in this package.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Product-local parser defects do not create a fleet rule |
| README | Yes | Package README must be self-contained in the publish artifact; root usage text should remain accurate |
| CHANGELOG | Yes | User-visible parsing corrections belong in the Unreleased sections |
| Compass XML | No | Compass headers are not used in this product |
| architecture-dna.md | No | No new fleet invariant identified |
| Templates | No | This product is not part of the Fresher-generated README overlay inventory observed in this pass |
| Generated artifacts | No | Parser fixtures are source-of-truth test inputs, not generated artifacts |

## Questions for the author

No blocking questions. The scope recommendation is to fix already represented TMX/JSON forms, not to implement the entire current Tiled specification.
