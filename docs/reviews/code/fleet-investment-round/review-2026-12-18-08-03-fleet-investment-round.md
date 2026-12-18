---
reviewId: REVIEW-CODE-2026-12-18-01
date: 2026-12-18
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/domain_available/lib/src/utils.dart
      line: 90
    claim: >-
      Документированный bare-second-level workflow `DomainAvailable('myproject').registeredStatus()` до исправления завершался `ArgumentError: Unable to split domain`, потому что `splitNameTldDomain` отбрасывал валидное имя без точки; VM-запуск curated Wasm probe воспроизвёл это на `example`.
    fix: >-
      Принимать валидный single-label input как bare second-level name с пустым TLD, проверять его по запрошенному набору TLD, сохранить full-domain behavior и покрыть оба контракта регрессионными тестами.
    resolution: >-
      Исправлено в `products/domain_available` commit `4c966fd`: bare names нормализуются и проверяются через RDAP по выбранным TLD, полные домены по-прежнему фиксируют собственный TLD; версия выпущена как forward development 1.1.1, suite lockfile обновлён в root commit `3d027e2`, а deep baseline/lower-deps/coverage/wasm lanes зелёные.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/thematic_images/test/local_image_assets_test.dart
      line: 70
    claim: >-
      Первоначальный regression test dataset-adapter seam сравнивал результат с тем же первым bundled asset и тем же key, поэтому implementation мог полностью игнорировать caller-supplied `assets` и всё равно проходить.
    fix: >-
      Изменить fixture так, чтобы replacement dataset отличался от default selection, и сравнивать адаптированный output с независимо полученным изображением именно этого replacement asset.
    resolution: >-
      Исправлено в `products/thematic_images` commit `99723c3`: adapter test использует второй bundled asset как replacement и сравнивает точные PNG bytes с default generator при key 1; полный product test suite и deep lanes зелёные.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: resolved
    location:
      path: suites/bin/color_image_workflow.dart
      line: 5
    claim: >-
      Первоначальная suite evidence использовала `uni_color_model`, `uni_color_palette` и `pure_dart_ui` через re-export соседних пакетов, а game workflow assertion допускал лишние Spine artifacts через `containsAll`; такой прогон мог считаться composition evidence, не доказывая ни прямое разрешение заявленных member packages, ни точный artifact inventory.
    fix: >-
      Импортировать заявленные member packages напрямую под explicit aliases и утверждать точный отсортированный список расширений скопированных Spine artifacts.
    resolution: >-
      Исправлено в root commits `f147764` и `b8c78bc`: color/game workflows импортируют member packages напрямую, а test ожидает ровно `['atlas', 'json', 'webp']`; `dart analyze` и все четыре executable suite tests зелёные.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: docs/outbox/README.md
      line: 39
    claim: >-
      Версионированные capability requests OB-0016 и OB-0017 существовали как YAML files, но отсутствовали в cold-handoff evidence index `docs/outbox/README.md`; внешний агент, читающий индекс, мог не увидеть два актуальных upstream requirement.
    fix: >-
      Добавить OB-0016 и OB-0017 в evidence index и механически проверять, что каждый versioned `OB-NNNN.yaml` имеет строку в индексе.
    resolution: >-
      Исправлено в root commit `82cc321`: обе строки добавлены, а `test/outbox-index.test.mjs` проверяет schema/id/state и присутствие каждой записи в README; полный root suite зелёный.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: scripts/fleet-verify.mjs
      line: 679
    claim: >-
      Hermetic baseline/lower-deps/coverage lanes первоначально наследовали live Openverse tests `thematic_images`, поэтому результат disposable-copy verification зависел от внешнего сервиса и одновременно искажал coverage evidence.
    fix: >-
      Распознавать product-declared `network` tag в `dart_test.yaml` и передавать `--exclude-tags network` во все hermetic lanes, оставляя live-service tests явным opt-in evidence.
    resolution: >-
      Исправлено в root commit `4dc77d5`; regression tests покрывают наличие и отсутствие tag, README и AGENTS.md фиксируют границу, а финальный hermetic deep lane `thematic_images` зелёный с coverage 84.04%.
  - id: OBS-G-2
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: scripts/fleet-verify.mjs
      line: 1284
    claim: >-
      Wasm lane первоначально компилировал probes без выполнения их assertions, а два probe были семантически слабыми или неправильными: `domain_price` использовал почти вакуумное неравенство, а `uni_color_model` ожидал сохранение alpha вопреки documented alpha-discard contract.
    fix: >-
      Выполнять каждый curated probe детерминированно на VM до `dart compile wasm`, усилить assertions до точного domain price и documented alpha discard, и сохранить substantial-artifact tripwire.
    resolution: >-
      Исправлено в root commit `6083dfc`; VM-first execution сразу exposed OBS-A-1, после product fix все 13 curated probes проходят resolve → run-probe-vm → compile-wasm с substantial artifacts в финальном дереве.
  - id: OBS-G-3
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: test/products-releases.test.mjs
      line: 136
    claim: >-
      Полный root suite под параллельной Windows-нагрузкой дал два timeout failure потому что Vitest default timeout 5 секунд истекал раньше, чем subprocess CLI tests с собственными 30-секундными budgets могли вернуть и проверить результат.
    fix: >-
      Задать explicit Vitest timeouts, превышающие child-process budgets, и bounded timeouts для CLI spawn regressions, чтобы полный parallel suite не зависел от случайной загрузки host.
    resolution: >-
      Исправлено в root commit `04fe818`; повторный полный `pnpm test` в финальном дереве прошёл 11/11 files и 64/64 tests.
  - id: OBS-D-1
    kind: note
    axis: D
    severity: observation
    status: waived
    location:
      path: products/thematic_images/lib/src/images/local_images_data.dart
    claim: >-
      `thematic_images` 1.2.0 intentionally не сохраняет pixel-output compatibility с прежним unprovenanced corpus: bundled images заменены deterministic procedural CC0 assets.
    resolution: >-
      Waived как осознанная контрактная граница ADR-0010: semantic contract — thematic visual variety и offline generation, а не pixel-stable reproduction; README явно документирует intentional pixel-output break, а provenance/integrity tests зелёные.
  - id: OBS-F-1
    kind: note
    axis: F
    severity: observation
    status: waived
    location:
      path: suites/pubspec.yaml
    claim: >-
      Четыре executable workflows являются initial composition seams, а не exhaustive matrix всех candidate products из exploration; Flutter-bound candidates осознанно находятся вне pure-Dart runtime этого harness.
    resolution: >-
      Waived по ADR-0011, который прямо фиксирует неполноту initial workflows как technical debt; расширение во Flutter-bound composition или demand-driven adapters является отдельным runtime/product decision, а не скрытым дефектом текущей дельты.
  - id: OBS-H-1
    kind: note
    axis: H
    severity: observation
    status: waived
    location:
      path: docs/adrs/archive/implemented/adr-0009-define-fleet-verification-and-release-operations.md
      line: 97
    claim: >-
      Archived ADR-0009 evidence перечисляет шесть forward versions, но review-driven repair добавляет седьмую: `domain_available@1.1.1`.
    resolution: >-
      Waived как timestamped immutable implementation evidence: archived ADR не переписывался; финальный offline release-provenance check явно выводит все семь current forward versions и проходит.
  - id: OBS-H-2
    kind: note
    axis: H
    severity: observation
    status: waived
    location:
      path: docs/portfolio/upstream-residuals.md
    claim: >-
      PubDev publication, package renames, unlisting, upstream PR mutation и hard-fork publication остаются невыполненными external residuals.
    resolution: >-
      Waived потому что autonomous mandate авторизовал локальную реализацию и финальный GitHub push, но не эти externally owned/irreversible actions; residuals явно зарегистрированы для отдельных решений.
