---
reviewId: REVIEW-CODE-2026-12-16-02
date: 2026-12-16
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-G-1
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: products/dart_company_lints/pubspec.yaml
    claim: >-
      Два впервые опубликованных пакета (`dart_company_lints` и `dart_tiledmap`) после upload имеют `publisherId: null`: Pub client не поддерживает первичную публикацию сразу в verified publisher, а bearer token из `pub-credentials.json` для admin endpoint возвращает 401, потому что transfer требует browser web-session.
    resolution: >-
      Residual принят как операционное ограничение PubDev, а не дефект package artifacts: оба пакета публично доступны в версии 1.0.0. Перенос в `warpgogol.com` требует одного ручного действия в PubDev Admin UI владельца upload-аккаунта с правами publisher admin; автоматически заявлять completed transfer нельзя.
  - id: OBS-G-2
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: products/stacked_card_carousel/pubspec.yaml
    claim: >-
      Не все fork/workspace manifests являются controlled publishable package names: `publish_tools` принадлежит publisher `muayid.com`, `tiled` — `flame-engine.org`, `stacked_card_carousel` является upstream-пакетом Grigori Hlopkov без подтверждённых upload rights, а `tiled_workspace` — Melos workspace root без library payload.
    resolution: >-
      Scope зафиксирован как 23 controlled publishable packages. Попытка publish для чужих occupied names либо заведомо неавторизована, либо создала бы бессмысленный workspace artifact; internal/demo/example manifests с `publish_to: none` также не входят в release set.
  - id: OBS-C-1
    kind: note
    axis: C
    severity: observation
    status: resolved
    location:
      path: products/magic_draw/images/screenshots/.pubignore
    claim: >-
      Первый вариант root `.pubignore` для `magic_draw` устранил 27 MB README animation, но одновременно заменил root `.gitignore` при archive assembly и увеличил dry-run archive до 61 MB за счёт ignored build output.
    resolution: >-
      До публикации правило было scoped в `images/screenshots/.pubignore`; финальный dry-run показал archive size 1 MB и 0 warnings. Durable rule записано в root `AGENTS.md`, friction закрыт как F-0057.
  - id: OBS-H-1
    kind: note
    axis: H
    severity: observation
    status: resolved
    location:
      path: products/uni_color_model
    claim: >-
      В предыдущем GitHub-only reset `uni_color_model` находился только в `develop`, поэтому default branch мог показывать посетителю старую pre-release линию.
    resolution: >-
      Для release ветка `master` fast-forwarded до того же snapshot, что и `develop` (`2a72e2c91a`), обе ветки запушены и remote-verified. `tiled_dart` остаётся upstream/fork workspace вне controlled publishable set.
diffRange: >-
  pubdev-1x-publication across 23 controlled product repositories; distributed product heads are tabulated below.
