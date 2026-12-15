# dart-flutter

Business control plane for the Warpgogol fleet of Dart and Flutter packages, governed by [Forge](https://forge.warpgogol.com).

## Products

<!-- forge:products-table -->

The fleet — 32 managed products, each an independent repository:

<!-- prettier-ignore -->
| Product | Description |
| --- | --- |
| [ai_gen](https://github.com/syrokomskyi/ai_gen) | Generates names, images, geo, colors, people, and animals by querying AI — or deterministic fakes |
| [animation_tools](https://github.com/syrokomskyi/animation_tools) | Batch-processes Spine animation folders: copy, scale, rename, remove, and filter across atlas, skeleton, and image files |
| [astronomical_measurements](https://github.com/syrokomskyi/astronomical_measurements) | Astronomical distances in one Unit type — millimetres to gigaparsecs with exact-ratio conversions |
| [base_server](https://github.com/syrokomskyi/base_server) | A base for creating virtual servers |
| [cross_file_manager](https://github.com/syrokomskyi/cross_file_manager) | Loads files in Flutter apps from assets, filesystem, URLs, or Firebase — plain or zipped — through a prioritized loader chain |
| [dart_company_lints](https://github.com/syrokomskyi/dart_company_lints) | The company lint rule set for Dart, built on the official dart-lang rules |
| [dart_flutter_fresher](https://github.com/syrokomskyi/dart_flutter_fresher) | Maintenance base of the fleet — the three-tier Fresher template hierarchy that regenerates package files and READMEs |
| [dart_helpers](https://github.com/syrokomskyi/dart_helpers) | General-purpose helpers for Dart development |
| [dart_tiledmap](https://github.com/syrokomskyi/dart_tiledmap) | Pure Dart TiledMap library — parses TMX files into useful representations |
| [datapipe](https://github.com/syrokomskyi/datapipe) | Typed pipe-and-pump pipelines for converting data between formats — files, byte lists, Base64, whole directories |
| [domain_aim](https://github.com/syrokomskyi/domain_aim) | Appraises top-level domains for a purpose through graded suitability tables |
| [domain_available](https://github.com/syrokomskyi/domain_available) | Checks domain name availability across TLDs through the documented RDAP standard (RFC 7482) |
| [domain_price](https://github.com/syrokomskyi/domain_price) | Estimates domain registration prices in euro from a bundled, extensible price table |
| [flutter_grpc_demo](https://github.com/syrokomskyi/flutter_grpc_demo) | Full-stack Dart demo — Flutter client and gRPC server sharing generated protobuf contracts |
| [flutter_helpers](https://github.com/syrokomskyi/flutter_helpers) | General-purpose helpers for Flutter development |
| [flutter_image_converter](https://github.com/syrokomskyi/flutter_image_converter) | Converts images between image.Image, ui.Image, widget.Image, ImageProvider, and Uint8List with extension methods |
| [fresher](https://github.com/syrokomskyi/fresher) | Keeps many projects up to date from one external base — files, READMEs, and dependencies regenerated from a three-tier template hierarchy |
| [id_gen](https://github.com/syrokomskyi/id_gen) | Identifier generators — random UUIDs, human-readable slugs transliterated from Cyrillic, always-increasing time integers |
| [json_dart](https://github.com/syrokomskyi/json_dart) | JSON extension methods — pretty-printing, typed decoding, secret blurring, insignificant-field dropping |
| [magic_draw](https://github.com/syrokomskyi/magic_draw) | Canvas widget for animated interactive effects — gesture paths, tap effects, particle pools orchestrated through BLoC |
| [publish_tools](https://github.com/syrokomskyi/publish_tools) | One-command release pipeline — commit to GitHub, publish to pub.dev and Homebrew |
| [pure_dart_ui](https://github.com/syrokomskyi/pure_dart_ui) | Pure-Dart adaptations of dart:ui foundation classes — Color, Offset, Size, Rect — for the VM without the Flutter engine |
| [replace_palette](https://github.com/syrokomskyi/replace_palette) | Recolors images to a fixed palette with color-model-aware nearest-color matching |
| [stacked_card_carousel](https://github.com/syrokomskyi/stacked_card_carousel) | Vertical carousel widget with stacked cards |
| [thematic_images](https://github.com/syrokomskyi/thematic_images) | Thematic images by keywords and size — openly licensed via the Openverse API or offline bundled datasets |
| [thematic_names](https://github.com/syrokomskyi/thematic_names) | Endless streams of curated thematic names — one thousand unique names per theme, looped without repetition |
| [tiled_dart](https://github.com/syrokomskyi/tiled.dart) | Parses maps produced by the Tiled map editor (the `tiled` package) |
| [title_widget](https://github.com/syrokomskyi/title_widget) | Frosted-glass titles — text or any widget blurred over a backdrop, clipped to shapes, with gradients |
| [uni_color_model](https://github.com/syrokomskyi/uni_color_model) | Universal color structure — any model (CMYK, RGB, HSL…), alpha, channel depth, transformations |
| [uni_color_name](https://github.com/syrokomskyi/uni_color_name) | Identifies colors by name and vice versa — over 1000 names with fuzzy search |
| [uni_color_palette](https://github.com/syrokomskyi/uni_color_palette) | Color palettes with original sources — Pantone, RAL, Zeplin, Commodore 64, and more |
| [wfile](https://github.com/syrokomskyi/wfile) | Reads and writes JSON, image, text, binary, and XML files with one-line calls |

<!-- /forge:products-table -->

## Prerequisites

- Node.js 24+
- pnpm 10+

## Setup

```sh
pnpm install
```

## Verify

```sh
pnpm exec forge doctor
```

## Stack

- Engine: @warpgogol/forge
- Stack profile: forge-shell
- Skills: <!-- forge:skills-count -->41 skills (34 fo + 4 shared + 3 meta)<!-- /forge:skills-count --> (rendered by `forge skill.doc-sync`)
