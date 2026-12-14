---
reviewId: REVIEW-CODE-2026-12-14-03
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
      path: products/pure_dart_ui/lib/src/geometry.dart
      line: 1
    claim: >-
      Производные файлы Flutter (`geometry.dart`, `lerp.dart`, а теперь и переписанный `color.dart`) распространяются без полного текста BSD-лицензии Flutter в репозитории; `geometry.dart` и `lerp.dart` также не сохраняют copyright notice Flutter Authors, хотя сами объявляют себя скопированным из Flutter кодом. upstream LICENSE требует сохранить copyright notice, условия и disclaimer при redistribution в source form.
    fix: >-
      Включить полный текст BSD-лицензии Flutter в репозиторий `pure_dart_ui` (например, `LICENSE-FLUTTER`), добавить корректный copyright/license header во все производные файлы `lib/src/color.dart`, `lib/src/geometry.dart`, `lib/src/lerp.dart` и отразить добавление в CHANGELOG.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/pure_dart_ui/README.md
      line: 61
    claim: >-
      Capability map называет только `sRGB` и `displayP3`, хотя реализованный публичный enum `ColorSpace` также экспортирует `extendedSRGB`; сгенерированная документация занижает фактическую API-поверхность.
    fix: >-
      Исправить источник overlay в `products/dart_flutter_fresher/dart/pure_dart_ui/+/+README.md/capability_map.md`, перегенерировать документацию через Fresher и закоммитить только полученный документальный diff; не редактировать сгенерированный README вручную.
  - id: OBS-G-2
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: products/pure_dart_ui/lib/src/color.dart
      line: 449
    claim: >-
      `_ClampTransform` зеркалит upstream-реализацию Flutter 3.50.3, которая не вызывает свой `child`; поэтому маршруты преобразования, идущие через clamp-transform, поведенчески совпадают с `dart:ui`, но не выполняют математически ожидаемое дополнительное преобразование. Parity-harness подтвердил совпадение с настоящим `dart:ui`; это принятое следствие выбранного режима точного зеркала, а не локальное отклонение.
    resolution: >-
      Оператор выбрал уровень «Точное зеркало Flutter»; локальное исправление upstream-поведения нарушило бы этот контракт соответствия.
  - id: OBS-H-1
    kind: note
    axis: H
    severity: observation
    status: waived
    location:
      path: products/pure_dart_ui
    claim: >-
      Локальный коммит `7283a92` смешал mirror-реализацию с отдельной регенерацией документации Fresher, поэтому история не разделяет эти workstream'ы атомарно.
    resolution: >-
      После явного вопроса оператор выбрал вариант «Оставить смешанный коммит»; переписывание локальной истории не выполнялось, а версия и CHANGELOG оформлены отдельным коммитом `34ee79a`.
diffRange: products/pure_dart_ui:88578d1...34ee79a
candidateSha: 34ee79a7ab64263232b8a24df718c2871a655bda
filesReviewed:
  - products/pure_dart_ui/CHANGELOG.md
  - products/pure_dart_ui/CODE_OF_CONDUCT.md
  - products/pure_dart_ui/CONTRIBUTING.md
  - products/pure_dart_ui/README.md
  - products/pure_dart_ui/SECURITY.md
  - products/pure_dart_ui/STYLEGUIDE.md
  - products/pure_dart_ui/example/README.md
  - products/pure_dart_ui/lib/src/color.dart
  - products/pure_dart_ui/lib/src/geometry.dart
  - products/pure_dart_ui/lib/src/lerp.dart
  - products/pure_dart_ui/pubspec.yaml
  - products/pure_dart_ui/test/color_test.dart
  - products/pure_dart_ui/test/geometry_test.dart
  - products/pure_dart_ui/test/lerp_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - публичный API `package:pure_dart_ui/pure_dart_ui.dart` (`Color`, `ColorSpace`, `OffsetBase`, `Offset`, `Size`, `Rect`, `lerpDouble`, `clampDouble`)
  - consumer probe `products/dart_tiledmap` через временный `dependency_overrides` на `../pure_dart_ui`
  - generated README capability map и pubspec metadata/version
  - runtime parity probe против `dart:ui` Flutter 3.50.3 во временном `_output/flutter_parity`
---

# Code review: products/pure_dart_ui 88578d1...34ee79a

## Вердикт: Needs revision (blockLevel: warning)

Реализация `Color` поведенчески подтверждена против настоящего `dart:ui`, а ближайший потребитель `dart_tiledmap` проходит analyze и все тесты через временный path-override. Однако найдены два исправимых дефекта оформления поставки: неполная лицензионная атрибуция производного Flutter-кода и неточная capability map для `ColorSpace`.

## Механический уровень

