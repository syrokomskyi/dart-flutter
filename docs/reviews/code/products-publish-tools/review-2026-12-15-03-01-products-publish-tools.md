---
reviewId: REVIEW-CODE-2026-12-15-18
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: isolated-inline
  isolationFallback: policy-forbids-dispatch
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/lib/src/model/github_config.dart
    claim: >-
      `GithubConfig.toJson()` deliberately inserted the resolved bearer token, allowing configuration serialization and diagnostics to leak a GitHub secret.
    fix: >-
      Never serialize resolved bearer tokens in diagnostic/config JSON. Keep parsing support for configured tokens, but remove the token field from `toJson` output and add regression coverage.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: `toJson` removes the `bearerToken` field, `toString` serializes only the redacted shape, and `github_config_test.dart` plus `publish_tools_config_test.dart` cover direct and config-level non-leakage.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/lib/src/model/github_config.dart
    claim: >-
      Git remote parsing depended on Unix `basename` and did not parse SCP-style GitHub remotes correctly.
    fix: >-
      Parse HTTPS, SSH URI, and SCP-style GitHub remotes in pure Dart, strip a trailing `.git`, reject malformed input deliberately, and cover all three forms in tests.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: parsing is pure Dart, handles HTTPS/SSH URI/SCP-style remotes, strips `.git` and trailing slashes, rejects malformed input with `ArgumentError`, and has direct tests for all supported forms.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/lib/src/model/homebrew_config.dart
    claim: >-
      Documented snake_case Homebrew YAML keys were ignored in favor of undocumented `optional*` keys.
    fix: >-
      Read the documented snake_case keys, retaining the legacy `optional*` keys only as a fallback if compatibility is required, and add direct regression tests.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: `fromYamlMap` accepts documented snake_case keys first, retains legacy `optional*` keys as fallback, and `homebrew_config_test.dart` covers the documented input.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/lib/src/publish_tools_base.dart
    claim: >-
      Release automation contained deterministic defects: a hard-coded Homebrew formula assertion, an unreachable deletion-failure exception, non-idempotent Formula directory creation, newlineless `.gitignore` append, delete-before-write overwrite behavior, and Unix-only git detection.
    fix: >-
      Correct these local logic defects in place. Extracting a pure formula-template helper is acceptable where it makes the hard-coded-name regression executable without network or repository side effects.
    resolution: >-
      Resolved across 843e5c69678534a2abdfa1e12d52ea25ce41ff89 and 4a1a4d78d21b5cf7ba5c6587259652cd8757951c: the formula assertion uses the configured executable name, Formula creation is recursive/idempotent, `.gitignore` append preserves line boundaries, overwrite mode writes without deleting first, git detection invokes `git` directly, and deletion failure now reaches `ensureRepositoryDeletionSucceeded`, whose `GrinderException` is rethrown before the blanket catch. `repository_service_test.dart` covers the deterministic deletion decision.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: products/publish_tools/lib/meta.dart
    claim: >-
      Generated metadata was stale, and `_meta` could emit invalid or incorrect Dart because nested JSON was embedded without correct string escaping.
    fix: >-
      Encode the nested JSON as a valid Dart string literal, emit the modern unnamed library declaration, regenerate/synchronize `lib/meta.dart`, and add a consistency regression test against `pubspec.yaml`.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: `_meta` JSON-encodes the nested JSON string and escapes interpolation, generated `lib/meta.dart` is synchronized with `pubspec.yaml`, uses the modern unnamed library declaration, and `meta_test.dart` checks version, SDK, and key dependency constraints.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: resolved
    location:
      path: products/publish_tools/lib/publish_tools.dart
    claim: >-
      Public configuration fields exposed model types that were not exported from the package entrypoint.
    fix: >-
      Export the public configuration model types from the package entrypoint.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: `GithubConfig`, `HomebrewConfig`, `MarkdownTemplate`, and the `Pubspec` type are exported through `publish_tools.dart`; `public_api_test.dart` exercises the export surface.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/.github/workflows/dart.yml
    claim: >-
      The package had no test suite and CI did not enforce format, fatal analysis, or tests.
    fix: >-
      Create a real deterministic unit-test suite, enable format and test steps in CI, and use fatal info/warning analysis locally and in CI.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89 and extended in 4a1a4d78d21b5cf7ba5c6587259652cd8757951c: deterministic tests now cover model/config/metadata/public API/deletion-decision behavior, and CI runs format, strict analysis, and tests.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/publish_tools/bin/grinder_plus.dart
    claim: >-
      `bin/grinder_plus.dart` was a no-op, while README/operator documentation contained stale or inaccurate task and dependency guidance.
    fix: >-
      Implement the executable entrypoint, correct the README/tool-template task descriptions and dependency examples, and regenerate API documentation after the export surface is corrected.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: the executable registers all `pt-*` tasks and invokes grinder, README/tool template examples use the maintained constraints and corrected task descriptions, dartdoc reports zero warnings/errors, and tracked `doc/api` was regenerated.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/publish_tools/pubspec.yaml
    claim: >-
      Direct SDK/generator constraints were older than the lockfile-proven generator-compatible toolchain, causing project-caused build_runner compatibility warnings.
    fix: >-
      Raise the SDK floor and direct dependency constraints to the lockfile-proven generator-compatible minimums, refresh the lockfile, and rerun generation until it completes without project-caused warnings.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: SDK floor is `>=3.8.0 <4.0.0`, grinder/build_runner/json_serializable/lints constraints are raised, the lockfile is refreshed, and build_runner completes without project-caused warnings.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/publish_tools/pubspec.yaml
    claim: >-
      The direct runtime dependency `pubspec` was discontinued and made every dependency resolution noisy.
    fix: >-
      Migrate to `pubspec_parse`, preserve the existing simple string dependency shape in template/meta JSON where consumers already observe it, and regression-test both dependency serialization and custom `publish_tools` config-key handling.
    resolution: >-
      Resolved in 843e5c69678534a2abdfa1e12d52ea25ce41ff89: the package uses maintained `pubspec_parse`, `pubSpecJson` preserves simple string dependency constraints for consumers, and tests cover serialization plus custom config-path handling.
