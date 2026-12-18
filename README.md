# dart-flutter

Business control plane for the Warpgogol fleet of Dart and Flutter packages, governed by [Forge](https://forge.warpgogol.com).

## Products

<!-- forge:products-table -->

The fleet — 32 managed products grouped by publication ownership and lifecycle role:

### Controlled published packages (23)

<!-- prettier-ignore -->
| Product | Profile | Description |
| --- | --- | --- |
| [animation_tools](https://github.com/syrokomskyi/animation_tools) | package · active · original · controlled · fresher | Batch-processes Spine animation folders: copy, scale, rename, remove, and filter across atlas, skeleton, and image files |
| [astronomical_measurements](https://github.com/syrokomskyi/astronomical_measurements) | package · active · original · controlled · fresher | Astronomical distances in one Unit type — millimetres to gigaparsecs with exact-ratio conversions |
| [cross_file_manager](https://github.com/syrokomskyi/cross_file_manager) | package · active · original · controlled · fresher | Loads files in Flutter apps from assets, filesystem, URLs, or Firebase — plain or zipped — through a prioritized loader chain |
| [dart_company_lints](https://github.com/syrokomskyi/dart_company_lints) | package · legacy · fork · controlled · fresher | The company lint rule set for Dart, built on the official dart-lang rules |
| [dart_tiledmap](https://github.com/syrokomskyi/dart_tiledmap) | package · active · original · controlled · fresher | Pure Dart TiledMap library — parses TMX files into useful representations |
| [datapipe](https://github.com/syrokomskyi/datapipe) | package · active · original · controlled · fresher | Typed pipe-and-pump pipelines for converting data between formats — files, byte lists, Base64, whole directories |
| [domain_aim](https://github.com/syrokomskyi/domain_aim) | package · active · original · controlled · fresher | Appraises top-level domains for a purpose through graded suitability tables |
| [domain_available](https://github.com/syrokomskyi/domain_available) | package · active · original · controlled · fresher | Checks domain name availability across TLDs through the documented RDAP standard (RFC 7482) |
| [domain_price](https://github.com/syrokomskyi/domain_price) | package · active · original · controlled · fresher | Estimates domain registration prices in euro from a bundled, extensible price table |
| [flutter_image_converter](https://github.com/syrokomskyi/flutter_image_converter) | package · active · original · controlled · fresher | Converts images between image.Image, ui.Image, widget.Image, ImageProvider, and Uint8List with extension methods |
| [fresher](https://github.com/syrokomskyi/fresher) | package · active · original · controlled · fresher | Keeps many projects up to date from one external base — files, READMEs, and dependencies regenerated from a three-tier template hierarchy |
| [id_gen](https://github.com/syrokomskyi/id_gen) | package · active · original · controlled · fresher | Identifier generators — random UUIDs, human-readable slugs transliterated from Cyrillic, always-increasing time integers |
| [json_dart](https://github.com/syrokomskyi/json_dart) | package · active · original · controlled · fresher | JSON extension methods — pretty-printing, typed decoding, secret blurring, insignificant-field dropping |
| [magic_draw](https://github.com/syrokomskyi/magic_draw) | package · active · original · controlled · fresher | Canvas widget for animated interactive effects — gesture paths, tap effects, particle pools orchestrated through BLoC |
| [pure_dart_ui](https://github.com/syrokomskyi/pure_dart_ui) | package · active · original · controlled · fresher | Pure-Dart adaptations of dart:ui foundation classes — Color, Offset, Size, Rect — for the VM without the Flutter engine |
| [replace_palette](https://github.com/syrokomskyi/replace_palette) | package · active · original · controlled · fresher | Recolors images to a fixed palette with color-model-aware nearest-color matching |
| [thematic_images](https://github.com/syrokomskyi/thematic_images) | package · active · original · controlled · fresher | Thematic images by keywords and size — openly licensed via the Openverse API or offline bundled datasets |
| [thematic_names](https://github.com/syrokomskyi/thematic_names) | package · active · original · controlled · fresher | Endless streams of curated thematic names — one thousand unique names per theme, looped without repetition |
| [title_widget](https://github.com/syrokomskyi/title_widget) | package · active · original · controlled · fresher | Frosted-glass titles — text or any widget blurred over a backdrop, clipped to shapes, with gradients |
| [uni_color_model](https://github.com/syrokomskyi/uni_color_model) | package · active · original · controlled · fresher | Universal color structure — any model (CMYK, RGB, HSL…), alpha, channel depth, transformations |
| [uni_color_name](https://github.com/syrokomskyi/uni_color_name) | package · active · original · controlled · fresher | Identifies colors by name and vice versa — over 1000 names with fuzzy search |
| [uni_color_palette](https://github.com/syrokomskyi/uni_color_palette) | package · active · original · controlled · fresher | Color palettes with original sources — Pantone, RAL, Zeplin, Commodore 64, and more |
| [wfile](https://github.com/syrokomskyi/wfile) | package · active · original · controlled · fresher | Reads and writes JSON, image, text, binary, and XML files with one-line calls |

### Internal / experimental (4)

<!-- prettier-ignore -->
| Product | Profile | Description |
| --- | --- | --- |
| [ai_gen](https://github.com/syrokomskyi/ai_gen) | package · experimental · original · internal · manual | Generates names, images, geo, colors, people, and animals by querying AI — or deterministic fakes |
| [base_server](https://github.com/syrokomskyi/base_server) | package · experimental · original · internal · manual | A base for creating virtual servers |
| [dart_helpers](https://github.com/syrokomskyi/dart_helpers) | package · active · original · internal · manual | General-purpose helpers for Dart development |
| [flutter_helpers](https://github.com/syrokomskyi/flutter_helpers) | package · active · original · internal · manual | General-purpose helpers for Flutter development |

### Infrastructure / demo (2)

<!-- prettier-ignore -->
| Product | Profile | Description |
| --- | --- | --- |
| [dart_flutter_fresher](https://github.com/syrokomskyi/dart_flutter_fresher) | template · active · original · not-applicable · manual | Maintenance base of the fleet — the three-tier Fresher template hierarchy that regenerates package files and READMEs |
| [flutter_grpc_demo](https://github.com/syrokomskyi/flutter_grpc_demo) | demo · active · original · not-applicable · manual | Full-stack Dart demo — Flutter client and gRPC server sharing generated protobuf contracts |

### Forks / upstream (3)

<!-- prettier-ignore -->
| Product | Profile | Description |
| --- | --- | --- |
| [publish_tools](https://github.com/syrokomskyi/publish_tools) | package · experimental · fork · upstream · manual | One-command release pipeline — commit to GitHub, publish to pub.dev and Homebrew |
| [stacked_card_carousel](https://github.com/syrokomskyi/stacked_card_carousel) | package · experimental · fork · upstream · manual | Vertical carousel widget with stacked cards |
| [tiled_dart](https://github.com/syrokomskyi/tiled.dart) | workspace · experimental · fork · upstream · manual | Parses maps produced by the Tiled map editor (the `tiled` package) |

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

## Fleet verification

The control-plane verifier is local-only and does not add GitHub Actions load. The static audit deliberately covers controlled publishable packages; internal, demo, and fork products are not silently promoted into that release policy. The fast static invariant audit is included in `pnpm test` and can also be run directly:

```sh
node scripts/fleet-verify.mjs static
```

GitHub presentation drift is an explicit online audit against the public GitHub API; it is not part of the offline test suite:

```sh
node scripts/fleet-verify.mjs presentation
```

Expensive product lanes run in disposable copies of the current working trees. The target copy retains local `.git` metadata when available so git-aware product tests execute honestly; internal fleet dependencies are copied as a closure and wired through temporary `pubspec_overrides.yaml` files, so unpublished local product changes are tested without committing override files:

```sh
node scripts/fleet-verify.mjs deep \
  --products uni_color_model,uni_color_palette,uni_color_name \
  --lanes baseline,lower-deps,coverage,wasm
```

Lanes:

- `baseline` — dependency resolution, static analysis, and product tests;
- `lower-deps` — lower dependency resolution probe followed by analysis/tests (not a lower-SDK runtime proof);
- `coverage` — line-hit coverage measurement with deliberate regression floors;
- `wasm` — deterministic offline VM execution plus pure-Dart WebAssembly compilation of curated public-API probes under `system/wasm-probes/` for deliberately listed controlled packages; import-only probes are rejected because tree shaking can make them vacuous.

When a product declares a `network` tag in `dart_test.yaml`, the hermetic `baseline`, `lower-deps`, and `coverage` lanes pass `--exclude-tags network`. Live-service smoke tests therefore remain explicit product CI or operator-selected evidence rather than unstable inputs to local fleet verification.

The pub.dev `is:wasm-ready` tags need careful interpretation. `uni_color_model` 1.3.0 is now published and removes the old `wfile`/`dart:io` chain; curated probes for the Uni Color packages compile. Registry analysis is eventually consistent, so package pages can continue to show missing or stale tags while the new line and downstream packages are reanalyzed. A missing tag is not by itself evidence that a downstream constraint patch is required. For `replace_palette`, the missing tag is a real current boundary because its public entrypoint unconditionally imports `dart:io`; it remains outside the Wasm policy until the file API is split or otherwise isolated.

When `lower-deps` fails, the lane emits a `diagnostics` object in `--json` output and a short human summary. The object uses schema `warpgogol/fleet-verify-lower-deps-diagnostics@1`: it isolates failing hosted-package evidence where possible, derives the shortest resolved chain through `pub deps --json`, compares direct dependency and dev-dependency lower bounds with the `pubspec.yaml` at the product's latest proven release commit in `system/products-releases.generated.yaml`, and classifies the failure as `legacy-debt`, `candidate-regression`, or `inconclusive`. That release commit is the control plane's mechanical definition of the current release-wave baseline. A chain is `null` when the resolver or compiler output does not provide enough evidence; the classification then degrades honestly instead of guessing.

Before changing the diagnostic heuristics, validate them against a controlled reproduction:

```sh
node scripts/probe-lower-deps-diagnostics.mjs --product cross_file_manager --remove-dependency platform
```

The probe copies the closure exactly as in `deep` mode, removes one direct dependency line from the disposable copy's `pubspec.yaml` only, and then runs the real lower-deps lane on the mutated copy. The mutation never touches the real product working tree or the release ledger, so the reproduction needs no patch/restore dance and leaves no repository trace.

### Release provenance and dependency sweeps

`system/products-releases.generated.yaml` binds the latest stable pub.dev release of every controlled package to the exact product commit whose tree matches the published archive. Offline validation also recognizes an unpublished **forward development version** when the product pubspec is strictly ahead of the latest proven release and `CHANGELOG.md` already contains that version's section; immutable publication evidence is still required before that version can become the proven release baseline.

Each proven release also carries an annotated `v<version>` tag in its product repository. The tags are generated from the ledger — including the initial evidence-based backfill — and are validated locally; pushing tags remains part of the explicit fleet push. GitHub Releases are not mechanically created: pub.dev is the distribution artifact, the ledger is canonical provenance, and hand-written release notes are a separate product decision.

```sh
node scripts/sync-release-tags.mjs --create
node scripts/sync-release-tags.mjs
```

Direct dependency update candidates are swept locally, without hosted CI load and without letting committed library lockfiles masquerade as constraint drift:

```sh
pnpm sweep:dependencies
```

The command copies each controlled product to a disposable directory, removes lockfiles there, evaluates stable hosted updates, applies the seven-day dependency-adoption floor, and rewrites `system/dependency-sweep.generated.yaml` as an operator-reviewable report. Root tests validate only the report structure and roster coverage; they do not contact pub.dev.

## Cross-product suites

Executable fleet-composition examples live in [`suites/`](suites/README.md). They cover color/image, file/data, game-tooling, and naming/domain workflows through public product APIs. In a complete local fleet checkout with Dart on PATH, `pnpm test` includes their `dart test` harness; they can also be run directly:

```sh
cd suites
dart pub get
dart test
```

## Portfolio boundaries

ADR-0008 defines the boundary between controlled products, internal packages, demos/infrastructure, and upstream-controlled forks. The external actions intentionally left for explicit upstream/product decisions are registered in [`docs/portfolio/upstream-residuals.md`](docs/portfolio/upstream-residuals.md); the prepared narrow `publish_tools` extraction patch is kept beside that register in [`docs/portfolio/`](docs/portfolio/).

## Stack

- Engine: @warpgogol/forge
- Stack profile: forge-shell
- Skills: <!-- forge:skills-count -->41 skills (34 fo + 4 shared + 3 meta)<!-- /forge:skills-count --> (rendered by `forge skill.doc-sync`)
