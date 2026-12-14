---
reviewId: REVIEW-CODE-2026-12-14-04
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: open
    location:
      path: products/fresher/test/fresh_pubspec_test.dart
      line: 16
    claim: >-
      Полный прогон `dart test --concurrency=1 --reporter expanded` на HEAD `21a7cd92e8ba2a401aaa71038fc74073d92ae323` воспроизводимо падает в `correct data, outdatedAsJson pubspec.yaml, no pubspec.lock`: ожидаются 4 outdated-пакета, фактически возвращается только `meta`. Тот же тест проходит изолированно и в паре `upgrade_project_test` + `fresh_pubspec_test`, поэтому дефект связан не с одним assertions-модулем, а с разделяемым mutable fixture `test/data/pubspec_yaml_only`, который разные suites читают, перезаписывают и резолвят через `dart pub outdated` с побочными `pubspec.lock` и `.dart_tool`.
    fix: >-
      Изолировать fixture pubspec на уровне каждого теста: копировать `pubspec.original.yaml` во временную project-директорию в `setUp`, запускать `FreshPubspec` и `UpgradeProject` только против этой копии и удалять временную директорию в `tearDown`; не полагаться на порядок suites, shared cwd, shared `pubspec.lock` или shared `.dart_tool`.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/fresher/lib/src/command/upgrade_project.dart
      line: 34
    claim: >-
      В `UpgradeProject.run` остались два commented-out exploratory-блока (строки 34-37 и 64-78) с обращениями к `print` и к старой ручной модели обновления зависимостей. `git blame` относит их к первоначальному коммиту `78984740`; действующая реализация уже использует `FreshPubspec.upgraded`, поэтому блоки являются мёртвым контекстом, а не документацией текущего поведения.
    fix: >-
      Удалить оба commented-out exploratory-блока из `lib/src/command/upgrade_project.dart`; не восстанавливать старую ручную модель и не менять действующий путь через `FreshPubspec.upgraded`.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/fresher/lib/src/fresher.dart
      line: 291
    claim: >-
      В `allScopeFilesVariables` выражение `files.map((file) { ... })` не присваивается и не материализуется. Так как `Iterable.map` в Dart ленив, весь блок строк 291-300 никогда не выполняется; он дублирует последующую функцию `look` и является dead code, который вводит следующего агента в заблуждение о порядке обработки переменных.
    fix: >-
      Удалить неиспользуемый ленивый `files.map` блок строк 291-300 и оставить единственный исполняемый путь через `look` в `return [for (final file in files) ...look(WFile(file))]`.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/fresher/bin/fresher.dart
      line: 20
    claim: >-
      CLI выводит user-facing строку `Argumets:` вместо `Arguments:`; это видимая орфографическая ошибка в первом сообщении каждого запуска инструмента.
    fix: >-
      Исправить вывод на `Arguments:` и при необходимости обновить ожидания тестов/захваченный вывод.
diffRange: products/fresher:226293a88c7480a544dddaf6e075633a0f6a69de...HEAD
candidateSha: 21a7cd92e8ba2a401aaa71038fc74073d92ae323
filesReviewed:
  - products/fresher/.github/workflows/dart-ci.yml
  - products/fresher/analysis_options.yaml
  - products/fresher/bin/fresher.dart
  - products/fresher/dart_test.yaml
  - products/fresher/example/main.dart
  - products/fresher/lib/fresher.dart
  - products/fresher/lib/src/command/upgrade_project.dart
  - products/fresher/lib/src/fresh_pubspec.dart
  - products/fresher/lib/src/fresher.dart
  - products/fresher/lib/src/pubspec.dart
  - products/fresher/pubspec.yaml
  - products/fresher/test/command/upgrade_project_test.dart
  - products/fresher/test/data/pubspec_yaml_only/pubspec.original.yaml
  - products/fresher/test/data/pubspec_yaml_only/pubspec.yaml
  - products/fresher/test/fresh_pubspec_test.dart
contractSemantics: none
---

# Code review: products/fresher full-tree pass

## Вердикт: Needs revision (blockLevel: warning)

Механический analyzer-уровень чист, но полный test-suite воспроизводимо красный, а в implementation-коде есть два подтверждённых dead-code участка. Дополнительное наблюдение — орфографическая ошибка в первом user-facing сообщении CLI.

## Механический уровень

Смешанный результат. `dart analyze --fatal-infos` — no issues; `dart format --output=none --set-exit-if-changed .` — exit 0; `dart pub publish --dry-run` — 0 warnings. При этом `dart test` на pre-fix HEAD падает: `Expected: <4>`, `Actual: <1>` в `test/fresh_pubspec_test.dart:20`; red-run зафиксирован в `C:/Users/signmotion/AppData/Local/Temp/dart-flutter-review/test-fresher__root.log` и повторён расширенным прогоном с `--concurrency=1`.

## Ось A — структурная корректность

OBS-A-1: dead commented-out implementation blocks в `upgrade_project.dart`. OBS-A-2: ленивый `files.map` без потребителя в `fresher.dart`, который никогда не выполняется и дублирует `look`.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Замечаний нет. `analysis_options.yaml` побайтово совпадает с fleet Dart template, workflow выполняет format/analyze/test, а пакетные границы не нарушены.

## Ось D — forward-only compliance

Замечаний нет. Compatibility-shim или dual-path в рецензированном дереве не обнаружены; `EmojiTemplate` остаётся необходимым workaround, потому что upstream PR `jonahwilliams/mustache#6` всё ещё открыт.

## Ось E — ясность для агентов

OBS-E-1: user-facing typo `Argumets` в CLI. Использование `print` в `bin/fresher.dart` и runner-инфраструктуре здесь относится к intentional CLI output и не записано как отдельный дефект.

## Ось F — прагматизм

Замечаний нет по текущим evidence. Пакет использует уже установленные зависимости; новых абстракций или scope creep в этом review не вводится.

## Ось G — слепые зоны

OBS-G-1: shared mutable fixture делает test-suite зависимым от порядка/состояния предыдущих suites и от побочных pub-артефактов. Это подтверждено тем, что полный серийный прогон падает, а изолированный прогон и усечённая пара suites проходят.

## Ось H — вывод о переломе

Замечаний нет сверх OBS-G-1. Текущее состояние нельзя считать verifiably green: красный test-suite воспроизводится на зафиксированном candidate SHA.

## Соответствие спецификации

Спецификация для этого fleet-wide hygiene pass недоступна — проверка пропущена. Операторский запрос требует отсутствия ошибок и предупреждений во всех продуктах.

## Вопросы автору

1. Нужно ли в будущем заменить live `dart pub outdated` в unit tests на детерминированный process-runner fixture; текущее исправление изолирует filesystem state, но сеть pub.dev остаётся внешней зависимостью.
