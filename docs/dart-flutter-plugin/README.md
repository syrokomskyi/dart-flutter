# Forge Plugins for Dart and Flutter — Implementation Documentation

**Audience:** the agent that will implement the `@warpgogol/forge-dart` and
`@warpgogol/forge-flutter` plugins.
**Status:** complete implementation specification — no Forge source diving is
required beyond the references cited here.
**Produced:** from the migration of a real 59-repository Dart/Flutter fleet
into a Forge business control plane (December 2026, Forge 11.3.1), including
everything that broke, everything that surprised us, and the exact shape of
the reference plugin `@warpgogol/forge-typescript@1.0.10`.

## Reading order

| File                                                             | Content                                                                                                                                                                                             |
| ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01-plugin-architecture.md](01-plugin-architecture.md)           | What a Forge plugin physically is: manifest, profile YAML, plugin commands, skills, registration, versioning. Copy-by-example guide over the forge-typescript reference.                            |
| [02-dart-plugin-spec.md](02-dart-plugin-spec.md)                 | Full specification of `forge-dart`: the `dart` stack profile, validators DA-001..DA-0xx with exact check logic, skills to ship, detect rules.                                                       |
| [03-flutter-plugin-spec.md](03-flutter-plugin-spec.md)           | Full specification of `forge-flutter`: depends on `forge-dart`, adds Flutter-only validators and the `flutter` profile.                                                                             |
| [04-fleet-migration-findings.md](04-fleet-migration-findings.md) | Every fact learned migrating a real fleet — naming, path dependencies, caches, API drift, topology, Windows specifics. Read this BEFORE writing validators: it is the evidence base for every rule. |
| [05-dart-flutter-rules.md](05-dart-flutter-rules.md)             | The Dart/Flutter engineering rules corpus to embed into the plugins' skills — the knowledge that keeps projects healthy and makes agents effective.                                                 |

## The one-paragraph version

Forge v10+ owns no stack knowledge itself: stack knowledge lives in npm
packages named `@warpgogol/forge-<stack>`, each shipping a `forge.plugin.yaml`
manifest, one or more stack profiles (`profiles/<id>.yaml`), optional
validation commands (`dist/commands/*.js`), and optional agent skills
(`skills/`). The Dart plugin carries everything true for any Dart package
(pubspec hygiene, analyze/test validation surfaces, pub.dev publishability).
The Flutter plugin depends on the Dart plugin and adds what is only true for
Flutter (widget tests, platform folders, assets, `flutter` toolchain gates).
Do not merge them: pure-Dart servers and packages must not pay the Flutter
toolchain cost, and the fleet evidence shows pure-Dart products are the
majority.
