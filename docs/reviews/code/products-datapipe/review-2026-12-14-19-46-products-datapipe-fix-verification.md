---
reviewId: REVIEW-CODE-2026-12-14-07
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
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/datapipe/lib/src/pumps/list_int_to_file.dart
      line: 14
    claim: >-
      Pre-fix `ListIntToFilePump` использовал asynchronous `writeAsString('$a')`: записывал строковое представление byte list и неawaitил запись. Новый regression test сначала подтвердил red: byte-for-byte round-trip `File -> List<int> -> File` не совпадал с исходным binary content.
    fix: >-
      Исправлено в `34ca4d7 fix: write byte lists as binary files`: pump теперь использует `writeAsBytesSync(a.data)`, а regression test сравнивает bytes входного и выходного файла.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: fixed
    location:
      path: products/datapipe/test/helpers/utils.dart
      line: 6
    claim: >-
      Tests писали generated output в repository-local `./_output`; ignored artifacts затем попадали в local strict formatter scan и делали verification зависимой от состояния checkout.
    fix: >-
      Исправлено в `34ca4d7 fix: write byte lists as binary files`: `createTestOutputPath()` создаёт per-suite system-temp directory и регистрирует `tearDownAll` cleanup с bounded retry для transient Windows file locks.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: fixed
    location:
      path: products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
      line: 4
    claim: >-
      Два tracked pump source files не соответствовали canonical `dart format` line wrapping, поэтому strict CI format gate был красным на clean resolved tree.
    fix: >-
      Исправлено в `5c864de style: format datapipe pump sources`; formatting-only diff ограничен `directory_to_dart_const_tags_bytes.dart` и `list_int_to_base64_string.dart`.
diffRange: products/datapipe:3fa9e322d8c699c47e75b6356169963c900180f3...5c864de419a1b82bcd7e61f3c7966a56a93f7ef7
candidateSha: 5c864de419a1b82bcd7e61f3c7966a56a93f7ef7
filesReviewed:
  - products/datapipe/lib/src/pumps/directory_to_dart_const_tags_bytes.dart
  - products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
  - products/datapipe/lib/src/pumps/list_int_to_file.dart
  - products/datapipe/test/helpers/utils.dart
  - products/datapipe/test/pump_directory_to_tags_bytes_test.dart
  - products/datapipe/test/pump_file_to_lists_test.dart
contractSemantics: none
---

# Code review: products/datapipe fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-14-06` исправлены в двух product commits. Открытых findings на candidate SHA `5c864de419a1b82bcd7e61f3c7966a56a93f7ef7` не осталось.

## Механический уровень

Чистый результат на post-fix tree:

- `dart analyze --fatal-infos` — `No issues found!`.
- `dart format --output=none --set-exit-if-changed $(git ls-files '*.dart')` — `Formatted 18 files (0 changed)`, exit 0.
- В clean `git archive HEAD` copy после `dart pub get` выполнен точный CI gate `dart format --output=none --set-exit-if-changed .` — `Formatted 18 files (0 changed)`, exit 0.
- `dart test --exclude-tags "(windows)" --concurrency=1` — `+8: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- `git diff --check` перед commits — exit 0.
- `git status --short` в `products/datapipe` после commits — пусто.

## Reproduction evidence

`commands.verifyReproduction` отсутствует в `forge.yaml`, поэтому reproduction verification выполнена в degraded mode. Перед production fix добавленный regression test упал в `test/pump_file_to_lists_test.dart`: ожидались bytes исходного `bg_eye.webp`, фактически файл на момент чтения был пуст/несоответствующим, потому что использовалась asynchronous text write. После замены на binary synchronous write тот же test project зелёный без ослабления assertion.

## Ось A — структурная корректность

`List<int> -> File` теперь соответствует binary contract. Red test был размещён в существующем `pump_file_to_lists_test.dart` рядом с adjacent conversions.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Tracked source formatting соответствует canonical formatter. Workflow не менялся; clean-copy probe воспроизводит CI precondition `dart pub get` перед format.

## Ось D — forward-only compliance

Compatibility shim для прежнего erroneous text-write behavior не добавлялся. Это исправление дефекта по documented contract, а не новый parallel path.

## Ось E — ясность для агентов

Regression test прямо называет round-trip и показывает expected invariant. Test helper явно создаёт isolated output root вместо скрытого repository-local `_output`.

## Ось F — прагматизм

Production diff — одна строка. Test cleanup retry ограничен 20 короткими попытками и нужен только из-за воспроизведённого transient Windows lock; redesign pump architecture не выполнялся.

## Ось G — слепые зоны

Бывшая binary-write blind spot теперь закрыта byte-for-byte test. Generated outputs больше не пишутся в repository-local `_output` из test suite.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA declared round-trip verified, strict mechanical gates зелёные.

## Соответствие спецификации

README заявляет `List<int> -> File`: “Writes bytes to the target file.” После `34ca4d7` implementation и regression test соответствуют этому контракту.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Нет изменения operating model или команд |
| README | No | README уже описывал binary-write contract; код приведён к нему |
| CHANGELOG | No | Продукт не готовится к release в этом hygiene pass; commit является непринятым worktree fix до release planning |
| Compass XML | No | Dart source в текущем продукте не использует Compass headers |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменения локальны для `products/datapipe` |
| Generated artifacts | No | Tests теперь пишут generated output во временную директорию |

## Вопросы автору

Нет блокирующих вопросов.
