---
reviewId: REVIEW-CODE-2026-12-15-36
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
- id: OBS-H-1
  kind: finding
  axis: H
  severity: critical
  status: resolved
  location:
    path: products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
    line: 15
  claim: README/pubspec и capability map заявляют Firebase loaders как supported capability, но `PlainFirebaseLoader.cacheManager`
    unconditionally выполняет `throw 'Not implemented'`. История показывает, что зависимость `flutter_cache_manager_firebase`
    была intentionally отключена в `ac2ee5e` (2023) из-за upstream breakage, а classes остались exported.
    Следовательно, все Firebase loader paths падают при первом использовании. Современный `flutter_cache_manager_firebase
    2.2.0` существует, но восстановление dependency меняет dependency footprint и требует integration
    verification; альтернатива — честно убрать/ограничить documented capability. Это public contract decision,
    а не cosmetic cleanup.
  fix: 'Принять contract decision: либо восстановить Firebase support через актуальный `flutter_cache_manager_firebase`
    с compile/integration evidence, либо убрать/явно обозначить unsupported Firebase capability в public
    API и template-owned documentation. Не оставлять текущее ложное supported/throwing состояние.'
  resolution: 'Исправлено в `d7e7411 fix: restore Firebase loader wiring` и `69b7dd4 chore: refresh example
    Firebase plugin artifacts`: восстановлена dependency `flutter_cache_manager_firebase ^2.2.0`, getter
    снова возвращает `FirebaseCacheManager()`, добавлен regression test `test/plain_firebase_loader_test.dart`,
    lockfiles и Windows plugin registration для example синхронизированы.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: warning
  status: resolved
  location:
    path: products/cross_file_manager/pubspec.yaml
    line: 35
  claim: '`material_ui: any` был введён при недавней Flutter 3.50 migration как unresolved placeholder.
    `dart pub publish --dry-run` прямо предупреждает: dependency on `material_ui` should have a version
    constraint и предлагает `^1.13.0`; committed lockfile уже резолвит именно `material_ui 1.13.0`.'
  fix: 'Replace the unresolved `material_ui: any` migration placeholder with a bounded compatible constraint
    and verify that publish dry-run no longer emits the dependency warning.'
  resolution: 'Исправлено в `5a21d8a build: constrain material ui dependency`: constraint установлен на
    `^1.13.0`, соответствующий уже разрешённой lockfile version.'
- id: OBS-A-1
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/cross_file_manager/lib/src/managers/memory_cache.dart
    line: 22
  claim: '`BaseMemoryCache.cacheWarmUp` объявлен как `@protected late final Cache<bool?>`, но нигде не
    инициализируется и не используется с первоначального cache implementation 2022 года. Любое фактическое
    обращение завершится LateInitializationError; это dead/misleading protected surface.'
  fix: Удалить `cacheWarmUp` field. Если warm-up cache станет нужен позже, он должен быть спроектирован
    вместе с observable API и tests, а не оставлен как uninitialized placeholder.
  resolution: 'Исправлено в `85ebde9 refactor: remove uninitialized warm-up cache field`; изменение задокументировано
    в `CHANGELOG.md`.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/cross_file_manager/lib/src/loaders/zip_loader.dart
    line: 91
  claim: 'Во время fo-fix reproduction был обнаружен дополнительный zip-slip defect: archive entry `../evil.txt`
    записывалась outside extraction directory. Regression test до исправления падал с `Expected: false
    / Actual: true` и log показывал запись в escaped path.'
  fix: 'Исправлено в `848d4af fix: constrain zip extraction to its output directory`: extraction output
    normalize/relative-проверяется относительно `baseOutPath`, unsafe entries пропускаются; regression
    test `test/zip_loader_security_test.dart` подтверждает, что benign entry извлекается, а escaping entry
    не создаётся.'
  resolution: 'Исправлено в `848d4af fix: constrain zip extraction to its output directory`: extraction
    output normalize/relative-проверяется относительно `baseOutPath`, unsafe entries пропускаются; regression
    test `test/zip_loader_security_test.dart` подтверждает, что benign entry извлекается, а escaping entry
    не создаётся.'
diffRange: products/cross_file_manager:e3095defd463b62ebb254bcfb799ec0bd780077d...HEAD
candidateSha: 848d4af6ed914f310513d698b854a1fcd9d5f993
filesReviewed:
- products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
- products/cross_file_manager/pubspec.yaml
- products/cross_file_manager/lib/src/managers/memory_cache.dart
- products/cross_file_manager/lib/src/loaders/zip_loader.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
- products/cross_file_manager/pubspec.yaml
- products/cross_file_manager/lib/src/managers/memory_cache.dart
- products/cross_file_manager/lib/src/loaders/zip_loader.dart
---

# Corrected Verification Review: products/cross_file_manager

This is a create-only schema correction for `review-2026-12-14-20-53-products-cross-file-manager-fix-verification.md` (`REVIEW-CODE-2026-12-14-15`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `848d4af`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-20-32-products-cross-file-manager.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field
- the additional `OBS-C-1` packaging observation, which had no separate audit source, keeps its verified resolution and receives a minimal imperative reconstruction.

## Evidence lineage

- Original audit: `review-2026-12-14-20-32-products-cross-file-manager.md` (`REVIEW-CODE-2026-12-14-14`)
- Legacy verification: `review-2026-12-14-20-53-products-cross-file-manager-fix-verification.md` (`REVIEW-CODE-2026-12-14-15`)
- Corrected review: `REVIEW-CODE-2026-12-15-36`
- Candidate SHA: `848d4af6ed914f310513d698b854a1fcd9d5f993`
