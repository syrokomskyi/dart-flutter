---
reviewId: REVIEW-CODE-2026-12-14-06
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: hard
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/datapipe/lib/src/pumps/list_int_to_file.dart
      line: 14
    claim: >-
      `ListIntToFilePump` writes `writeAsString('$a')`, то есть строковое представление исходного `Pipe`/List, а не сами байты. Это прямо противоречит README capability contract `List<int> -> File`: “Writes bytes to the target file”, и делает binary round-trip `File -> List<int> -> File` повреждающим. Реализация идёт неизменной от первоначального коммита `89627930`; существующие tests покрывают `File -> List<int>` и Base64, но не проверяют byte-for-byte round-trip.
    fix: >-
      Сначала добавить failing round-trip test, который сравнивает bytes входного файла и выходного файла; затем заменить запись на binary-safe `writeAsBytesSync(a.data)` без изменения public API.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: open
    location:
      path: products/datapipe/test/helpers/utils.dart
      line: 2
    claim: >-
      Tests пишут generated output в repository-local `./_output`; при этом первая строка файла сохраняет закомментированный temp-dir вариант. `_output` игнорируется git, но `dart format --output=none --set-exit-if-changed .` всё равно сканирует эти generated Dart files, поэтому локальный strict format gate после тестов падает на untracked generated artifacts, которых нет в clean CI checkout. Это verification blind spot и загрязнение рабочего дерева.
    fix: >-
      Перевести test output на per-suite temporary directory через `Directory.systemTemp.createTempSync()` в test helper; не удалять существующие untracked artifacts без необходимости, а clean-gate evidence снимать на checkout без `_output`.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
      line: 4
    claim: >-
      Strict formatter gate на tracked source файлах не проходит: `dart format --output=show` отличается для `lib/src/pumps/list_int_to_base64_string.dart` и `lib/src/pumps/directory_to_dart_const_tags_bytes.dart` (line wrapping class declarations). Это не analyzer error, но это прямое нарушение собственного CI gate `dart format --output=none --set-exit-if-changed .`.
    fix: >-
      Применить `dart format` к двум tracked source files и зафиксировать только эти formatting changes; generated `_output` не считать product source и не включать в commit.
diffRange: products/datapipe:a38067bbe039486b8c23dc9b50f57c8c911a2e92...HEAD
candidateSha: 3fa9e322d8c699c47e75b6356169963c900180f3
filesReviewed:
  - products/datapipe/lib/datapipe.dart
  - products/datapipe/lib/src/pipe.dart
  - products/datapipe/lib/src/pump.dart
  - products/datapipe/lib/src/extensions/pipe.dart
  - products/datapipe/lib/src/extensions/save.dart
  - products/datapipe/lib/src/pumps/any_to_string.dart
  - products/datapipe/lib/src/pumps/directory_to_dart_const_tags_bytes.dart
  - products/datapipe/lib/src/pumps/file_to_dart_const_list_int.dart
  - products/datapipe/lib/src/pumps/file_to_list_int.dart
  - products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
  - products/datapipe/lib/src/pumps/list_int_to_file.dart
  - products/datapipe/test/pump_any_to_string_test.dart
  - products/datapipe/test/pump_directory_to_tags_bytes_test.dart
  - products/datapipe/test/pump_file_to_lists_test.dart
  - products/datapipe/test/helpers/utils.dart
  - products/datapipe/example/main.dart
  - products/datapipe/README.md
  - products/datapipe/.github/workflows/dart-ci.yml
  - products/datapipe/pubspec.yaml
contractSemantics: none
---

# Code review: products/datapipe full-tree pass

## Вердикт: Needs revision (blockLevel: hard)

Механический analyzer-уровень чист, publish dry-run чист, но найден подтверждённый binary-corruption defect в declared core capability. Дополнительно есть test-output isolation blind spot и tracked-source formatting drift.

## Механический уровень

`dart analyze` — no issues; `dart test` baseline — pass; `dart pub publish --dry-run` — 0 warnings. Strict format gate на текущем checkout падает: два tracked source files требуют reformatting, а также ignored generated `_output` artifacts попадают в локальный scan. Различение tracked/untracked подтверждено через `git ls-files` и byte-level сравнение `dart format --output=show`.

## Ось A — структурная корректность

OBS-A-1: `ListIntToFilePump` не выполняет declared binary-write semantics. Остальная pump topology компактна; dynamic dispatch в `Pipe.operator |` является намеренным core design, а не автоматически дефектом.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

OBS-C-1: tracked source formatting drift против собственного CI gate. Analysis options совпадает с fleet Dart template; workflow присутствует.

## Ось D — forward-only compliance

Замечаний нет. Legacy compatibility paths не обнаружены.

## Ось E — ясность для агентов

Основной pipeline читается компактно. Отдельная опасность — обманчиво простая строка `writeAsString('$a')`, которая выглядит как запись данных, но фактически сериализует wrapper.

## Ось F — прагматизм

Замечаний нет. Минимальный fix — точечное изменение binary write и test fixture isolation без redesign.

## Ось G — слепые зоны

OBS-G-1: test output пишется в repository-local `_output`; generated artifacts затем влияют на local strict format gate. Также отсутствовал byte-for-byte round-trip test для главной binary capability.

## Ось H — вывод о переломе

Текущее состояние не принято: binary round-trip declared в README неверен, а test-suite не доказывает этот контракт.

## Соответствие спецификации

Внешней формальной спецификации нет, но README является documented expectation source. Он прямо заявляет: `List<int> -> File` writes bytes to the target file. Текущая реализация этому не соответствует.

## Вопросы автору

Нет блокирующих вопросов; контракт в README однозначен.
