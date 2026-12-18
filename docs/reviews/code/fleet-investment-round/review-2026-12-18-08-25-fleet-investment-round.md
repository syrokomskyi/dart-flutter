---
reviewId: REVIEW-CODE-2026-12-18-02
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
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: test/release-tags.test.mjs
      line: 112
    claim: >-
      The annotated-tag fixture depended on ambient git committer identity: it passed on the operator workstation but failed in the control-plane-only Ubuntu CI runner with `Committer identity unknown`, so local green evidence did not transfer to the hosted root gate.
    fix: >-
      Create annotated fixture tags with an explicit command-scoped fixture `user.name` and `user.email`, without changing global or repository git configuration.
    resolution: >-
      Resolved in root commit `95a2253`: the fixture passes explicit `-c user.name=Fixture -c user.email=fixture@example.com`; targeted release-tag tests pass 4/4, the full local root suite passes 64/64, and GitHub root CI plus forge-policy are green at exact commit `95a22534c2c569413a5ce4ffb24d4b1b86c9d0bf`.
diffRange: 0733fd0..95a2253
candidateSha: 95a22534c2c569413a5ce4ffb24d4b1b86c9d0bf
filesReviewed:
  - test/release-tags.test.mjs
  - scripts/sync-release-tags.mjs
  - .github/workflows/ci.yml
  - system/products.yaml
  - system/products-releases.generated.yaml
  - docs/reviews/code/fleet-investment-round/review-2026-12-18-08-03-fleet-investment-round.md
contractSemantics: reviewed
contractImpactSurfaces:
  - control-plane release-tag fixture behavior and machine evidence hermeticity
  - GitHub Actions evidence for control-plane-only clones
  - remote branch and annotated-tag publication evidence for the reviewed fleet round
---

# Код-ревью: follow-up fleet investment push closure

## Вердикт: Approved (blockLevel: pass)

Follow-up scope намеренно узкий: один test-only control-plane fix после первого approved review `REVIEW-CODE-2026-12-18-01`, плюс проверка того, что remote/CI closure действительно наступил. Открытых findings нет. Первый review report не редактировался; этот create-only follow-up фиксирует post-review defect и его закрытие.

## Механический уровень

Pass.

- Targeted local gate: `pnpm exec vitest run test/release-tags.test.mjs` — **4/4 passed**.
- Full local gate после коммита: `pnpm test` — **11/11 test files, 64/64 tests passed**.
- Formatting gate для changed file: `pnpm exec prettier --check test/release-tags.test.mjs` — pass.
- Root GitHub Actions at exact `candidateSha` `95a22534c2c569413a5ce4ffb24d4b1b86c9d0bf`:
  - `CI` run `50247608325` — completed/success;
  - `forge-policy` run `50247608232` — completed/success.
- Final remote audit:
  - **14/14** deliberately pushed product branch heads match their reviewed local SHAs exactly;
  - **23/23** proven-release annotated tags exist on GitHub and peel to exact ledger commits;
  - root `main` matched local HEAD at push time; the follow-up fix push was then verified as `95a22534c2c569413a5ce4ffb24d4b1b86c9d0bf`.
- Hosted product CI evidence for implementation products is green where branch-triggered workflows exist: `pure_dart_ui` `50246084616`, `flutter_image_converter` `50246096163`, `uni_color_model` `50246110363`, `dart_tiledmap` `50246239220`, `id_gen` `50246248666`, `thematic_images` `50246260861`, `domain_available` `50246272831` — all completed/success.

## Ось A — структурная корректность

Открытых замечаний нет. Fix минимален и затрагивает только fixture command: identity передаётся через per-command `-c` arguments, без mutation of global git config, repository config, environment, или production `sync-release-tags.mjs` behavior.

## Ось B — соответствие DNA

`paths.invariantsFile` равен `null`; invariant-specific проверка пропускается по правилу рубрики.

## Ось C — соответствие экосистеме

