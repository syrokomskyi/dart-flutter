---
reviewId: REVIEW-CODE-2026-12-15-25
date: '2026-12-15'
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
    path: products/tiled_dart/packages/tiled/lib/src/tiled_map.dart
    line: 337
  claim: '`TileMapParser.parseJson` silently drops every tileset. Tiled JSON stores them in the plural
    `tilesets` array, but `TiledMap.parse` asks the format-neutral parser for singular XML-style `tileset`
    children. Consequently a valid JSON map such as the repository''s own `testcsv.json` parses with zero
    tilesets while layer GIDs remain, making image/tile lookup impossible without any error.'
  fix: Parse tilesets format-specifically (`tileset` children for XML, the `tilesets` array for JSON)
    and pin a JSON regression that proves tileset count, image metadata, properties, and tile lookup rather
    than only map type.
  resolution: 'Resolved in product commit `f3a934f fix: restore tiled format parsing contracts`: `TiledMap.parse`
    now selects the plural `tilesets` array for JSON and singular `tileset` children for XML. The real
    `testcsv.json` regression verifies the basketball tileset, `icons.png` metadata, tile properties,
    and decoded finite layer data. Red-first evidence before source edits: expected one tileset, actual
    zero.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/parser.dart
    line: 62
  claim: The JSON parser does not model Tiled's JSON node shapes. `getChildren` assumes every non-null
    value is a `List`, but singleton nodes such as `grid`, `tileoffset`, `objectgroup`, and `text` are
    JSON objects; tileset/tile/layer `image` is a scalar string plus `imagewidth`/`imageheight`; object
    `ellipse` and `point` are optional booleans. The repository's valid `objectgroup.json` therefore fails
    on the rectangle object with a missing-required-field `ParsingException`, and once plural tilesets
    are exposed, valid tileset JSON hits casts or silently loses image, grid, collision, and text metadata.
  fix: Teach `JsonParser` to accept singleton object values as one child, decode JSON image fields explicitly
    at image-owning call sites, treat absent `ellipse`/`point` as false, and parse JSON text objects.
    Add direct regressions using `objectgroup.json` and `testcsv.json` rather than synthetic-only shapes.
  resolution: 'Resolved in `f3a934f`: `JsonParser` accepts singleton object children, image-owning tileset/tile/image-layer
    call sites decode scalar `image` plus `imagewidth`/`imageheight`, absent `ellipse`/`point` default
    to false, and JSON text objects are parsed. The same semantic pass exposed and fixed finite JSON tile-layer
    `data` being dropped. Red-first evidence: the real objectgroup regression expected five objects and
    saw zero; post-fix JSON/TMX objectgroup equivalence and singleton grid/tileoffset/collision/text regressions
    pass.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/objects/text.dart
    line: 72
  claim: Text object styling is read with camelCase keys (`fontFamily`, `pixelSize`, `hAlign`, `vAlign`)
    although both TMX attributes and Tiled JSON fields are lowercase (`fontfamily`, `pixelsize`, `halign`,
    `valign`). Only `wrap` survives because it is already lowercase; font, size, and alignment are silently
    replaced by defaults.
  fix: Read the lowercase format keys and add XML plus JSON regressions proving every non-default text
    attribute survives.
  resolution: 'Resolved in `f3a934f`: text parsing now reads the documented lowercase `fontfamily`, `pixelsize`,
    `halign`, and `valign` keys in both formats. Red-first evidence: expected font family `serif`, actual
    default `sans-serif`; XML and JSON non-default text regressions now pass.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/tileset/terrain.dart
    line: 26
  claim: Terrain metadata is unreachable or corrupt. XML stores terrain entries below `<terraintypes><terrain
    .../>`, but the tileset parser looks for direct `terrains` children; even when JSON's direct `terrains`
    array is used, `Terrain.parse` reads the local tile id from the `name` attribute instead of `tile`,
    so valid input either disappears or throws a missing-field error. The repository fixture `map_with_empty_terrains.tmx`
    contains three terrain definitions that are never surfaced.
  fix: Parse XML terrain entries through the `terraintypes` container, read the `tile` field for both
    formats, and pin names, tile ids, and tile terrain indexes from the existing fixture.
  resolution: 'Resolved in `f3a934f`: XML terrain entries are read through `terraintypes`, `Terrain.parse`
    reads the `tile` field, and JSON tile terrain arrays preserve empty positions. Red-first evidence:
    expected three terrain definitions from the existing fixture, actual zero; names, tile ids, and tile
    terrain indexes now pass.'