diffRange: products/publish_tools:830553f697967cf479ce2ade0cb8cc286ea09e0f...4a1a4d78d21b5cf7ba5c6587259652cd8757951c
candidateSha: 4a1a4d78d21b5cf7ba5c6587259652cd8757951c
filesReviewed:
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/CHANGELOG.md
  - products/publish_tools/README.md
  - products/publish_tools/tool/README.md
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/lib/src/model/markdown_template.dart
  - products/publish_tools/lib/src/service/repository_service.dart
  - products/publish_tools/pubspec.yaml
  - products/publish_tools/pubspec.lock
  - products/publish_tools/test/github_config_test.dart
  - products/publish_tools/test/homebrew_config_test.dart
  - products/publish_tools/test/meta_test.dart
  - products/publish_tools/test/public_api_test.dart
  - products/publish_tools/test/publish_tools_config_test.dart
  - products/publish_tools/test/repository_service_test.dart
  - products/publish_tools/doc/api
contractSemantics: reviewed
contractImpactSurfaces:
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/test
  - products/publish_tools/doc/api
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/pubspec.yaml
---

# Code review: products/publish_tools fix verification — final pass

## Вердикт: Approved (blockLevel: pass)

Все findings из `REVIEW-CODE-2026-12-15-15`, включая повторно открытый OBS-A-4 из `REVIEW-CODE-2026-12-15-17`, проверены на candidate `4a1a4d78d21b5cf7ba5c6587259652cd8757951c` и переведены в `resolved`. Открытых findings нет. Два publish hints про upstream/version-lineage остаются осознанно вне этого code pass: они отражают ownership/release decision, а не дефект реализации.

## Mechanical floor