candidateSha: ca751b51207fac2110601d871c9dd8e4a15c2e78
filesReviewed:
  - products/*/pubspec.yaml
  - products/*/pubspec.lock
  - products/*/CHANGELOG.md
  - products/fresher/lib/src/command/upgrade_project.dart
  - products/fresher/bin/fresher.dart
  - products/fresher/test/bin/fresher_test.dart
  - products/magic_draw/images/screenshots/.pubignore
  - products/magic_draw/CHANGELOG.md
  - products/dart_tiledmap/LICENSE
  - products/dart_tiledmap/README.md
  - products/dart_flutter_fresher/dart/fresher/+/+README.md/usage_sections.md
  - AGENTS.md
  - docs/frictions/F-0023.yaml
  - docs/frictions/F-0057.yaml
contractSemantics: reviewed
contractImpactSurfaces:
  - hosted dependency constraints and re-exported fleet APIs
  - package archive contents and compressed sizes
  - PubDev version/publisher metadata
  - downstream tracked pubspec.lock resolution
  - README/repository/homepage metadata visible to package visitors
---

# Code review: PubDev 1.x publication fleet 2026-12-16

## Вердикт: Approved (blockLevel: pass)

Публикация controlled fleet признана корректной: **23 из 23 controlled publishable packages** загружены на PubDev как `1.0.0`, публично видимы через PubDev API и имеют `latest = 1.0.0`. Blocking findings нет; все structured observations либо resolved, либо являются явно принятыми scope/operational residuals.

`candidateSha` зафиксирован по business-control-plane HEAD на момент рецензии, потому что отчёт хранится в control plane; сама release-дельта распределена по независимым product repositories и ниже anchored per-product heads.

## Механический уровень

Pass.

Сохранённая evidence matrix:

- Pre-publish product verification: **23/23 PASS** — `pub get`, analyze и product-native tests там, где test suite существует. У `dart_company_lints` test directory отсутствует; выполнены resolution и analyze.
- Final hosted downstream verification после реальной публикации upstream:
  - `wfile`: analyze clean, **+66/all passed**;
  - `animation_tools`: analyze clean, **+14/all passed**;
  - `dart_tiledmap`: analyze clean, **+143/all passed**;
  - `fresher`: analyze clean, **+36/all passed**;
  - `uni_color_model`: analyze clean, **+85/all passed**;
  - `uni_color_palette`: analyze clean, **+23/all passed**;
  - `uni_color_name`: analyze clean, **+3/all passed**;
  - `replace_palette`: analyze clean, **+8/all passed**.
- Final normal `pub publish --dry-run` перед каждым dependent upload: **0 warnings**; temporary `pubspec_overrides.yaml` отсутствовали.
- Upload confirmation: все 23 publish logs содержат server message `Successfully uploaded ... version 1.0.0`.
- PubDev API verification: **23/23** version `1.0.0` visible, **23/23** latest `1.0.0`; publisher — **21× warpgogol.com**, 2 first-time packages пока unverified (OBS-G-1).
- GitHub verification: **23/23** local HEAD == remote branch HEAD, worktrees clean; у `uni_color_model` также `master == develop == origin/master == 2a72e2c91a`.
- GitHub Actions для release-specific commits: **8/8 SUCCESS** — `magic_draw`, `wfile`, `animation_tools`, `fresher`, `uni_color_model`, `uni_color_palette`, `uni_color_name`, `replace_palette`. `dart_tiledmap` и `dart_flutter_fresher` не имеют workflow; у остальных independent packages release-specific commits после уже verified fleet reset не было.
- `friction.validate`: pass, **49 entries, 0 violations**.

## Ось A — структурная корректность

Замечаний нет. Публикация выполнялась топологически: сначала independent packages и base `json_dart`/`pure_dart_ui`, затем `wfile`/`animation_tools`/`dart_tiledmap`, затем `fresher` и color chain. Каждый downstream сначала переводился на реальный hosted 1.0.0 через `dart pub upgrade`, затем analyze/tests, lockfile commit/push, normal dry-run и только потом upload.

## Ось B — соответствие DNA

`paths.invariantsFile` отсутствует — invariant-specific проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Замечаний нет. Generated documentation перед публикацией синхронизирована через Fresher/template inputs, а не hand-edited silencing. Metadata corrections в Uni Color family и `dart_tiledmap` запушены. `magic_draw` packaging fix выполнен через scoped `.pubignore`, а не удалением assets или source.

OBS-C-1 resolved: root `.pubignore` trap был пойман именно package-content dry-run аудитом и исправлен до upload; durable rule записан в `AGENTS.md`, F-0057 создан и validated.

## Ось D — forward-only compliance

Замечаний нет. История не переписывалась. Дефект первого `.pubignore` закрыт новым corrective commit. Internal dependency constraints сужены до `^1.0.0`; transitional wide `>=0.x <2.0.0` fleet-internal ranges в controlled publishable set не остались.

## Ось E — ясность для агентов

Замечаний нет. Release evidence теперь различает controlled publishable packages, upstream/fork exclusions и `publish_to: none` internal artifacts. F-0023 переведён в `addressed` как code-change, F-0057 фиксирует `.pubignore` trap, а root `AGENTS.md` больше не описывает исправленное Fresher behavior как текущее.

## Ось F — прагматизм

Замечаний нет. Не выполнялись unauthorized или бессмысленные uploads для occupied upstream names. `--skip-validation` не использовался; dependent uploads ждали реальной hosted availability вместо обхода validation. Lockfile-only commits минимальны и содержат только fleet 1.0.0 resolution changes.

## Ось G — слепые зоны

OBS-G-1 waived: первичный publisher transfer для двух новых пакетов не автоматизируется Pub client credentials. Это честно не заявляется как completed publisher alignment.

OBS-G-2 waived: controlled scope — 23 пакета. `publish_tools`, `tiled`, `stacked_card_carousel`, `tiled_workspace` и internal/demo/example artifacts не входят по ownership или package-meaningfulness reasons, а не потому что были забыты.

## Ось H — вывод о переломе

Evidence-цепочка полная для publication scope: local pre-publish matrix, hosted downstream verification, zero-warning final dry-runs, successful upload messages, PubDev API availability, GitHub remote hash equality и product CI success. Публикация — irreversible external action, поэтому ключевым результатом является именно публичная API-visible версия `1.0.0`, а не только успешный exit code CLI.

OBS-H-1 resolved: default-branch inconsistency `uni_color_model` устранена fast-forward integration именно потому, что publication сделала эту интеграцию release-required, а не unrelated scope expansion.

## Release table

| Package | Final product HEAD | Archive | PubDev publisher |
| --- | ---: | ---: | --- |
| astronomical_measurements | `a113d6c5c4` | 500 KB | warpgogol.com |
| cross_file_manager | `7b19cbabc0` | 1 MB | warpgogol.com |
| dart_company_lints | `2bc6a5ff9a` | 2 KB | unverified — manual transfer pending |
| datapipe | `035f85dbe8` | 3 MB | warpgogol.com |
| domain_aim | `1ca961853a` | 294 KB | warpgogol.com |
| domain_available | `8d7b472a08` | 192 KB | warpgogol.com |
| domain_price | `3a4e0b988d` | 185 KB | warpgogol.com |
| flutter_image_converter | `427269a2d0` | 4 MB | warpgogol.com |
| id_gen | `49521420d7` | 285 KB | warpgogol.com |
| json_dart | `c56d421378` | 199 KB | warpgogol.com |
| magic_draw | `21c4432317` | 1 MB | warpgogol.com |
| pure_dart_ui | `3e01b0496d` | 224 KB | warpgogol.com |
| thematic_images | `a7d05aad06` | 7 MB | warpgogol.com |
| thematic_names | `6cc57d6f9b` | 339 KB | warpgogol.com |
| title_widget | `1f03159e67` | 1 MB | warpgogol.com |
| wfile | `7ba0d6bd85` | 530 KB | warpgogol.com |
| animation_tools | `9762036817` | 1 MB | warpgogol.com |
| dart_tiledmap | `149678dfcd` | 297 KB | unverified — manual transfer pending |
| fresher | `a9b219ec92` | 922 KB | warpgogol.com |
| uni_color_model | `2a72e2c91a` | 1 MB | warpgogol.com |
| uni_color_palette | `15c12c2d55` | 4 MB | warpgogol.com |
| uni_color_name | `c9412be5e5` | 493 KB | warpgogol.com |
| replace_palette | `9e5e1520e4` | 1020 KB | warpgogol.com |

## Соответствие спецификации

| Требование оператора | Статус | Evidence |
| --- | --- | --- |
| Опубликовать все проекты на PubDev | Done для controlled publishable package set | 23/23 upload success и 23/23 API-visible `1.0.0`; ownership exclusions явно зафиксированы |
| Не отвлекать оператора | Done | Единственный оставшийся шаг — объективно ручной PubDev Admin UI transfer for first-time packages; bearer API проверен и возвращает 401 |
| Перепроверить тестами и запуском/валидацией | Done | 23/23 pre-publish matrix, final hosted downstream tests, zero-warning dry-runs, 8/8 CI success |
| Commit and push release preparation | Done | 23/23 product repos clean и local==remote; `uni_color_model` master fast-forwarded |
| Closeout review/docs | Done by this artifact plus AGENTS/friction/memory updates | F-0023 addressed, F-0057 added, friction registry validates |

## Вопросы автору / следующие осознанные решения

1. В PubDev Admin UI перенести `dart_company_lints` и `dart_tiledmap` в verified publisher `warpgogol.com`; при желании там же пометить `dart_company_lints` discontinued, потому что README уже declares deprecation.
2. Отдельно решить lifecycle upstream forks (`stacked_card_carousel`, `publish_tools`, `tiled_dart`/`tiled`): либо официально получить upload/transfer rights, либо permanently документировать их как non-owned forks. Без такого решения они корректно остаются вне controlled publication set.