- id: OBS-A-5
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_tile.dart
    line: 37
  claim: Wang tile data is dropped and corrupted. XML `<wangtile>` elements are direct children of `<wangset>`,
    but the parser asks for a plural `wangtiles` child; the comma-separated eight-index wangid is then
    packed pairwise into synthetic uint32 values instead of preserved as the documented color indexes;
    JSON's decoded `List<dynamic>` does not satisfy `as List<int>`; and modern JSON's unified `colors`
    array is ignored entirely. The existing isometric fixtures contain 24 wang tiles, yet none are exposed.
  fix: Parse singular XML wangtile children, preserve modern eight-index wangids, decode legacy 32-bit
    wangids deliberately if encountered, cast JSON lists dynamically, expose unified colors without breaking
    the legacy corner/edge accessors, and pin the existing fixture's first and last wang tiles.
  resolution: 'Resolved in `f3a934f`: XML `wangtile` direct children are parsed, modern eight-index wangids
    are preserved, legacy hexadecimal packed ids decode in wang-index order, JSON integer lists cast dynamically,
    and unified `colors` are exposed while legacy corner/edge accessors remain populated for legacy/typed
    forms. Red-first evidence: expected 24 wang tiles in the isometric fixture, actual zero; first/last
    wangids, modern JSON colors, and legacy hex decoding now pass.'
- id: OBS-A-6
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/layer.dart
    line: 533
  claim: 'Group-layer semantics are internally inconsistent: the `Group` constructor reports `LayerType.imageLayer`
    instead of `LayerType.group`, and `TiledMap.objectById` scans only top-level object groups even though
    `layerByName` explicitly supports recursive groups. A consumer filtering by declared type misclassifies
    groups, and objects inside grouped object layers are invisible to the documented unique-id lookup.'
  fix: Return `LayerType.group` from `Group`, make object lookup traverse groups recursively and cache
    the result, and pin both behaviors with direct regressions.
  resolution: 'Resolved in `f3a934f`: `Group` now reports `LayerType.group`, and `TiledMap.objectById`
    recursively traverses groups before caching object ids. Red-first evidence: a constructed group reported
    `LayerType.imageLayer`, and a nested object lookup returned null; both regressions now pass.'
- id: OBS-A-7
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/tileset/tileset.dart
    line: 225
  claim: Generated tile rectangles are wrong in two ways. `_generateTiles` ignores `margin` and `spacing`
    even though `computeDrawRect` correctly includes them, and an explicit `<tile>` used only for properties/animation
    replaces the generated tile wholesale while `Tile.parse` manufactures a zero-size rectangle when x/y/width/height
    are absent. Thus a normal atlas tile with metadata loses its correct source rectangle.
  fix: Generate atlas rectangles with margin and spacing, represent absent explicit sub-rectangle data
    as absent rather than zero-sized, merge explicit tile metadata with generated rectangle data when
    the file does not override it, and pin a property-bearing tile plus a spacing/margin atlas.
  resolution: 'Resolved in `f3a934f`: generated atlas rectangles include margin and spacing, absent explicit
    sub-rectangle data remains absent rather than zero-sized, and explicit property/animation tiles inherit
    the generated atlas rectangle unless the file overrides it. Red-first evidence: the property-bearing
    tile had a zero rectangle and the margin/spacing tile was at `(16,0)` rather than `(19,2)`; both regressions
    now pass.'
- id: OBS-A-8
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/layer.dart
    line: 218
  claim: 'Several valid TMX forms are rejected or dropped: an image layer may omit its optional `<image>`
    child but parsing requires one; unencoded layer data may be represented by `<tile gid="..."/>` children
    but the parser only accepts a single text node and returns null; and `<grid>` orientation defaults
    to orthogonal in the format but is required here. These are not unknown forward-compatible fields
    — they are documented forms of already supported elements.'
  fix: Accept imageless image layers as an empty `TiledImage`, decode unencoded tile-child data for layers
    and chunks, default missing grid orientation to orthogonal, and add focused fixtures/tests for each
    form.
  resolution: 'Resolved in `f3a934f`: imageless image layers produce an empty `TiledImage`, unencoded
    `<tile gid>` data is decoded for layers and chunks, and missing grid orientation defaults to orthogonal.
    Red-first evidence: the imageless layer threw `ParsingException`, unencoded layer data was null, and
    missing grid orientation threw; all three forms plus chunk coverage now pass.'