diffRange: >-
  a419642..46c15a3 in the business control plane, plus the per-product fixed-point ranges tabulated below across 14 independent product repositories.
candidateSha: 46c15a3e8892a2622aee3aff557b0a4344a40ede
filesReviewed:
  - docs/explorations/fleet-product-investment-options.md
  - docs/adrs/archive/implemented/adr-0004-mirror-flutter-dart-ui-bug-for-bug-in-pure-dart-ui.md
  - docs/adrs/archive/implemented/adr-0008-define-fleet-portfolio-boundaries.md
  - docs/adrs/archive/implemented/adr-0009-define-fleet-verification-and-release-operations.md
  - docs/adrs/archive/implemented/adr-0010-adopt-provenance-audited-generated-assets-in-thematic-images.md
  - docs/adrs/archive/implemented/adr-0011-keep-fleet-suites-as-non-published-executable-composition-evidence.md
  - docs/portfolio/upstream-residuals.md
  - docs/outbox/OB-0016.yaml
  - docs/outbox/OB-0017.yaml
  - docs/outbox/README.md
  - AGENTS.md
  - README.md
  - scripts/fleet-verify.mjs
  - scripts/propose-dependency-sweep.mjs
  - scripts/sync-products-releases.mjs
  - scripts/sync-release-tags.mjs
  - system/dependency-sweep.generated.yaml
  - system/products-releases.generated.yaml
  - system/wasm-probes/*.dart
  - suites/**
  - test/dependency-sweep.test.mjs
  - test/fleet-suites.test.mjs
  - test/fleet-verify.test.mjs
  - test/outbox-index.test.mjs
  - test/portfolio-boundaries.test.mjs
  - test/products-releases.test.mjs
  - test/release-tags.test.mjs
  - products/pure_dart_ui/lib/src/locale.dart
  - products/pure_dart_ui/test/**
  - products/flutter_image_converter/lib/src/raw_rgba_image.dart
  - products/flutter_image_converter/lib/src/icon_data.dart
  - products/flutter_image_converter/doc/conversions.md
  - products/flutter_image_converter/test/**
  - products/uni_color_model/lib/src/converters/color_space.dart
  - products/uni_color_model/test/**
  - products/dart_tiledmap/lib/**
  - products/dart_tiledmap/test/**
  - products/id_gen/lib/src/human_id_gen.dart
  - products/id_gen/test/**
  - products/thematic_images/lib/**
  - products/thematic_images/assets/local-images/**
  - products/thematic_images/tool/generate_local_assets.py
  - products/thematic_images/test/**
  - products/domain_available/lib/src/utils.dart
  - products/domain_available/test/**
  - products/dart_flutter_fresher/dart/**
  - products/dart_flutter_fresher/flutter/**
  - products/ai_gen/README.md
  - products/base_server/LICENSE
  - products/flutter_grpc_demo/LICENSE
  - products/publish_tools/README.md
  - products/stacked_card_carousel/README.md
  - products/tiled_dart/README.md
  - products/tiled_dart/LICENSE
contractSemantics: reviewed
contractImpactSurfaces:
  - public package APIs, entrypoints, pubspec versions, changelogs, and generated package documentation
  - pure_dart_ui Locale parity behavior and Flutter-derived license/attribution surface
  - flutter_image_converter raw-pixel and IconData byte/resource contracts plus the authoritative conversion reference and package skill
  - uni_color_model color-space conversion semantics, metadata preservation, alpha discard, precision, clipping, and palette input contracts
  - dart_tiledmap platform-neutral core versus dart_tiledmap_io file adapter boundary and compressed tile-data behavior
  - thematic_images runtime embedded dataset, binary assets, manifest, generator, provenance, license, and dataset-adapter seam
  - suites executable JSON reports and their asserted cross-product composition evidence
  - fleet verification lanes, network-tag hermeticity, coverage floors, Wasm probes, lower-deps diagnostics, and disposable-copy dependency overrides
  - release provenance ledger, forward-development validation, annotated release tags, dependency sweep report, and outbox capability contracts
  - portfolio catalog/residual register plus fork/internal product README and license surfaces
---

# Код-ревью: fleet investment round 2026-12-18

## Вердикт: Approved (blockLevel: pass)

Multi-repository investment round признан корректным для заявленного scope: все пять direction-level вариантов реализованы локально, review findings закрыты forward-only исправлениями, а оставшиеся внешние действия явно зарегистрированы как residuals, а не скрыты. Open findings нет. `candidateSha` зафиксирован по business-control-plane HEAD, потому что отчёт сохраняется здесь; implementation anchors независимых product repositories перечислены в range table ниже.

## Механический уровень

Pass.

Финальная evidence matrix:

- Root `pnpm test`: **11/11 test files, 64/64 tests passed**.
- `pnpm exec prettier --check .`: pass.
- `pnpm exec forge adr.validate --json`: **11/11 ADR pass**.
- `pnpm exec forge spec.validate --json`: **2/2 specs pass**.
- `node scripts/fleet-verify.mjs static`: pass, **23 controlled packages, 0 findings**.
- `node scripts/sync-products-releases.mjs --check`: pass, **23 published releases proven** plus seven explicit forward development versions: `dart_tiledmap@1.2.0`, `domain_available@1.1.1`, `flutter_image_converter@1.1.0`, `id_gen@1.1.3`, `pure_dart_ui@1.1.0`, `thematic_images@1.2.0`, `uni_color_model@1.3.0`.
- `node scripts/propose-dependency-sweep.mjs --check`: pass, **23 controlled products**, zero product sweep errors.
- `node scripts/sync-release-tags.mjs`: pass, **23/23** proven releases имеют annotated local tags на exact proven commits.
- `suites`: `dart analyze --fatal-infos --fatal-warnings` без замечаний; `dart test` — **4/4 passed**.
- Fresher faithful projection: filtered `--no-changes` для `pure_dart_ui`, `flutter_image_converter`, `uni_color_model`, `dart_tiledmap`, `id_gen`, `thematic_images` завершился exit 0 без modified/added файлов; отдельный `--no-changes` для `domain_available` также exit 0. Post-run fleet audit не обнаружил dirty product worktrees.

Deep core lanes в disposable copies:

| Product | baseline | lower-deps | coverage |
| --- | --- | --- | --- |
| `pure_dart_ui` | pass | pass | 72.32% (324/448) |
| `flutter_image_converter` | pass | pass | 70.10% (136/194) |
| `uni_color_model` | pass | pass | 71.46% (576/806), повторно после achromatic regression test |
| `dart_tiledmap` | pass | pass | 88.18% (1052/1193) |
| `id_gen` | pass | pass | 73.97% (162/219) |
| `thematic_images` | pass | pass | 84.04% (79/94) |
| `domain_available` | pass | pass | 87.61% (99/113) |

Wasm policy в финальном дереве: все 13 curated probes проходят `resolve → run-probe-vm → compile-wasm`; artifact sizes: `pure_dart_ui` 24 733 B, `uni_color_model` 23 267 B, `dart_tiledmap` 208 790 B, `id_gen` 38 385 B, `thematic_images` 735 055 B, `domain_available` 150 527 B, `astronomical_measurements` 32 869 B, `domain_aim` 41 280 B, `domain_price` 24 404 B, `json_dart` 35 078 B, `thematic_names` 63 397 B, `uni_color_name` 83 539 B, `uni_color_palette` 24 701 B.

## Ось A — структурная корректность

Открытых замечаний нет.

Проверенные structural anchors:

- `Locale` в `pure_dart_ui` является explicit pure-Dart adaptation с Flutter copyright/license attribution, deprecated language/region mappings, empty-country equality, hash consistency и BCP47 output; scratch parity probe против реального `dart:ui` прошёл после удаления invalid empty-subtag case, который сам Flutter отклоняет assertion.
- `RawRgbaImage` копирует input, validates exact `width * height * 4`, exposes copy-on-read bytes и не маскирует raw pixels под encoded bytes. `IconData` rasterization явно параметризует font/rendering inputs и освобождает picture/painter resources.
- Color-space conversion hub в `uni_color_model` нормализует hue, clamps normalized input, документирует alpha discard/8-bit CMYK precision/XYZ gamut clipping и сохраняет palette metadata через conversions.
- `dart_tiledmap` сохраняет core pure Dart; file I/O вынесен в opt-in `dart_tiledmap_io.dart`, original TSX `source` key не переписывается base path. Zstd support покрыт parse/serialize round trip.
- `thematic_images` dataset generator deterministic, binary assets/manifest/embedded payloads hash-синхронизированы, adapter seam принимает caller-owned dataset и rejects empty dataset.
- OBS-A-1 и OBS-A-2 resolved как реальные contract/test defects, найденные именно финальной evidence pass.

## Ось B — соответствие DNA

`paths.invariantsFile` равен `null` в `forge.yaml`; invariant-specific проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Открытых замечаний нет.

`suites/` не является consumer package и не вводит dependencies между published products; controlled product pubspec scan не находит `dart_flutter_fleet_suites`. Generated product documentation изменена через `dart_flutter_fresher` overlays и подтверждена filtered `--no-changes` projection, а не hand-edited без template source. Verification automation остаётся local-only и не добавляет hosted GitHub CI lanes.

OBS-C-1 resolved: composition evidence теперь действительно импортирует заявленные member packages напрямую, а не полагается на re-export side effects. OBS-E-1 resolved: upstream capability requests доступны в cold-handoff index и backed by regression test.

## Ось D — forward-only compliance

Открытых замечаний нет.

Нет dual-path emulation layers или silent compatibility shims. `HumanIdGen.next` честно бросает `UnsupportedError`; `TsxProvider.parse` является fail-loud source-compatible signal, а не работающей legacy path. Новые версии являются forward development без попытки подменить уже опубликованные immutable releases. История не переписывалась; все review findings закрыты новыми commits.

OBS-D-1 waived: pixel-output break в `thematic_images` intentional и публично задокументирован, потому что прежний corpus не имел восстановимого per-image provenance.

## Ось E — ясность для агентов

Открытых замечаний нет.

README capability maps, byte contracts, SVG boundary, color precision/alpha rules, Tiled I/O boundary, local image provenance и HumanIdGen source contract написаны в терминах фактического API. Root `AGENTS.md` теперь фиксирует network-tag hermeticity и VM-first Wasm probe rule. OB-0016/OB-0017 are indexed for a cold upstream agent. Structured review observations are machine-canonical rather than prose-only.

## Ось F — прагматизм

Открытых замечаний нет.

Дельта использует существующие product seams rather than inventing adapter packages. Suites остаются executable evidence, dependency sweep is report-only, release tags do not replace the stronger provenance ledger, and no hosted CI or publication automation was added. Не выполнялись package renames, upstream PR mutation, PubDev publication или unrelated dependency upgrades.

OBS-F-1 waived: initial suite coverage не exhaustive. Это осознанная ADR-0011 boundary; эскалация во Flutter-bound composition или reusable adapters требует отдельного demand/product decision.

## Ось G — слепые зоны

Открытых замечаний нет.

- Network hermeticity: OBS-G-1 resolved; live Openverse smoke tests больше не являются неявным входом local fleet health lanes.
- Wasm realism: OBS-G-2 resolved; probe assertions выполняются до compilation, а substantial artifact size остаётся tripwire против tree-shaken vacuity.
- Test determinism: OBS-G-3 resolved; subprocess verifier regressions имеют explicit timeout budgets.
- Performance/cost: deep lanes are opt-in local work in disposable copies, while static/root lanes remain fast enough for routine verification.
- Security/privacy/legal: no secrets were introduced; thematic assets carry license/provenance/hash evidence, NetworkImages uses bounded timeouts and caller-owned Dio as the test/proxy seam.
- Edge cases: empty dataset rejection, exact raw byte length, achromatic HSL channels, non-positive icon size, empty TLD set, invalid human-id source, malformed tileset root, dead Openverse candidates and center crop/resize paths имеют executable evidence.

## Ось H — вывод о переломе

Evidence-цепочка recoverable without session memory: exploration collapse, ADRs, product commits, Fresher inputs, suite reports/tests, verification harness, outbox entries, final deep evidence и этот persisted review находятся в versioned tree или product repositories. Push намеренно является следующим операционным шагом после persisted review; он не заявляется заранее как completed evidence.

OBS-H-1 waived: archived ADR-0009 остаётся timestamped evidence шести forward versions на момент stamping, а final live validation честно показывает семь после review-driven `domain_available` repair. OBS-H-2 waived: externally owned/irreversible residuals не выполнялись и не маскируются под completed work.

## Range table

| Repository | fixed parent | reviewed final HEAD | session commits |
| --- | --- | --- | ---: |
| business control plane | `a419642` | `46c15a3` | 30 |
| `products/pure_dart_ui` | `126749b` | `97ed49c` | 3 |
| `products/flutter_image_converter` | `69a10f2` | `410503e` | 3 |
| `products/uni_color_model` | `57a8cdc` | `b3c4d4e` | 3 |
| `products/dart_tiledmap` | `254c11e` | `e6a29bc` | 2 |
| `products/id_gen` | `49cce04` | `d02e863` | 2 |
| `products/thematic_images` | `c1b09e4` | `99723c3` | 2 |
| `products/domain_available` | `784e10a` | `4c966fd` | 1 |
| `products/dart_flutter_fresher` | `18aaf5c` | `e555861` | 7 |
| `products/ai_gen` | `0291a87` | `6697076` | 1 |
| `products/base_server` | `77bf65c` | `8737a20` | 1 |
| `products/flutter_grpc_demo` | `54aa2fe` | `0ce7be9` | 1 |
| `products/publish_tools` | `945dc6b` | `9091896` | 1 |
| `products/stacked_card_carousel` | `f082085` | `101f363` | 1 |
| `products/tiled_dart` | `66e886f` | `7363d07` | 2 |

## Соответствие спецификации

| Requirement from the collapsed exploration | Status | Evidence |
| --- | --- | --- |
| Углубить flagship packages: `Locale`, raw pixels/IconData/SVG boundary, color models, zstd/TSX, honest `HumanIdGen` | Done | Product versions и tests выше; ADR-0004 implemented; SVG consciously documented as outside bitmap boundary rather than добавлен как unsafe dependency |
| Составить cross-product executable suites | Done | Четыре non-published workflows emit/assert JSON reports; direct member imports and exact artifact evidence verified; ADR-0011 implemented |
| Модернизировать `thematic_images` data/provenance | Done | 43 MB / 3.86m-line generated blob заменён compact deterministic CC0 dataset, manifest, hashes, binary assets, generator и adapter seam; ADR-0010 implemented |
| Разрешить implementable portfolio boundaries | Done locally | ADR-0008 implemented; catalog/README/license surfaces corrected; upstream/external residuals explicitly registered instead of unauthorized action |
| Автоматизировать verification и release operations | Done | Coverage/Wasm/lower-deps harness расширен measured evidence, release forward-development validation, dependency sweep, annotated release-tag validation и outbox requests implemented; ADR-0009 implemented |
| Сохранить local-first boundary без нового hosted CI | Done | `fleet-verify static`/deep lanes local; no GitHub Actions jobs added; README/ADR повторяют boundary |
| Работать автономно без operator prompts | Done | Все findings resolved in-session; незакрытые вопросы ниже являются post-scope conscious decisions, не hidden blockers |

## Вопросы автору / следующие осознанные решения

1. Перед любым PubDev publication отдельно решить порядок и состав release wave для семи forward versions, особенно downstream Uni Color patch releases и registry-analysis convergence после `uni_color_model`.
2. Решить, нужен ли отдельный Flutter-bound composition harness для `flutter_image_converter`, `cross_file_manager`, `magic_draw`, `title_widget` и `flutter_grpc_demo`, или suites должны остаться pure-Dart initial seams до появления consumer demand.
3. Перед любым upstream-facing шагом выбрать explicit path по residuals: current-upstream validation для `tiled_dart`, upstream PR renewal versus owned fork для `stacked_card_carousel`, narrow upstream patch для `publish_tools`, и end-of-life decision для `dart_company_lints`.
