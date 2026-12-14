---
reviewId: REVIEW-CODE-2026-12-14-14
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: hard
verdict: needs-revision
escalation: operator-contract-decision
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-H-1
    kind: finding
    axis: H
    severity: critical
    status: open
    location:
      path: products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
      line: 16
    claim: >-
      README/pubspec и capability map заявляют Firebase loaders как supported capability, но `PlainFirebaseLoader.cacheManager` unconditionally выполняет `throw 'Not implemented'`. История показывает, что зависимость `flutter_cache_manager_firebase` была intentionally отключена в `ac2ee5e` (2023) из-за upstream breakage, а classes остались exported. Следовательно, все Firebase loader paths падают при первом использовании. Современный `flutter_cache_manager_firebase 2.2.0` существует, но восстановление dependency меняет dependency footprint и требует integration verification; альтернатива — честно убрать/ограничить documented capability. Это public contract decision, а не cosmetic cleanup.
    fix: >-
      Принять contract decision: либо восстановить Firebase support через актуальный `flutter_cache_manager_firebase` с compile/integration evidence, либо убрать/явно обозначить unsupported Firebase capability в public API и template-owned documentation. Не оставлять текущее ложное supported/throwing состояние.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/cross_file_manager/pubspec.yaml
      line: 37
    claim: >-
      `material_ui: any` был введён при недавней Flutter 3.50 migration как unresolved placeholder. `dart pub publish --dry-run` прямо предупреждает: dependency on `material_ui` should have a version constraint и предлагает `^1.13.0`; committed lockfile уже резолвит именно `material_ui 1.13.0`.
    fix: >-
      Заменить `material_ui: any` на `material_ui: ^1.13.0`, обновить lockfile только при необходимости и повторить analyze/format/test/publish dry-run.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/cross_file_manager/lib/src/managers/memory_cache.dart
      line: 22
    claim: >-
      `BaseMemoryCache.cacheWarmUp` объявлен как `@protected late final Cache<bool?>`, но нигде не инициализируется и не используется с первоначального cache implementation 2022 года. Любое фактическое обращение завершится LateInitializationError; это dead/misleading protected surface.
    fix: >-
      Удалить `cacheWarmUp` field. Если warm-up cache станет нужен позже, он должен быть спроектирован вместе с observable API и tests, а не оставлен как uninitialized placeholder.
diffRange: products/cross_file_manager:e3095defd463b62ebb254bcfb799ec0bd780077d...HEAD
candidateSha: 74fce31f03fafe58b9b6f9ba34faddbe61a67f38
filesReviewed:
  - products/cross_file_manager/lib/cross_file_manager.dart
  - products/cross_file_manager/lib/src/loaders/loader.dart
  - products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
  - products/cross_file_manager/lib/src/loaders/plain_url_loader.dart
  - products/cross_file_manager/lib/src/loaders/zip_loader.dart
  - products/cross_file_manager/lib/src/managers/cross_file_manager.dart
  - products/cross_file_manager/lib/src/managers/memory_cache.dart
  - products/cross_file_manager/test/url_loaders_test.dart
  - products/cross_file_manager/test/zip_assets_loader_test.dart
  - products/cross_file_manager/pubspec.yaml
  - products/cross_file_manager/README.md
  - products/cross_file_manager/.github/workflows/flutter-ci.yml
contractSemantics: public loader capability and package dependency constraints
---

# Code review: products/cross_file_manager full-tree pass

## Вердикт: Needs revision (blockLevel: hard)

Mechanical analysis/format/test уровень чист, но есть одно hard contract contradiction: documented Firebase capability unconditionally throws. Дополнительно есть publish dependency warning и dead uninitialized cache field.

## Механический уровень

`flutter analyze --fatal-infos --fatal-warnings` — no issues; `dart format` — pass; product tests baseline — pass. `dart pub publish --dry-run` — fail validation с 1 warning из-за `material_ui: any`.

## Ось A — структурная корректность

OBS-A-1: dead uninitialized `cacheWarmUp`. Loader chain в целом компактен; broad catches в loaders являются intentional fallback semantics и не записаны автоматически как defects.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

OBS-C-1: `material_ui: any` против pub ecosystem constraint contract. CI workflow присутствует и покрывает Ubuntu/macOS/Windows.

## Ось D — forward-only compliance

Текущее состояние Firebase — это не working compatibility path, а permanently disabled stub. Forward-only требует либо восстановить реализацию, либо честно убрать unsupported contract.

## Ось E — ясность для агентов

TODO в `plain_firebase_loader.dart` правдиво описывает upstream problem, но generated README всё равно overstates capability; agent-facing documentation и implementation противоречат друг другу.

## Ось F — прагматизм

Восстановление Firebase dependency ради hygiene sweep может быть непропорционально; правильный minimal путь зависит от product contract decision оператора.

## Ось G — слепые зоны

Firebase paths не имеют executable tests. Existing tests покрывают URL posix joining и zip asset extraction, но не Firebase, cache lifecycle или `memoryCache` behavior.

## Ось H — вывод о переломе

OBS-H-1 является hard-blocker: documented feature невозможно вызвать успешно.

## Соответствие спецификации

README capability map перечисляет `PlainFirebaseLoader`, `ZipFirebaseLoader`, `CachedPlainFirebaseLoader`, `CachedZipFirebaseLoader` как loaders. Implementation первого базового loader всегда throws, поэтому spec non-compliance доказан напрямую.

## Вопросы автору

1. Восстанавливать Firebase support через `flutter_cache_manager_firebase` или понижать/удалять documented Firebase capability?
2. Если восстанавливать, нужен отдельный integration test plan с Firebase project/emulator; локальный compile test недостаточен для network truth.