- id: OBS-A-9
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/layer.dart
    line: 419
  claim: '`ObjectGroup.defaultColorHex` is the invalid string `%a0a0a4` rather than the documented `#a0a0a4`.
    An object group without an explicit color therefore exposes malformed hex even though the parsed color
    falls back to the intended gray.'
  fix: Correct the constant and pin the default hex/color pair.
  resolution: 'Resolved in `f3a934f`: `ObjectGroup.defaultColorHex` is `#a0a0a4`, matching `ObjectGroup.defaultColor`.
    Red-first evidence: the constant was `%a0a0a4`; the default hex/color pair regression now passes.'
- id: OBS-A-10
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/lib/src/tile_map_parser.dart
    line: 15
  claim: A non-TMX XML document is rejected by throwing the bare string `XML is not in TMX format`. This
    bypasses typed error handling and contradicts the package's own `ParsingException` discipline.
  fix: Throw a deliberate exception object with the same public message and update the regression from
    bare-string equality to type plus message.
  resolution: 'Resolved in `f3a934f`: non-TMX XML now throws `ParsingException` with the same public reason.
    The legacy bare-string expectation was updated to assert type, root name, found value, and reason.
    Red-first evidence: the thrown value was the bare string `XML is not in TMX format`, not a `ParsingException`.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/README.md
    line: 1
  claim: The package README is a git symlink to `../../README.md`. On the Windows working tree it is a
    15-byte file containing that path, and `dart pub publish --dry-run` packages it as `<1 KB`; consumers
    of the packed artifact do not receive the real usage documentation even though validation reports
    zero warnings.
  fix: Materialize package-owned README content in `packages/tiled/README.md` (or otherwise make the packed
    artifact self-contained) and prove the dry-run archive reports a real README size/content rather than
    a symlink target.
  resolution: 'Resolved in `f3a934f`: `packages/tiled/README.md` is materialized as a regular file (`120000
    => 100644`) with corrected self-contained usage documentation. Publish dry-run in a clean copy packages
    README.md as 2 KB, exits 0, and reports 0 warnings; the only remaining hint is the pre-existing upstream
    0.12.0 versus local 0.10.2 lineage.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/tiled_dart/packages/tiled/test/parser_compare_test.dart
    line: 88
  claim: 'The parser comparison suite is a stillborn oracle: every test only compares `map.type`, a value
    that is constant for all valid maps, while the valid `objectgroup.json` fixture is never parsed at
    all. Terrain, wang, group, image, text, and tileset regressions therefore remain invisible despite
    a green 126-test suite.'
  fix: Replace type-only comparisons with semantic JSON/XML equivalence checks for tilesets, layers, object
    shapes, text, terrain, wang data, and image metadata; parse the existing objectgroup JSON fixture
    directly.
  resolution: 'Resolved in `f3a934f`: type-only comparisons were replaced with recursive semantic JSON/TMX
    equivalence checks for map dimensions, tilesets, image metadata, properties, generated tile rectangles,
    layer hierarchy/data, object shapes, and text; `objectgroup.json` is parsed directly, and terrain/wang
    fixture semantics are asserted. The stronger oracle exposed finite JSON layer data loss, which was
    fixed before verification. All eight parser-compare tests pass.'
diffRange: products/tiled_dart:1508bb4b9cfe1827032dd653d4cfb0e7a4834f3b...f3a934f02b37406fcec28b01f7c8196ad390b605
candidateSha: f3a934f02b37406fcec28b01f7c8196ad390b605
filesReviewed: &id001
- products/tiled_dart/CHANGELOG.md
- products/tiled_dart/README.md
- products/tiled_dart/packages/tiled/CHANGELOG.md
- products/tiled_dart/packages/tiled/README.md
- products/tiled_dart/packages/tiled/lib/src/common/tiled_image.dart
- products/tiled_dart/packages/tiled/lib/src/layer.dart
- products/tiled_dart/packages/tiled/lib/src/objects/text.dart
- products/tiled_dart/packages/tiled/lib/src/objects/tiled_object.dart
- products/tiled_dart/packages/tiled/lib/src/parser.dart
- products/tiled_dart/packages/tiled/lib/src/tile_map_parser.dart
- products/tiled_dart/packages/tiled/lib/src/tiled_map.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/grid.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/terrain.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/tile.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/tileset.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_set.dart
- products/tiled_dart/packages/tiled/lib/src/tileset/wang/wang_tile.dart
- products/tiled_dart/packages/tiled/test/format_contract_regression_test.dart
- products/tiled_dart/packages/tiled/test/parser_compare_test.dart
- products/tiled_dart/packages/tiled/test/parser_test.dart
contractSemantics: reviewed
contractImpactSurfaces: *id001
---

# Code review: products/tiled_dart fix verification

## Verdict: Approved (blockLevel: pass)

All twelve open findings from the tiled_dart audit report at `docs/reviews/code/products-tiled-dart/review-2026-12-15-05-13-products-tiled-dart.md` are resolved in product commit `f3a934f fix: restore tiled format parsing contracts`. No open code findings remain on candidate SHA `f3a934f02b37406fcec28b01f7c8196ad390b605`.

## Red-first evidence

Before source edits, the new regression file contained 15 tests and all 15 failed against the unmodified candidate while the pre-existing 126-test suite remained green. The failures were exact rather than incidental compile errors: JSON tilesets were empty, objectgroup objects were empty, modern wang data was absent, text font family stayed `sans-serif`, terrain and wangtile lists were empty, groups reported `imageLayer`, nested object lookup returned null, atlas rectangles were zero or ignored margin/spacing, imageless layers and missing grid orientation threw, unencoded data was null, the object-group hex constant was malformed, and non-TMX XML threw a bare string.

After the initial fixes, the strengthened semantic JSON/TMX oracle exposed one additional silent-drop defect in the same audit scope: finite JSON tile-layer `data` was never decoded. That defect was fixed before the product commit and is covered by both the regression file and semantic comparisons.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` in `packages/tiled` - exit 0, `Formatted 44 files (0 changed)`.
- `flutter analyze --fatal-infos --fatal-warnings` - exit 0, `No issues found!`.
- `flutter test --concurrency=1` - exit 0, `+143: All tests passed!`.
- `flutter pub outdated` - exit 0; direct and dev dependencies are up-to-date. Only constrained transitive packages have newer versions (`material_color_utilities`, `package_config`, `test_api`).
- `dart doc --dry-run` - exit 0, `Found 0 warnings and 0 errors`.
- `dart pub publish --dry-run` in a clean copy excluding `.dart_tool`/`build` - exit 0, `Package has 0 warnings and 1 hint`; compressed archive 292 KB; `README.md` is packaged as 2 KB. The sole hint is pre-existing upstream version lineage (`0.10.2` earlier than latest published `0.12.0`), not a code defect.
- Product working tree after commit `f3a934f` - clean.
- Fresher overlay check - no `tiled`/`tiled_dart` overlay exists under `products/dart_flutter_fresher`; no template projection was required.