Открытых замечаний нет. Исправление усиливает существующий control-plane test rather than adding a new command or hosted lane. Оно сохраняет различие complete fleet checkout и control-plane-only clone: fleet ledger validation remains skipped in the control-plane-only CI, while fixture/unit behavior remains executable.

## Ось D — forward-only compliance

Открытых замечаний нет. История не переписывалась; failing hosted evidence не скрывалась и не удалялась. Fix выполнен новым commit поверх уже pushed review state.

## Ось E — ясность для агентов

Открытых замечаний нет. Test now states its fixture identity explicitly at the point of need. Это делает CI/local difference объяснимой и prevents another agent from treating ambient workstation configuration as part of the contract.

## Ось F — прагматизм

Открытых замечаний нет. Не добавлены dependencies, workflow changes, git config mutation, или broad rewrites. Production tag creation intentionally continues to use the operator's normal git identity; only the synthetic fixture is hermetic.

## Ось G — слепые зоны

OBS-G-1 resolved. Основная blind spot была именно environment transferability: local runner имел global git identity, hosted control-plane runner — нет. Теперь fixture не зависит от этого различия, а exact-SHA hosted root evidence подтверждает переносимость.

## Ось H — вывод о переломе

Post-review fracture закрыт честно: hosted failure был обнаружен после первого push, расследован по exact run log, исправлен forward-only commit, проверен локально и в exact-SHA hosted CI. Remote completion evidence теперь не опирается на session memory: branch heads, annotated tag peeled targets, root workflows, и product workflow run ids перечислены выше.

Docs-only portfolio products without branch-triggered workflows (`ai_gen`, `base_server`, `flutter_grpc_demo`, `dart_flutter_fresher`, `stacked_card_carousel`) не имеют CI run и это соответствует их текущему workflow inventory. `tiled_dart` workflow triggers only `main`, while the reviewed push intentionally targeted `parse_multilinetext_fix`. `publish_tools` имеет upstream-fork workflow file, но GitHub не создал run для docs-only fork push; это зафиксировано как наблюдение о внешнем fork surface, не как evidence of product failure.

## Range table

| Repository | fixed point | reviewed HEAD | delta |
| --- | --- | --- | --- |
| business control plane | `0733fd0` | `95a2253` | 1 test-only commit |

Продуктовые implementation ranges не изменились после `REVIEW-CODE-2026-12-18-01`; их final remote heads были повторно сверены с GitHub без mismatch.

## Соответствие спецификации

| Requirement | Status | Evidence |
| --- | --- | --- |
| Сохранить первый review immutable и закрыть post-review defect forward-only | Done | `REVIEW-CODE-2026-12-18-01` untouched; fix commit `95a2253`; этот create-only follow-up |
| Сделать root control-plane CI воспроизводимым без workstation identity | Done | Explicit fixture tagger identity; exact-SHA `CI` run `50247608325` success |
| Push all completed authorized changes to GitHub | Done | 14/14 product branch heads verified, 23/23 annotated release tags verified, root `main` pushed and verified |
| Verify remote/CI evidence | Done | Root CI/forge-policy success at `95a2253`; implementation product workflow ids green; no branch/tag mismatches |
| Не выполнять неразрешённые external actions | Done | Ни pub.dev publication, ни upstream PR mutation, ни package rename/unlisting, ни GitHub Release creation не выполнялись |

## Вопросы автору / следующие осознанные решения

1. Если наличие hosted evidence для fork-only documentation surfaces важно, отдельно решить, нужно ли включать/диагностировать Actions в `publish_tools` и как относиться к branch-scoped upstream workflow в `tiled_dart`; это не блокирует текущий code closure.
2. Перед PubDev publication по-прежнему нужен отдельный release-wave decision для семи forward versions.
3. Перед upstream-facing portfolio actions нужно отдельно выбрать путь по `tiled_dart`, `stacked_card_carousel`, `publish_tools` и `dart_company_lints` из residual register.
