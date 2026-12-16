---
reviewId: REVIEW-CODE-2026-12-16-01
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
      path: products/dart_tiledmap/pubspec.yaml
      line: 24
    claim: >-
      Fleet-internal hosted constraints намеренно охватывает одновременно ранее опубликованную 0.x линию и новую локальную 1.x линию. Для потребителей, которые реэкспортируют dependency API (`dart_helpers` → `json_dart`, `dart_tiledmap` → `pure_dart_ui`, `uni_color_name`/`uni_color_palette` → `uni_color_model`), точная транзитивная публичная поверхность может зависеть от выбора solver, пока 1.x линия не опубликована.
    resolution: >-
      Риск waived именно для этого GitHub-only, явно неопубликованного reset: обычное hosted resolution проверяет старую опубликованную линию, а временные local overrides проверили новую 1.x линию. Перед первым pub.dev release затронутых consumers нужен отдельный release-specific audit constraint/API compatibility и, при необходимости, сужение диапазонов.
  - id: OBS-G-2
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: products/fresher/test/bin/fresher_test.dart
      line: 1
    claim: >-
      Первый прогон fleet-integration sweep с local overrides дал timeout в CLI-тестах `fresher`. Расследование показало не semantic incompatibility, а негерметичный test harness: subprocess запускался из корня `products/fresher`, поэтому относительный output prefix `..` указывал на реальные sibling product checkouts; тест дополнительно выполнял нерелевантный git-log шаг и мог удалять/блокировать настоящий `id_gen/pubspec.lock`.
    resolution: >-
      Исправлено в `ce28828` и `36f486c`: CLI-тесты пропускают unrelated git-log шаг, запускаются из disposable working directory с seeded fixture project и не трогают sibling checkouts. После исправления `dart analyze` и полный `dart test` зелёные как с hosted baseline, так и с temporary overrides на local `json_dart 1.0.0`/`wfile 1.0.0`; `id_gen` остаётся чистым.
  - id: OBS-C-1
    kind: note
    axis: C
    severity: observation
    status: resolved
    location:
      path: products/publish_tools
    claim: >-
      `publish_tools` — outlier по объёму дельты: 75 файлов в одном commit, преимущественно tracked `doc/api` HTML. Такой объём мог скрывать out-of-scope изменения.
    resolution: >-
      Инвентаризация показала version-derived synchronization: `pubspec.yaml`, embedded `lib/meta.dart`, README и regenerated tracked dartdoc HTML; production runtime logic вне version-derived metadata не менялась. Analyze/tests прошли, поэтому объём признан документируемым generated-doc noise, а не скрытым scope violation.
  - id: OBS-H-1
    kind: note
    axis: H
    severity: observation
    status: waived
    location:
      path: products/tiled_dart
    claim: >-
      Две ветки fleet topology не совпадают с обычным default-branch ожиданием: `tiled_dart` работает в upstream branch `parse_multilinetext_fix`, а `uni_color_model` — в `develop`. Следовательно, reset не обязательно виден посетителю default branch этих двух репозиториев.
    resolution: >-
      Waived для текущего scope: merge в default branches публиковал бы отдельные pre-existing линии работ и выходил за пределы version reset. Точные checked-out upstream branches были запушены и remote-verified; вопрос default-branch integration должен решаться отдельным осознанным workflow.
diffRange: >-
  fleet-major-version-reset-2026-12-16 across 32 product repositories; per-product parent..final-head ranges are tabulated below.