## Axis A - structural correctness

The parser now models the actual TMX and JSON node shapes instead of forcing XML names onto JSON. Valid finite JSON maps keep tilesets and layer data, object shapes parse with optional booleans, singleton metadata objects work, text/terrain/wang semantics survive, groups and object lookup behave consistently, and generated tile rectangles match atlas geometry.

## Axis B - DNA alignment

No product-local architecture-dna/invariant file was found. This axis remains skipped rather than treated as a defect.

## Axis C - ecosystem fit

No dependency was added or changed. The package remains inside the existing melos workspace; publish validation is green and the packed README is now self-contained.

## Axis D - forward-only compliance

The incorrect bare-string throw, zero-sized synthetic rectangles, wrong group type, malformed default color, and type-only oracle were corrected directly. Modern unified Wang colors are exposed without removing legacy corner/edge accessors needed for older files.

## Axis E - agent-facing clarity

README examples now name `parseTmx`, use the current `tsxList` API, and compile conceptually against public types. Root and package changelogs record the user-visible parsing corrections. The package README is real content rather than a symlink target.

## Axis F - pragmatism

The implementation is localized to parser/model code, documentation, and tests. It deliberately does not attempt full Tiled 1.12 modernization or unrelated CI/dependency churn.

## Axis G - blind spots

The largest blind spot is materially reduced: semantic JSON/TMX comparisons now exercise recursive layer structure, tilesets, image metadata, object shapes, text, data decoding, terrain, and wang data. Remaining out-of-scope Tiled features are unchanged and not falsely claimed as supported.

## Axis H - breaking-point conclusion

No open warning or observation-level code findings remain. Strict analysis, formatting, 143 tests, dartdoc, dependency freshness, and publish validation are green; the only publish hint is immutable upstream version lineage.

## Specification fit

The implementation now fits the documented TMX/JSON forms it already claims to parse. Scope remains limited to represented model types rather than every current Tiled editor feature.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Product-local parser defects do not create a fleet rule |
| README | Already updated | Root/package usage documentation corrected and package copy materialized |
| CHANGELOG | Already updated | User-visible parsing corrections recorded in root and package changelogs |
| Compass XML | No | Compass headers are not used in this product |
| architecture-dna.md | No | No new fleet invariant identified |
| Templates | No | No tiled_dart Fresher overlay exists |
| Generated artifacts | No | Test fixtures remain source-of-truth inputs |

## Questions for the author

No blocking questions.
