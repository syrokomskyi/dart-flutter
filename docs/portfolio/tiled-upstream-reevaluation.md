# `tiled_dart` upstream re-evaluation

Date: 2026-12-18  
Decision context: ADR-0008 portfolio boundary residual  
Upstream evaluated: `flame-engine/tiled.dart` `main` at `d40b1fb0960af9b8c0b151a4495ecae935481473`  
Local evidence branch: `syrokomskyi/tiled.dart` `parse_multilinetext_fix` at `7363d078d15df86ecca0372d9fe5e5838ba6ccd8`

## Method

The behavioral expectations in the local fork's `packages/tiled/test/format_contract_regression_test.dart` were ported mechanically into a pristine clone of current upstream:

- `TileMapParser.parseJson/parseTmx` was adapted to the current upstream `TiledMap.parseJson/parseTmx` API;
- Flutter/dart:ui test types were adapted to upstream's pure-Dart `package:test` and `dart:math` types;
- no fleet modernization or controlled `dart_tiledmap` code was ported.

The unmodified upstream suite was then run separately. Result: **168/168 upstream tests passed**. This means the evidence below represents uncovered behavioral gaps, not a failing upstream baseline.

The adapted evidence harness contains 18 tests. Against unmodified upstream, **3 passed and 15 failed**. After the narrow text-attribute patch in upstream PR #104, the two text-attribute expectations pass in the focused harness and the full upstream suite is **170/170** when the unrelated evidence harness is excluded.

## Evidence matrix

|   # | Behavioral expectation                                                                   | Unmodified upstream result | Assessment                                                                                                                                                                                            |
| --: | ---------------------------------------------------------------------------------------- | -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | Real JSON fixture parses tileset/image metadata and CSV tile data                        | pass                       | Already covered by current upstream.                                                                                                                                                                  |
|   2 | Real JSON fixture parses ellipse/rectangle/polygon/polyline and presence of text objects | pass                       | Already covered by current upstream.                                                                                                                                                                  |
|   3 | Modern JSON Wang set parses unified `colors` and array `wangid` values                   | fail                       | Definite `List<dynamic>` to `List<int>` runtime failure for documented JSON `wangid`; unified `colors` is also an upstream API/model gap because upstream still exposes only corner/edge color lists. |
|   4 | JSON singleton grid, tileoffset, collision object, and lowercase text fields             | fail                       | Grid, tileoffset, and collision assertions were reached before the failure; lowercase `fontfamily`/`pixelsize`/`halign`/`valign` were not parsed. Addressed narrowly by PR #104.                      |
|   5 | TMX lowercase text attributes                                                            | fail                       | Valid TMX attributes silently fell back to defaults. Addressed narrowly by PR #104.                                                                                                                   |
|   6 | Legacy TMX `<terraintypes>` fixture parses terrain entries                               | fail                       | Legacy TMX parser gap; upstream currently looks for direct `terrains` children rather than the documented `<terraintypes>` wrapper.                                                                   |
|   7 | TMX `<wangset>` parses direct `<wangtile>` children                                      | fail                       | Upstream looks for a non-format `wangtiles` wrapper; documented TMX uses direct `<wangtile>` children.                                                                                                |
|   8 | Legacy hexadecimal wangid `0xCECECECE` decodes in Wang index order                       | fail                       | Documented pre-1.5 representation currently throws a byte-range error instead of decoding.                                                                                                            |
|   9 | `Group.type` is `LayerType.group`                                                        | fail                       | Definite object-model defect: constructor currently uses `LayerType.imageLayer`.                                                                                                                      |
|  10 | `objectById` finds objects nested inside groups                                          | fail                       | Definite lookup gap: cache scans only top-level `ObjectGroup` layers even though object IDs are map-wide.                                                                                             |
|  11 | Property-bearing atlas tiles keep generated image rectangles                             | fail                       | Explicit `<tile>` entries receive a zero rectangle even when no explicit rectangle attributes exist, overwriting generated atlas geometry.                                                            |
|  12 | Generated atlas rectangles include margin and spacing                                    | fail                       | `_generateTiles` ignores margin/spacing although `computeDrawRect` accounts for them.                                                                                                                 |
|  13 | Image layer without an image child is accepted                                           | pass                       | Already fixed upstream; this part of the old fork evidence is no longer a residual.                                                                                                                   |
|  14 | Unencoded `<data><tile gid="..."/></data>` layer data decodes                            | fail                       | Valid unencoded TMX tile-child form returns `null` data.                                                                                                                                              |
|  15 | Unencoded chunk tile-child data decodes                                                  | fail                       | Valid unencoded chunk form throws `Chunk must have data`.                                                                                                                                             |
|  16 | `<grid>` orientation defaults to orthogonal when omitted                                 | fail                       | Documented default is not applied.                                                                                                                                                                    |
|  17 | `ObjectGroup.defaultColorHex` is valid `#a0a0a4`                                         | fail                       | Definite typo: current constant is `%a0a0a4`.                                                                                                                                                         |
|  18 | Non-TMX XML throws a typed `ParsingException`                                            | fail                       | Currently throws an untyped exception. This is an API-contract improvement candidate, not as clearly a format bug as the preceding items.                                                             |

