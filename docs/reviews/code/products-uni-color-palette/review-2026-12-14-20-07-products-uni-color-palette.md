---
reviewId: REVIEW-CODE-2026-12-14-10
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
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/uni_color_palette/pubspec.yaml
      line: 36
    claim: >-
      Root package и оба example apps несут `dependency_overrides: wfile: ^0.5.4`, добавленные в `2e90946` специально “for the archive 4 chain in the examples” при старом resolution через `wfile 0.4.3`/archive 3. Теперь `uni_color_model 0.2.2` сам объявляет `wfile: ^0.5.4`, а root lock уже резолвит `wfile 0.5.5`; override стал redundant, но продолжает маскировать естественное решение pub solver и вводит misleading `direct overridden` dependency в publishable package metadata.
    fix: >-
      Удалить stale `dependency_overrides` из root и обоих example pubspecs, выполнить product-native `dart pub get` / `flutter pub get` и подтвердить, что resolution и tests остаются зелёными без изменения версий.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/uni_color_palette/test/palettes_test.dart
      line: 35
    claim: >-
      Strict formatter gate падает на tracked test source: `dart format --output=show` переносит длинное conditional assignment `final tolerated = entry.key == 'ral' ? ...`. Это единственный formatting drift в продукте.
    fix: >-
      Применить `dart format` к `test/palettes_test.dart` и закоммитить formatting-only change отдельно от dependency metadata cleanup.
diffRange: products/uni_color_palette:52d6d43f55c88526ab0aa4f268b6ab63823a7fe8...HEAD
candidateSha: aa57f4b0f94b653d184ae91e5192e2c84ca846f1
filesReviewed:
  - products/uni_color_palette/lib/uni_color_palette.dart
  - products/uni_color_palette/lib/src/palettes/commodore_64.dart
  - products/uni_color_palette/lib/src/palettes/ral.dart
  - products/uni_color_palette/lib/src/palettes/zeplin.dart
  - products/uni_color_palette/test/palettes_test.dart
  - products/uni_color_palette/pubspec.yaml
  - products/uni_color_palette/example/all_colors/pubspec.yaml
  - products/uni_color_palette/example/all_palettes/pubspec.yaml
  - products/uni_color_palette/analysis_options.yaml
  - products/uni_color_palette/.github/workflows/dart-ci.yml
contractSemantics: package-resolution metadata only; no public API semantics
---

# Code review: products/uni_color_palette full-tree pass

## Вердикт: Needs revision (blockLevel: warning)

Mechanical analysis/test/publish уровень чист, но strict formatting gate красный, а dependency metadata содержит подтверждённо устаревшие solver overrides.

## Механический уровень

`dart analyze` — no issues; `dart test` baseline — pass; `dart pub publish --dry-run` — 0 warnings. `dart format --output=none --set-exit-if-changed .` — fail только для `test/palettes_test.dart`.

## Ось A — структурная корректность

Продукт преимущественно состоит из large generated palette tables; они рассматривались как generated data artifacts, а не как line-by-line hand-written logic. Public export layer минимален. Замечаний к структуре palette data нет; известные RAL duplicates уже закрыты ratchet test с exact tolerated set.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

OBS-C-1: stale dependency overrides больше не соответствуют текущей fleet resolution (`uni_color_model 0.2.2` уже несёт нужный `wfile` constraint). OBS-C-2: formatting drift.

## Ось D — forward-only compliance

Замечаний нет. Удаление obsolete override является forward-only cleanup, а не compatibility break для consumers: overrides в опубликованном пакете не являются inherited consumer contract.

## Ось E — ясность для агентов

Ratchet comment в `palettes_test.dart` явно объясняет RAL legacy debt и является хорошим agent-facing evidence. Overrides наоборот вводят в заблуждение, потому что commit intent относится к уже прошедшему dependency state.

## Ось F — прагматизм

Замечаний нет. Нужны только удаление stale metadata и formatter application.

## Ось G — слепые зоны

Существующий invariant coverage необычно хорош для large generated data: non-empty/source, unique names с ratchet, Commodore hardware count/order, lookup. Слепых зон, требующих новых findings в этом pass, не выявлено.

## Ось H — вывод о переломе

Замечаний уровня defect нет; продукт требует hygiene revision до zero-warning состояния.

## Соответствие спецификации

Формальной spec нет. README/package purpose — color palettes with links to sources; текущие palette data и invariant tests соответствуют этому назначению.

## Вопросы автору

1. `material_ui: any` в двух non-publishable example apps не записан как finding: examples уже pinned через committed lockfiles, а fleet policy для non-publishable example constraints не найден. Вопрос остаётся для единой fleet dependency policy.
