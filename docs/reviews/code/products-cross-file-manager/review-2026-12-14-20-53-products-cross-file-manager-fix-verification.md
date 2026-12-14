---
reviewId: REVIEW-CODE-2026-12-14-15
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: observation
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-H-1
    kind: finding
    axis: H
    severity: critical
    status: fixed
    location:
      path: products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
      line: 15
    claim: >-
      README заявлял Firebase loaders как supported capability, но `PlainFirebaseLoader.cacheManager` unconditionally выполнял `throw 'Not implemented'`.
    fix: >-
      Исправлено в `d7e7411 fix: restore Firebase loader wiring` и `69b7dd4 chore: refresh example Firebase plugin artifacts`: восстановлена dependency `flutter_cache_manager_firebase ^2.2.0`, getter снова возвращает `FirebaseCacheManager()`, добавлен regression test `test/plain_firebase_loader_test.dart`, lockfiles и Windows plugin registration для example синхронизированы.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: fixed
    location:
      path: products/cross_file_manager/pubspec.yaml
      line: 35
    claim: >-
      `material_ui: any` был unresolved migration placeholder и вызывал pub publish warning.
    fix: >-
      Исправлено в `5a21d8a build: constrain material ui dependency`: constraint установлен на `^1.13.0`, соответствующий уже разрешённой lockfile version.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/cross_file_manager/lib/src/managers/memory_cache.dart
      line: 22
    claim: >-
      `cacheWarmUp` был объявлен, но никогда не инициализировался и не использовался; фактическое обращение привело бы к `LateInitializationError`.
    fix: >-
      Исправлено в `85ebde9 refactor: remove uninitialized warm-up cache field`; изменение задокументировано в `CHANGELOG.md`.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/cross_file_manager/lib/src/loaders/zip_loader.dart
      line: 91
    claim: >-
      Во время fo-fix reproduction был обнаружен дополнительный zip-slip defect: archive entry `../evil.txt` записывалась outside extraction directory. Regression test до исправления падал с `Expected: false / Actual: true` и log показывал запись в escaped path.
    fix: >-
      Исправлено в `848d4af fix: constrain zip extraction to its output directory`: extraction output normalize/relative-проверяется относительно `baseOutPath`, unsafe entries пропускаются; regression test `test/zip_loader_security_test.dart` подтверждает, что benign entry извлекается, а escaping entry не создаётся.
diffRange: products/cross_file_manager:74fce31f03fafe58b9b6f9ba34faddbe61a67f38...848d4af6ed914f310513d698b854a1fcd9d5f993
candidateSha: 848d4af6ed914f310513d698b854a1fcd9d5f993
filesReviewed:
  - products/cross_file_manager/lib/src/loaders/plain_firebase_loader.dart
  - products/cross_file_manager/lib/src/loaders/zip_loader.dart
  - products/cross_file_manager/lib/src/managers/memory_cache.dart
  - products/cross_file_manager/test/plain_firebase_loader_test.dart
  - products/cross_file_manager/test/zip_loader_security_test.dart
  - products/cross_file_manager/pubspec.yaml
  - products/cross_file_manager/pubspec.lock
  - products/cross_file_manager/example/pubspec.lock
  - products/cross_file_manager/example/windows/flutter/generated_plugin_registrant.cc
  - products/cross_file_manager/example/windows/flutter/generated_plugins.cmake
  - products/cross_file_manager/CHANGELOG.md
contractSemantics: documented Firebase capability restored; zip extraction hardened; no intentional public API removal beyond nonfunctional protected cache field
---

# Code review: products/cross_file_manager fix verification

## Вердикт: Approved (blockLevel: observation)

Все findings из `REVIEW-CODE-2026-12-14-14` исправлены. Дополнительный zip-slip defect, найденный во время reproduction pass, также исправлен и покрыт regression test. Открытых findings на candidate SHA `848d4af6ed914f310513d698b854a1fcd9d5f993` не осталось.

## Механический уровень

Чистый результат на post-fix tree:

- `flutter analyze --no-pub --fatal-infos --fatal-warnings` — `No issues found!`.
- `flutter analyze --no-pub --fatal-infos --fatal-warnings` в `example` — `No issues found!`.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 23 files (0 changed)`, exit 0.
- `flutter test` — `+6: All tests passed!`, exit 0.
- `flutter test` в `example` — `+1: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- `git diff --check` перед commits — exit 0.
- `git status --short` в `products/cross_file_manager` после commits — пусто.

## Reproduction evidence

Zip-slip был сначала доказан failing test до fix: `test/zip_loader_security_test.dart` ожидал отсутствие escaped file, но получил `Actual: <true>`; log показывал extraction в path с `../evil.txt`. После fix тот же test passes, benign `kb/flow.csv` продолжает извлекаться, unsafe entry пропускается.

Firebase regression test до fix соответствовал бы unconditional throw; после fix `PlainFirebaseLoader().cacheManager` является `FirebaseCacheManager`. Live Firebase network integration не выполнялась: тест проверяет wiring и compile-time compatibility, а не доступ к реальному bucket.

## Ось A — структурная корректность

Zip extraction теперь ограничен собственным output directory. Dead uninitialized cache field удалён. Firebase loader снова имеет реальный backing implementation.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

`material_ui` имеет normal semver constraint; `flutter_cache_manager_firebase` pinned как `^2.2.0` (release age 7 дней на момент pass, verified publisher baseflow.com). Transitive Firebase versions resolved to pre-existing mature patch lines, not same-day releases.

## Ось D — forward-only compliance

Вместо permanent commented-out dependency восстановлена современная implementation. Parallel legacy path не сохранялся.

## Ось E — ясность для агентов

README capability map и implementation снова согласованы. Test names прямо фиксируют security и Firebase wiring intent.

## Ось F — прагматизм

Diff остаётся локальным: dependency restoration, minimal extraction guard, dead-field removal, tests and generated lock/plugin artifacts.

## Ось G — слепые зоны

Не выполнялся live Firebase emulator/network round trip; это остаётся integration blind spot, но не open finding для текущего hygiene pass. Memory-cache eviction semantics по-прежнему не покрыты exhaustive tests, однако конкретного incorrect behavior не подтверждено.

## Ось H — вывод о переломе

Замечаний нет на уровне выполненных verification gates. Documented Firebase capability больше не является guaranteed-throwing path.

## Соответствие спецификации

README уже заявлял Firebase loaders; implementation теперь соответствует документированному contract вместо изменения public documentation. Zip extraction hardening не меняет documented happy path.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Нет изменения operating model или команд |
| README | No | Firebase capability уже была documented; implementation приведён в соответствие |
| CHANGELOG | Yes — updated | Зафиксированы cache-field removal, Firebase restoration и zip extraction hardening |
| Compass XML | No | Dart source в текущем продукте не использует Compass headers |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменения implementation/local package metadata, не documentation-template semantics |
| Generated artifacts | Yes — updated | Root/example lockfiles и Windows plugin registration синхронизированы с Firebase dependency |

## Вопросы автору

Нет блокирующих вопросов. Для future release стоит решить, нужен ли отдельный Firebase emulator integration test как HIGH-tier verification.
