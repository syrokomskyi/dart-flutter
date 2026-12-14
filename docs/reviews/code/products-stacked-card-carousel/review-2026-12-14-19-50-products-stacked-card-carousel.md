---
reviewId: REVIEW-CODE-2026-12-14-08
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
      path: products/stacked_card_carousel/lib/stacked_card_carousel.dart
      line: 72
    claim: >-
      `_StackedCardCarouselState.build` вызывает `widget._pageController.addListener(...)` на каждый rebuild и никогда не удаляет listener. Следовательно, число listeners растёт безгранично, а каждый scroll вызывает всё больше duplicate `setState`. Дополнительно constructor подставляет один global `_defaultPageController` для всех carousel instances без owner/dispose, поэтому независимые widgets разделяют page state, а controller живёт вечно. README документирует default как `PageController()`, то есть обычный per-instance controller; текущая реализация этому lifecycle expectation не соответствует. История относит обе части к upstream implementation 2020 года, а не к осознанному Warpgogol contract.
    fix: >-
      Сначала добавить widget regression tests, доказывающие duplicate listener registration и shared default controller; затем перенести listener registration в `initState`, корректно обрабатывать `didUpdateWidget`/`dispose`, создавать internal `PageController` per instance и dispose только owned controller без изменения public constructor API.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/stacked_card_carousel/lib/stacked_card_carousel.dart
      line: 100
    claim: >-
      Strict formatter gate падает на tracked library source: `dart format --output=show` отличается вокруг `MediaQuery.of(context).textScaler.scale(1.0)` line wrapping. Это единственный formatting drift в продукте.
    fix: >-
      Применить `dart format` к `lib/stacked_card_carousel.dart` и закоммитить formatting-only change отдельно от lifecycle fix.
diffRange: products/stacked_card_carousel:1d6d7b7bf0150b99a63a7480f7553514ad8d6396...HEAD
candidateSha: 39f5c257659bf959002fef5a745ce50d90149e46
filesReviewed:
  - products/stacked_card_carousel/lib/stacked_card_carousel.dart
  - products/stacked_card_carousel/example/lib/main.dart
  - products/stacked_card_carousel/example/lib/inverted_direction.dart
  - products/stacked_card_carousel/example/test/widget_test.dart
  - products/stacked_card_carousel/pubspec.yaml
  - products/stacked_card_carousel/example/pubspec.yaml
  - products/stacked_card_carousel/analysis_options.yaml
  - products/stacked_card_carousel/README.md
  - products/stacked_card_carousel/CHANGELOG.md
contractSemantics: none
---

# Code review: products/stacked_card_carousel full-tree pass

## Вердикт: Needs revision (blockLevel: hard)

Механический analysis-уровень чист, но widget controller lifecycle содержит подтверждаемый чтением defect с memory/state consequences. Strict format gate также красный на одном tracked source file.

## Механический уровень

`flutter analyze --fatal-infos --fatal-warnings` — no issues в root и example; `flutter test` в example — pass; `dart pub publish --dry-run` — 0 warnings и 1 version-ordering hint. `dart format --output=none --set-exit-if-changed .` — fail для `lib/stacked_card_carousel.dart`.

## Ось A — структурная корректность

OBS-A-1: controller listener добавляется в `build`, не удаляется, а default controller является global singleton. Это одновременно memory leak, duplicate work и shared-state bug между независимыми carousel instances.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

OBS-C-1: formatting drift. Отдельное ecosystem observation: у продукта нет `.github/workflows`, хотя он managed/publishable и имеет executable Flutter test. Поскольку явный fleet mandate обязательного CI для каждого legacy-adopted продукта в этом review не найден, это не записано как open finding, но вопрос сохранён ниже.

## Ось D — forward-only compliance

Замечаний нет. Compatibility paths не обнаружены; исправление lifecycle не требует сохранения erroneous shared-controller behavior.

## Ось E — ясность для агентов

Private fields затрудняют внешнее наблюдение controller ownership, поэтому regression tests должны проверять behavior через injected controller и widget identity, а не через private state.

## Ось F — прагматизм

Замечаний нет. Нужен точечный lifecycle fix в одном state class, а не redesign carousel API.

## Ось G — слепые зоны

Существующий единственный smoke test проверяет первичный render, но не rebuild behavior, listener count, controller replacement, dispose или независимость двух instances. Эти зоны прямо скрывают OBS-A-1.

## Ось H — вывод о переломе

Текущее состояние нельзя считать verifiably green: формальный analyzer чист, но lifecycle defect делает поведение хуже с каждым rebuild и нарушает isolation между instances.

## Соответствие спецификации

Внешней формальной спецификации нет. README задаёт default `pageController` как `PageController()` и описывает independent widget use; implementation использует shared singleton и не владеет lifecycle корректно.

## Вопросы автору

1. Нужно ли onboarding-ом добавить generated Flutter CI workflow для этого legacy-adopted продукта, как у большинства Flutter products fleet?
2. Version-ordering hint pub.dev (`0.0.4` после `0.0.3-nullsafety.1`) не исправлялся, потому что publication/version policy отложена оператором.