Pass. В `products/pure_dart_ui`: `dart pub get` успешно, `dart format --output=none --set-exit-if-changed lib test example` — 0 changed, `dart analyze` — no issues, `dart test` — +51/all passed, `dart run example/main.dart` выводит новое float-представление `Color`. В `products/dart_tiledmap` с временным override на `../pure_dart_ui`: `dart pub get` разрешил `pure_dart_ui 0.2.0 from path`, `dart analyze` — no issues, `dart test` — +134/all passed; override и lockfile восстановлены, потребительский worktree чист.

Дополнительный runtime parity probe во временном `_output/flutter_parity` под `flutter test`: +13/all passed. Он сравнивал `pure_dart_ui` с настоящим `dart:ui` по integer constructors, component mutation, `lerp` (включая mixed color spaces и nullable endpoints), всем девяти парам преобразований `sRGB`/`extendedSRGB`/`displayP3`, alpha blending, luminance, legacy accessors, `getAlphaFromOpacity`, `toString`, `lerpDouble`, `clampDouble` и interpolation-операциям геометрии. Harness был scratch-проверкой и удалён после фиксации результата, чтобы не добавлять Flutter-зависимость в pure-Dart пакет.

## Ось A — структурная корректность

Замечаний нет. Токен-level сравнение `Color`, `ColorSpace`, `_ColorTransform` и геометрических классов с upstream после удаления комментариев показало только ожидаемые адаптации: project lint `omit_local_variable_types` опускает explicit local types, `dart format` добавляет trailing commas, а engine-only private serialization (`Rect._getValue32`) не переносится. Удаление `_lerpInt`/`_clampInt` обосновано тем, что в портируемом subset у них не осталось потребителей.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Замечаний нет по коду. Пакет остаётся pure-Dart, не добавляет Flutter SDK dependency и не расширяется за согласованный subset (`Radius`, `RRect`, painting/text/windowing не переносятся). Consumer probe подтверждает, что `dart_tiledmap` компилируется и ведёт себя без регрессий.

## Ось D — forward-only compliance

Замечаний нет в контексте согласованного контракта. Deprecated legacy color accessors намеренно сохранены потому, что оператор выбрал точное зеркало Flutter 3.50.3; это upstream migration path, а не локальный compatibility shim.

## Ось E — ясность для агентов

OBS-E-1 open: generated README capability map не перечисляет `extendedSRGB`, хотя enum экспортируется и участвует в public API. Остальные API-названия и тестовые сообщения читаемы; ungrounded assertions не обнаружены.

## Ось F — прагматизм

Замечаний нет. Реализация адаптирует upstream вместо изобретения параллельной цветовой математики; зависимостей не добавлено; scratch parity harness не оставлен в пакете.

## Ось G — слепые зоны

OBS-G-1 open: лицензионная поставка неполная. OBS-G-2 waived: upstream `_ClampTransform` имеет неинтуитивное поведение, но оно сознательно зеркалится; это нужно учитывать при будущем upstream sync, а не исправлять локально в рамках текущего контракта.

## Ось H — вывод о переломе

OBS-H-1 waived: смешанный коммит — принятый оператором residual. Evidence-цепочка самой реализации полная: upstream diff, unit tests, runtime parity probe, consumer probe, version/CHANGELOG. Публикация на pub.dev не выполнялась и не заявляется.

## Соответствие спецификации

| Требование из согласованного плана | Статус | Evidence |
| --- | --- | --- |
| Переписать `Color` как pure-Dart адаптацию Flutter 3.50.3 (`double` channels, `ColorSpace`, `Color.from`, `withValues`, `toARGB32`, transforms, updated `lerp`/`alphaBlend`/luminance/equality/hash/toString, deprecated legacy API) | Done | `lib/src/color.dart`; `test/color_test.dart`; runtime parity probe +13 |
| Сверить `lerp.dart` и текущие публичные члены геометрии, внеся только реальные расхождения, без расширения до `Radius`/`RRect`/`RSuperellipse` | Done | `lib/src/geometry.dart`, `lib/src/lerp.dart`; токен-level comparison; `test/geometry_test.dart`, `test/lerp_test.dart` |
| Портировать релевантные upstream-тесты, убрав engine-only части | Done | 51 проходящий тест в package suite |
| Обновить версию до `0.2.0`, оставить SDK constraint `>=3.0.0 <4.0.0` | Done | `pubspec.yaml`; `CHANGELOG.md` |
| Проверить сам пакет | Done | format/analyze/test/example — все pass |
| Проверить ближайшего потребителя `dart_tiledmap` | Done | analyze pass, +134 tests pass через временный override; worktree восстановлен |
| Не публиковать в pub.dev и не смешивать с fleet README rollout | Done с оговоркой | Публикации не было; mixed commit residual зафиксирован как OBS-H-1 по решению оператора |

## Вопросы автору

1. При следующем upstream sync нужно явно проверить, исправлен ли `_ClampTransform` во Flutter: локально изменять это поведение нельзя, пока действует контракт точного зеркала.
2. При будущем публичном релизе стоит решить, нужно ли отдельно упоминать в человеческой документации wide-gamut clamping semantics; текущая capability map сначала должна хотя бы корректно перечислять `extendedSRGB`.
