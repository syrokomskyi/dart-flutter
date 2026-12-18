# Dart/Flutter fleet suites

Executable cross-product workflow suites for the local Dart/Flutter fleet.

The suites are deliberately small, deterministic, and offline-friendly. They are not a new package boundary and do not couple the products to one another in their published artifacts. Each suite composes the products through their public APIs, writes generated evidence only under `_output/`, and prints a final JSON report line that is asserted by `test/suite_workflows_test.dart`.

## Run

```sh
dart pub get
dart test
```

Run one workflow directly when iterating:

```sh
dart run bin/color_image_workflow.dart
dart run bin/file_data_workflow.dart
dart run bin/game_tooling_workflow.dart
dart run bin/naming_domain_workflow.dart
```

Every command is expected to run from this `suites/` directory. The workflows use path dependencies on `../products/<id>` because their purpose is to validate this checkout of the fleet, not the last published versions.

## Workflows

| Workflow          | Command                                    | Products exercised                                                           | Evidence                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Color and image   | `dart run bin/color_image_workflow.dart`   | `uni_color_model`, `uni_color_name`, `uni_color_palette`, `replace_palette`  | Converts an HSL source color to RGB, finds its closest palette name, builds a deterministic image, replaces its colors through the palette, and writes `_output/color-image/palette.png`.                     |
| File and data     | `dart run bin/file_data_workflow.dart`     | `wfile`, `datapipe`                                                          | Writes a fixture through `WFile`, reads it through typed datapipe pipelines, base64-encodes it in memory, copies it through a file pump, and verifies a byte-for-byte round trip.                             |
| Game tooling      | `dart run bin/game_tooling_workflow.dart`  | `dart_tiledmap`, `pure_dart_ui`, `animation_tools`                           | Parses embedded TMX XML, derives a tile rectangle with the pure-Dart UI geometry types, copies the test Spine animation triplet, and verifies `.atlas`, `.json`, and `.webp` outputs.                         |
| Naming and domain | `dart run bin/naming_domain_workflow.dart` | `thematic_names`, `id_gen`, `domain_available`, `domain_price`, `domain_aim` | Draws a deterministic star name, converts it to a human ID slug, checks `.com` availability through an offline checker implementation, estimates price, appraises the domain, and sanitizes a URL-like input. |

## Design boundaries

- The suite harness is `publish_to: none`; it is control-plane verification evidence, not a consumer package.
- Product packages remain independently publishable. Composition lives here rather than in new inter-product dependencies.
- The tests assert behavior through the final JSON report. This keeps the contract readable and stable while still exercising real public APIs.
- The naming/domain workflow does not perform live RDAP or DNS traffic. Its deterministic checker implements the same `BaseDomainChecker` seam used by network-backed checkers, so the workflow is repeatable in local verification.
- Generated artifacts under `_output/` are disposable evidence and are not committed.

## Why these suites exist

The fleet has many narrow packages whose value increases when they compose into real tasks. These suites provide executable cookbook examples for four recurring tasks: transforming color into images, moving data through files and typed pipes, combining game asset formats and tools, and moving from a thematic name to a domain decision. They also act as integration smoke tests when product APIs evolve.