candidateSha: ef42bb49a02d31b4de2b58545997840dc27deb0d
filesReviewed:
  - products/*/CHANGELOG.md (34 changelog instances)
  - products/**/pubspec.yaml (root, nested package, example, and fixture manifests)
  - products/**/pubspec.lock (tracked lockfiles changed by the reset)
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/README.md
  - products/publish_tools/doc/api/** (tracked generated documentation)
  - products/cross_file_manager/example/windows/**
  - products/flutter_grpc_demo/client/windows/**
  - products/stacked_card_carousel/example/web/**
  - products/stacked_card_carousel/example/.metadata
  - products/fresher/test/bin/fresher_test.dart
  - products/fresher/test/util/cli.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - package versions and pubspec dependency constraints across the Dart/Flutter fleet
  - fleet-internal hosted dependency resolution before publication of the new 1.x line
  - human/agent-readable release notes in 34 changelog files
  - Windows/web example build scaffolds and version-derived executable metadata
  - Fresher CLI integration-test hermeticity and protection of sibling product checkouts
---

# Code review: fleet major-version reset 2026-12-16

## Вердикт: Approved (blockLevel: pass)

Fleet-wide major-version reset признан корректным для заявленного scope: GitHub-only stabilization line без публикации на PubDev. Новых blocking findings нет. Единственный реальный verification gap — hosted-internal consumers первоначально не были проверены против локальной 1.x линии — закрыт temporary-override sweep; обнаруженная при этом негерметичность `fresher` CLI-тестов исправлена и запушена отдельными follow-up commits.

`candidateSha` зафиксирован по business-control-plane HEAD на момент рецензии, потому что отчёт сохраняется в control-plane репозитории; сама дельта распределена по 32 независимым product repositories.

## Механический уровень

Pass.

Сохранённая и повторно проверенная evidence matrix:

- Версии: **43 version rows, 0 formula errors**; формула `(major+1).0.0`, build metadata удалён.
- Changelogs: **34 файла, 0 structural/category errors**; разделы сгруппированы по type и читаемы для людей/агентов.
- Fleet-internal dependency graph: **32 edges** — **15 hosted** constraints расширены, **17 path** dependencies намеренно оставлены path-based, **0 constraint errors**.
- Dependency resolution: **43/43 `pub get` rc=0**.
- Static analysis: **43/43 analyze rc=0**.
- Tests: **34/34 test rows rc=0** в исходной fleet matrix.
- Launch/smoke verification: **23/23** успешно, включая examples, CLI smokes, network-backed examples и оба режима gRPC server startup.
- Flutter Windows debug builds: **7/7** применимых targets успешно; после добавления web scaffold также успешен `flutter build web --debug` для `stacked_card_carousel/example`.
- `flutter doctor` зелёный в доступной Windows-среде; отсутствие Android cmdline-tools является environment limitation, а не product failure.
- `forge doctor`: `allPass: true`.
- Lockfile version entries для fleet-internal path packages: **18 checked, 0 mismatches**.
- `git diff --check`: чисто.
- Remote verification после push: **32/32** local hash == remote hash, ahead/behind zero, worktrees чистые; subsequent `stacked_card_carousel` и `fresher` follow-ups также remote-verified.

Дополнительная hosted-integration проверка, необходимая именно потому что публикация запрещена:

- Для 12 consumers с hosted internal dependency closure записывались временные `pubspec_overrides.yaml` на локальные sibling paths, затем выполнялись `pub get`, analyze и tests; overrides удалялись, lockfiles восстанавливались.
- Первый sweep: **11/12 pass**, единственный failure — timeout в `fresher` CLI tests без dirty residue.
- После исправления негерметичности `fresher` tests: полный `dart test` с local `json_dart 1.0.0` и `wfile 1.0.0` — **+35/all passed**; hosted baseline после cleanup — также **+35/all passed**.
- Финальный scan: stray `pubspec_overrides.yaml` — **0**, foreign unpushed commits — **0**, product worktrees чистые.

Inventory финальной multi-repo дельты по категориям: 71 generated API-doc file, 34 changelogs, 30 root pubspecs, 12 nested pubspecs, 12 tracked lockfiles, 9 web-scaffold files, 3 test files, 2 Windows scaffold migration files, один version-derived `lib/meta.dart`, один README и два CMake/runner scaffold files. Production runtime logic вне version-derived metadata не менялась; единственные test changes относятся к герметизации `fresher` CLI verification.

## Ось A — структурная корректность

Замечаний нет. Версионируемые артефакты следуют единой формуле; уже 1.x example/share artifacts перешли на 2.0.0, обычные 0.x package lines — на 1.0.0. `dart_flutter_fresher` корректно не получил synthetic package version, потому что является unversioned template/overlay tree; вместо этого получил maintenance changelog. `flutter_grpc_demo` без root pubspec версионирован через client/server/share artifacts.

Path dependencies остались path-based и поэтому уже тестируют локальную fleet line. Hosted constraints расширены осознанно, чтобы не сломать resolution до публикации. Web scaffold добавлен стандартным Flutter platform scaffold, без unrelated dependency drift в lockfile.

## Ось B — соответствие DNA

`paths.invariantsFile` отсутствует — invariant-specific проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Замечаний нет. Изменения не обходят Fresher/template ownership: product changelogs не являются generated overlay instances; `publish_tools` README/meta/doc API синхронизированы как version-derived artifacts этого пакета. `dart_flutter_fresher` получил только собственный maintenance changelog, без попытки версионировать template tree как package.

OBS-C-1 resolved: 75-file commit в `publish_tools` проверен отдельно; объём объясняется tracked generated dartdoc HTML и не содержит скрытой runtime-дельты.

## Ось D — forward-only compliance

Замечаний нет. Нет dual-path compatibility shims или возврата старых API. Расширенные dependency ranges являются transitional solver compatibility для unpublished reset, а не emulation layer. История не переписывалась; follow-up gaps закрыты новыми коммитами.

## Ось E — ясность для агентов

Замечаний нет. Новые changelog entries явно различают version reset, ранее unreleased product fixes, security fixes, docs/CI maintenance и scaffold migrations. Это сохраняет посетителю и агенту возможность отличить mechanically applied version transition от содержательных pre-existing changes.

Отдельно полезный durable lesson вынесен в root `AGENTS.md`: unpublished fleet reset нельзя считать integration-verified только по hosted resolution; нужна temporary local override closure с последующим cleanup.

## Ось F — прагматизм

Замечаний нет. Дельта минимальна для поставленной оператором задачи. Не выполнялись ни PubDev publication, ни cascade republication, ни merge нестандартных веток, ни unrelated dependency upgrades. Попытка `flutter create` поднять `material_ui` до свежей версии была осознанно отклонена как incidental drift.

## Ось G — слепые зоны

OBS-G-2 resolved: первоначальный verification sweep не доказывал поведение hosted-internal consumers против локальной 1.x линии. Теперь это закрыто temporary overrides, а `fresher` test failure расследован до корня и исправлен.

OBS-G-1 waived: re-exporting consumers и broad 0.x/1.x ranges остаются сознательным transitional риском до pub.dev release. Он не блокирует текущий GitHub-only reset, потому что публикация явно вне scope, но обязателен к пересмотру перед release.

Pre-existing F-0023 остаётся открытым upstream/product friction: production `fresher --no-changes` всё ещё может удалять lockfile как часть dependency analysis. В этой сессии исправлена именно test harness негерметичность, а не core dry-run semantics; это честно не заявляется как закрытие F-0023.

## Ось H — вывод о переломе

Evidence-цепочка полная для текущего scope: implementation commits, push verification, fleet mechanical matrix, web-scaffold closure, hosted-local override integration, review resolution и follow-up commits. Публикация на PubDev не выполнялась и не заявляется.

OBS-H-1 waived: branch topology в `tiled_dart` и `uni_color_model` требует отдельного default-branch integration decision. Это не скрытый дефект текущей дельты; merge нарушил бы границу scope и мог опубликовать чужую/несвязанную работу.

## Range table

| Product | reset parent | final HEAD | session commits |
| --- | --- | --- | ---: |
| ai_gen | `1e2c2b2e36` | `3bec17b889` | 1 |
| animation_tools | `4945001df0` | `5d02a7d95a` | 1 |
| astronomical_measurements | `e0a2bdebd3` | `a113d6c5c4` | 1 |
| base_server | `9cba889189` | `1e29a8a71f` | 1 |
| cross_file_manager | `e791ed87fc` | `7b19cbabc0` | 1 |
| dart_company_lints | `ecee3279c1` | `2bc6a5ff9a` | 1 |
| dart_flutter_fresher | `d48900bd6f` | `4938557164` | 1 |
| dart_helpers | `cb164c3ecb` | `7b689ad72e` | 1 |
| dart_tiledmap | `313e0ab228` | `a59a80ab96` | 1 |
| datapipe | `b74b5e765c` | `035f85dbe8` | 1 |
| domain_aim | `dbaa8307e8` | `1ca961853a` | 1 |
| domain_available | `8bd69479c1` | `8d7b472a08` | 1 |
| domain_price | `19fca228f1` | `3a4e0b988d` | 1 |
| flutter_grpc_demo | `cf0e93e1be` | `763801ea0f` | 1 |
| flutter_helpers | `a03390dba6` | `0711ecff6f` | 1 |
| flutter_image_converter | `1cff705876` | `427269a2d0` | 1 |
| fresher | `63f8e85292` | `36f486c6a5` | 3 |
| id_gen | `d14bd575de` | `49521420d7` | 1 |
| json_dart | `82e073098b` | `c56d421378` | 1 |
| magic_draw | `d2e3179ddb` | `8ac059303a` | 1 |
| publish_tools | `4a1a4d78d2` | `833d559cef` | 1 |
| pure_dart_ui | `48c3a3317b` | `3e01b0496d` | 1 |
| replace_palette | `a3d0af2287` | `7bb3a5c062` | 1 |
| stacked_card_carousel | `686d0ecc82` | `3a117ce9e7` | 2 |
| thematic_images | `c6aefd9fb0` | `a7d05aad06` | 1 |
| thematic_names | `6847fb48ce` | `6cc57d6f9b` | 1 |
| tiled_dart | `f3a934f02b` | `720a822264` | 1 |
| title_widget | `ff6ca5706f` | `1f03159e67` | 1 |
| uni_color_model | `87be1d3ad8` | `300159a2a0` | 1 |
| uni_color_name | `2a41565685` | `3bcf813f7a` | 1 |
| uni_color_palette | `0dfed85807` | `508ab880a2` | 1 |
| wfile | `1a12d7013c` | `d8a5953bff` | 1 |

## Соответствие спецификации

| Требование оператора | Статус | Evidence |
| --- | --- | --- |
| Забампить мажорные версии всех продуктов | Done | 43 version rows, 0 formula errors; 32/32 product repos updated |
| Сгруппировать changelogs, сделать читаемыми и полезными | Done | 34 changelog files, grouped type sections, 0 structural errors |
| Работать автономно над всеми продуктами | Done | Все 32 active product repositories обработаны; follow-up gaps закрыты без операторских prompts |
| Перепроверить тестами, doctors, launches/builds | Done | 43/43 pub get/analyze, 34/34 tests, 23/23 launches, 7/7 Windows builds + web build, doctors green |
| Commit and push on GitHub | Done | 32/32 initial remote verification; `stacked_card_carousel` и `fresher` follow-ups также pushed/verified |
| Не публиковать на PubDev | Done | Ни один publish command не выполнялся; отчёт явно ограничивает claim уровнем GitHub |
| Закрыть оставшиеся gaps | Done в текущем scope | Web scaffold добавлен; hosted-local integration gap закрыт; `fresher` CLI test hermeticity исправлена |

## Вопросы автору / следующие осознанные решения

1. Перед первым PubDev release этой линии выполнить release-specific audit fleet-internal constraints, особенно для consumers, которые реэкспортируют dependency API; возможно, часть transitional `>=0.x <2.0.0` диапазонов следует сузить до 1.x после публикации dependencies.
2. Отдельно решить default-branch integration для `tiled_dart` и `uni_color_model`; текущий reset запушен в их checked-out upstream branches и не должен быть silently merged.
3. Рассмотреть отдельный workstream по core semantics `fresher --no-changes` (F-0023): test harness теперь изолирован, но production dry-run всё ещё документированно может удалять lockfile.