- `git status --short --branch` — clean tree, `main...origin/main [ahead 2]`; candidate закоммичен как `4a1a4d7`.
- `dart format --output=none --set-exit-if-changed .` — exit 0, `0 changed`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+13: All tests passed!`.
- `dart run build_runner build` — exit 0, без project-caused warnings.
- `dart doc --dry-run .` — exit 0, `Found 0 warnings and 0 errors`.
- `dart run bin/grinder_plus.dart --help` — exit 0, все `pt-*` tasks зарегистрированы.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart pub publish --dry-run` — exit 0, `Package has 0 warnings and 2 hints`; hints: upstream latest `1.0.1+1` newer than local `0.1.0+15`, и local line не является incremental continuation of `0.1.0+14`.

## Axis A — структурная корректность

Замечаний нет. OBS-A-1…OBS-A-5 resolved. В частности, deletion failure теперь проходит через deterministic helper и `on GrinderException { rethrow; }` расположен перед blanket `catch`, поэтому deliberate failure не проглатывается.

## Axis B — DNA alignment

Product-local architecture-dna/invariant file не найден; axis skipped, как и в предыдущих passes.

## Axis C — ecosystem fit

Замечаний нет. Public API exports соответствуют фактически публичной config surface; миграция на maintained `pubspec_parse` убирает discontinued dependency. Ownership/version-lineage вопрос не изменялся и не маскировался.

## Axis D — forward-only compliance

Замечаний нет. Token serialization compatibility shim не добавлен; legacy `optional*` YAML keys остаются только fallback input к documented snake_case keys, что было явно допущено исходным finding.

## Axis E — agent-facing clarity

Замечаний нет. CI теперь воспроизводит локальные format/analyze/test gates; executable entrypoint не является no-op; documentation examples и generated API docs приведены в соответствие текущему surface.

## Axis F — pragmatism

Замечаний нет. Исправления минимальны: network/release orchestration не переписывалась, а для failure propagation добавлен маленький deterministic seam вместо крупной dependency-injection refactor.

## Axis G — blind spots

Открытых findings нет. Реальные GitHub/Homebrew network operations не выполнялись; это bounded residual, потому что deterministic model/config/metadata/deletion-decision behavior покрыт unit tests, а live credentials и destructive remote operations сознательно не использовались. Pre-fix reproduction для `_clean` был классифицирован как untestable на public seam без network/DI; поэтому commit `4a1a4d7` не claims `Repro-Verified`.

## Axis H — fracture inference

Fracture signals не обнаружены. Премодерated approval `REVIEW-CODE-2026-12-15-16` остаётся immutable historical evidence, но не используется как основание интеграции; этот отчёт является schema-valid заменой на актуальном candidate SHA.

## Specification fit

| Требование из исходного review | Статус | Evidence |
| --- | --- | --- |
| Не сериализовать bearer tokens | Done | `GithubConfig.toJson` удаляет `bearerToken`; token non-leakage tests pass |
| Pure-Dart parsing HTTPS/SSH/SCP remotes | Done | `GithubConfig.fromUrl`; three parsing tests pass |
| Читать documented snake_case Homebrew keys | Done | `HomebrewConfig.fromYamlMap`; direct test passes |
| Исправить deterministic release automation defects | Done | dynamic formula assertion, idempotent Formula creation, newline-preserving `.gitignore`, direct write, portable git detection, deletion failure propagation |
| Синхронизировать generated metadata | Done | `lib/meta.dart` matches `pubspec.yaml`; consistency test passes |
| Export public config model types | Done | `publish_tools.dart`; public API test passes |
| Создать deterministic tests и включить CI gates | Done | 13 tests pass; workflow runs format/analyze/test |
| Implement `grinder_plus` entrypoint and correct docs | Done | `--help` lists all `pt-*` tasks; dartdoc clean |
| Устранить generator compatibility warnings | Done | build_runner completes without project-caused warnings |
| Migrate off discontinued `pubspec` | Done | `pubspec_parse` dependency and serialization/config tests pass |

## Questions for the author

Нет blocking questions. Отдельный non-blocking operator decision о package ownership/version lineage остаётся вне scope этого review.