## Decision

An upstream contribution **is justified**. Current upstream already covers the original multiline-text fix and the empty-image-layer behavior, but significant independent parser-contract gaps remain. The correct contribution shape is a sequence of narrow upstream patches with regression tests, not wholesale upstreaming of the local fork or fleet modernization.

The first minimal patch was extracted, submitted, and merged upstream:

- upstream issue: <https://github.com/flame-engine/tiled.dart/issues/103>
- upstream PR: <https://github.com/flame-engine/tiled.dart/pull/104>
- fork branch: `syrokomskyi/tiled.dart` `fix/text-attribute-casing` at `27ba475f72936e95284288945b5c896a55923d40`
- scope: lowercase text-object fields in TMX/JSON only
- local verification before submission: `dart analyze` clean, focused tests 2/2, full upstream tests 170/170
- hosted verification after submission: No AI Attribution, title validation, dartdoc, analyze, format, and test checks all succeeded
- merged upstream by `spydon` at 2026-12-18T10:14:03Z as merge commit `0f48d89c3c5f776c4365596f2b557c85f608971d`; issue #103 closed at 2026-12-18T10:14:04Z

The upstream repository has an explicit policy/CI check disallowing AI attribution in commits and PR descriptions. The upstream commit and PR therefore intentionally omit the fleet's normal generated-by attribution; this control-plane document is the provenance record for that externally visible contribution.

## Remaining upstream split candidates

Do not bundle all remaining evidence into one large PR. Recommended follow-up order, each with its own issue and regression tests:

1. **Object/group correctness** — `Group.type`, recursive `objectById`, and `ObjectGroup.defaultColorHex`.
2. **Wang parsing** — JSON integer-list casting, direct TMX `<wangtile>` children, and legacy hexadecimal wangids. Treat unified modern `colors` as a separate API-design discussion because upstream's current model exposes only corner/edge lists.
3. **Tileset geometry and defaults** — explicit-tile generated rectangles, margin/spacing in generated atlas rectangles, `<terraintypes>`, and default grid orientation.
4. **Unencoded TMX data** — tile-child layer and chunk data.
5. **Typed parse failures** — decide first whether `ParsingException` is intended as a public error contract for non-TMX XML.

No open upstream issues or PRs matching `wang`, `objectById`, `ObjectGroup`, `grid orientation`, or `unencoded` were found during the 2026-12-18 duplication sweep.

## Fleet boundary

This evidence does not change the controlled-product boundary. `dart_tiledmap` remains the controlled fleet parser; `tiled_dart` remains an upstream-contribution workspace. Further upstream work should be scheduled as a distinct maintainer-facing workstream now that PR #104 has been merged; it is intentionally outside this release-closure scope.
