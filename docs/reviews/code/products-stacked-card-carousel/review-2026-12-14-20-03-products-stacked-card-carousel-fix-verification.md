---
reviewId: REVIEW-CODE-2026-12-14-09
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
      path: products/stacked_card_carousel/lib/stacked_card_carousel.dart
      line: 71
    claim: >-
      Pre-fix implementation регистрировал `PageController` listener в `build` на каждый rebuild, никогда не удалял его и использовал один global `_defaultPageController` для всех default instances. Новый widget regression test сначала подтвердил red: после повторного `pumpWidget` listener count вырос с 1 до 2.
    fix: >-
      Исправлено в `686d0ec fix: manage carousel page controller lifecycle`: listener регистрируется один раз в `initState`, корректно переносится при replacement controller, удаляется в `dispose`, default controller создаётся per state instance и dispose только owned controller. Regression tests покрывают rebuild stability, controller replacement и default-controller lifecycle.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: fixed
    location:
      path: products/stacked_card_carousel/lib/stacked_card_carousel.dart
      line: 139
    claim: >-
      Tracked library source не соответствовал canonical `dart format` line wrapping вокруг `textScaler.scale(1.0)`, из-за чего strict formatter gate был красным.
    fix: >-
      Исправлено отдельным formatting-only commit `5861e50 style: format carousel source`.
diffRange: products/stacked_card_carousel:39f5c257659bf959002fef5a745ce50d90149e46...686d0ecc822238692d9807b5264752b24c82f382
candidateSha: 686d0ecc822238692d9807b5264752b24c82f382
filesReviewed:
  - products/stacked_card_carousel/lib/stacked_card_carousel.dart
  - products/stacked_card_carousel/test/stacked_card_carousel_test.dart
  - products/stacked_card_carousel/example/test/widget_test.dart
  - products/stacked_card_carousel/CHANGELOG.md
contractSemantics: none
---

# Code review: products/stacked_card_carousel fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-14-08` исправлены в двух product commits. Открытых findings на candidate SHA `686d0ecc822238692d9807b5264752b24c82f382` не осталось.

## Механический уровень

Чистый результат на post-fix tree:

- `flutter analyze --no-pub --fatal-infos --fatal-warnings` в root — `No issues found!`.
- `flutter analyze --no-pub --fatal-infos --fatal-warnings` в `example` — `No issues found!`.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 5 files (0 changed)`, exit 0.
- `flutter test` в root — `+3: All tests passed!`, exit 0.
- `flutter test` в `example` — `+1: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings and 1 hint.`, exit 0.
- `git status --short` в `products/stacked_card_carousel` после commits — пусто.

## Reproduction evidence

`commands.verifyReproduction` отсутствует в `forge.yaml`, поэтому reproduction verification выполнена в degraded mode. До production fix новый test `controller listener is stable across rebuilds and removed` упал с `Expected: <1>`, `Actual: <2>` после второго `pumpWidget`, что прямо подтвердило duplicate listener registration. После lifecycle fix тот же test проходит без ослабления assertion; дополнительные tests проверяют replacement controller и default-controller dispose path.

## Ось A — структурная корректность

Controller ownership теперь соответствует Flutter state lifecycle: нет registration в `build`, нет shared global default controller, нет duplicate listeners, external controller не dispose виджетом.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Formatting gate чист. Вопрос об onboarding generated CI workflow остаётся операторским решением и не является open code finding в этом pass.

## Ось D — forward-only compliance

Erroneous shared-controller behavior не сохранялся как compatibility mode. Public constructor API не изменён.

## Ось E — ясность для агентов

Lifecycle теперь явный: `_attachController`, `_detachController`, `_handlePageChanged`. Regression tests описывают observable contract без доступа к private state.

## Ось F — прагматизм

Изменение ограничено одним state class и focused widget tests; carousel rendering algorithm не переписывался.

## Ось G — слепые зоны

Прежняя зона rebuild/dispose закрыта тремя root widget tests в дополнение к существующему example smoke test.

## Ось H — вывод о переломе

Замечаний нет по коду. Остаётся pre-existing pub.dev version-ordering hint: текущая версия `0.0.4` следует за опубликованной `0.0.3-nullsafety.1` не так, как ожидает pub versioning heuristic. Он не исправлялся, потому что package versioning/publication policy отложена оператором; warnings при этом равны нулю.

## Соответствие спецификации

README описывает default `pageController` как `PageController()` для обычного widget use. После fix default controller действительно per-instance и корректно owned/disposed.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Нет изменения operating model или команд |
| README | No | Public API и documented attributes не изменились |
| CHANGELOG | Yes — updated | Добавлена запись в `Unreleased` о page-controller lifecycle fix |
| Compass XML | No | Dart source в текущем продукте не использует Compass headers |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменения локальны для `products/stacked_card_carousel` |
| Generated artifacts | No | Генерация не затронута |

## Вопросы автору

1. Оставить ли продукт без generated CI workflow как legacy-adopted exception или onboarding-нуть позже единообразно?
2. Решить version-ordering hint только вместе с отложенной publication/version policy.
