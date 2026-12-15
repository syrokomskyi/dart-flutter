# 03 — `@warpgogol/forge-flutter` Plugin Specification

Everything true **only** for Flutter projects. Ships as its own plugin so
pure-Dart products (servers, CLI, packages — the majority of the fleet:
~40 of 52 products) never pay the Flutter toolchain cost.

## 1. Dependency shape

```
@warpgogol/forge-flutter
├── peerDependencies:  @warpgogol/forge  (same forgeRange)
├── dependencies:      @warpgogol/forge-dart  ^x.y.z   # HARD runtime dependency
└── registers:
    profiles:  profiles/          # flutter.yaml only
    commands:  flutter-specific validators (below)
    skills:    flutter-only skills — dart skills come from forge-dart
```

Flutter products install **both** plugins; the flutter plugin's profile
`install` line adds them together:

```yaml
install:
  - pnpm add -wD @warpgogol/forge @warpgogol/forge-dart @warpgogol/forge-flutter prettier vitest
```

Rationale to document for implementers: validators compose additively in
the consumer — a flutter product gets DA-* rules from forge-dart's command
registration plus FL-* rules from forge-flutter's. Do **not** duplicate
dart validators into the flutter plugin; version drift between copies is
guaranteed pain.

## 2. The `flutter` stack profile (`profiles/flutter.yaml`)

`detect.anyOf` — pubspec containing `sdk: flutter` is the real marker; the
profile YAML detect operates on file presence, so use the flutter-shaped
scaffold files plus document the pubspec probe for agents:

```yaml
detect:
  anyOf:
    - pubspec.yaml # then DA/FL validators discriminate by content
```

### Scaffold delta over the dart profile

Everything in the dart profile, plus/changed:

- pubspec with `dependencies.flutter: sdk: flutter` and
  `dev_dependencies.flutter_test: sdk: flutter`;
- `analysis_options.yaml` including `package:flutter_lints/flutter.yaml`
  (the flutter-canonical strict base — superset of core lints);
- `.gitignore` additions: `.flutter-plugins`, `.flutter-plugins-dependencies`,
  `.packages`, `build/`, `.idea/` optional, platform build artifacts;
- `test/` scaffolded with a trivial widget test so `flutter test` passes on
  a greenfield project;
- CI uses `subosito/flutter-action` (stable channel), runs
  `flutter pub get → flutter analyze → flutter test`;
- bindings: `validate: flutter analyze`, `test: flutter test`;
- **artifacts**: the produce command for apps is platform-specific
  (`flutter build web|apk|aab|ios`) — scaffold `produce: null` with a
  comment; the consuming product opts in.

## 3. Validators (FL- prefix, same command contract as DA)

### FL-001 `flutter.pubspec-extras.validate` — flutter pubspec sections

- blocking: `sdk: flutter` in dependencies but no `flutter_test` in
  dev_dependencies — untestable project;
- warning: `flutter.assets` entries pointing at non-existent paths
  (asset typos crash at runtime, not at analyze time — cheap static win);
- warning: `uses-material-design: true` missing for Material apps
  (heuristic: any material import in lib/).

### FL-002 `flutter.analyze-clean.validate` — flutter analyze zero-issue

Same contract as DA-005 but through `flutter analyze` (which additionally
type-checks the widget tree usage and Flutter framework APIs). Blocking on
errors. **This is not redundant with DA-005**: `dart analyze` on a flutter
project mis-resolves flutter SDK imports in some configurations; products
with `sdk: flutter` must use the flutter entry point. DA-005 should skip
flutter products — encode that skip in DA-005 itself (`sdk: flutter` in
pubspec → pass with evidence "delegated to flutter analyze").

### FL-003 `flutter.structure.validate` — flutter layout

- warning: no `test/` widget tests (`flutter_test` imported anywhere);
- informational: platform folders inventory (`android/ ios/ web/ linux/
macos/ windows/`) — evidence for agents about which build targets exist;
- warning: platform folder present but stale beyond recognition is NOT
  checkable cheaply — instead check `flutter create --platforms=X .`
  reparability is documented in the skill.

### FL-004 `flutter.deps-constraints.validate` — framework constraint sanity

- blocking: `environment.sdk` (dart) constraint incompatible with the
  flutter constraint — a real fleet failure mode when/flutter pins lag;
- warning: flutter packages depending on both `provider`/`riverpod`/`bloc`
  simultaneously — state-management fragmentation smell (cheap heuristic,
  warning only).

## 4. Skills to ship

| Skill                          | Purpose                                                                                                                                                     |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `flutter-rules`                | The flutter corpus — embed 05 §Flutter verbatim. Widget discipline, const constructors, keys, build-method purity.                                          |
| `flutter-testing`              | flutter_test, widgetTester pump discipline, golden tests, integration_test layout.                                                                          |
| `flutter-platforms`            | Platform folder lifecycle: when to regenerate (`flutter create .`), what is safe to edit, embedding API version pitfalls.                                   |
| `flutter-assets-and-toolchain` | assets/fonts declarative discipline, `flutter pub get` vs dart pub get, `.dart_tool` cache semantics (shared with dart skill — reference, don't duplicate). |

## 5. Explicit non-goals for forge-flutter

- No UI/design opinions (theming, widget choice) — agents must not enforce taste.
- No platform-native code review rules (Kotlin/Swift) beyond "regenerate,
  don't hand-edit generated glue".
- No desktop/web embedding verification — report-only.

## 6. Two-plugin split rationale (for the implementing agent)

Fleet evidence (04 §5): ~10–12 of 52 products carry `sdk: flutter`; the rest
are pure Dart. A merged plugin would either (a) force the Flutter SDK
download/verification on pure-Dart CI runners, or (b) force the plugin to
runtime-detect and branch everything — complexity for zero gain. The npm
dependency mechanism already solves composition exactly; use it.
