---
reviewId: REVIEW-CODE-2026-12-16-06
date: 2026-12-16
reviewer:
  skill: fo-review
  isolation: isolated-inline
  isolationFallback: policy-forbids-dispatch
  model: swe-2.1-max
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
      path: docs/outbox/README.md
      line: 29
    claim: "The current outbox evidence index still sends a cold upstream agent to the deleted `system/products-descriptions.yaml` path and does not list OB-0012 at all, so the live handoff surface no longer describes the implemented catalog world."
    fix: "Update docs/outbox/README.md so OB-0005 evidence is reachable after the descriptions-file migration, and add an OB-0012 row that points to ADR-0007, system/products-catalog.yaml, scripts/sync-products-readme.mjs, and the native roster-lifecycle acceptance signal."
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: docs/outbox/OB-0012.yaml
      line: 6
    claim: "OB-0012 still says lifecycle facts currently live only in pubspecs, reviews, and operator memory; after ADR-0007 that is false because system/products-catalog.yaml is now the local durable classification surface."
    fix: "Refresh OB-0012.yaml without erasing the original observation: state that the audit exposed the missing upstream capability, ADR-0007 now proves the local need through system/products-catalog.yaml, and upstream native support is still required to replace the local companion schema; format the file so the root Prettier gate passes."
diffRange: ac56362...HEAD
candidateSha: 494a6fbe0d0d7c0512a215bf0e93de5f5453435d
filesReviewed:
  - AGENTS.md
  - README.md
  - docs/adrs/adr-0007-classify-fleet-products-in-a-control-plane-catalog.md
  - scripts/sync-products-readme.mjs
  - system/products-catalog.yaml
  - system/products-descriptions.yaml
  - test/products-readme.test.mjs
contractSemantics: reviewed
contractImpactSurfaces:
  - README.md
  - AGENTS.md
  - scripts/sync-products-readme.mjs
  - system/products-catalog.yaml
  - test/products-readme.test.mjs
  - docs/adrs/archive/implemented/adr-0005-render-the-readme-fleet-products-table-from-roster-data.md
  - docs/outbox/README.md
  - docs/outbox/OB-0005.yaml
  - docs/outbox/OB-0012.yaml
  - docs/handoffs/handoff-2026-12-15-session-adr-0005-readme-roster-sync.md
---

# Кодовое ревью: ac56362...HEAD

### Вердикт: требует доработки (blockLevel: warning)

Реализация ADR-0007 в основном точна: каталог компактный, оси ортогональны, projection детерминирован, локальные consistency checks выполняются offline, а acceptance-поведение покрыто fixtures в `pnpm test`. Блокирующая проблема не в runtime-коде, а в contract-impact cone: живой upstream outbox всё ещё описывает удалённую descriptions-модель и не знает о новой catalog-модели, поэтому холодный внешний агент получил бы устаревшую карту evidence.

### Механический минимум

- `node scripts/sync-products-readme.mjs --check` — pass, 32 active products synchronized.
- `pnpm test` — pass, 1 test file / 7 tests.
- `pnpm exec forge adr.validate --id ADR-0007 --json` — pass, zero violations.
- Targeted Prettier check для `AGENTS.md`, `README.md`, script, test и catalog — pass.
- `pnpm format:check` — fail только на pre-existing `docs/outbox/OB-0012.yaml`; это пересекается с открытым finding OBS-C-2 и должно быть исправлено вместе с ним.

### Axis A — структурная корректность

Ошибок не найдено. Валидатор собирает все ошибки перед выходом, не смешивает network state с durable catalog data, а fixture tests проверяют failure behavior через публичный CLI surface.

### Axis B — DNA alignment

Файл invariants отсутствует — проверка invariant alignment пропущена. Применимые выученные принципы соблюдены: единая модель вместо параллельных реестров, generated projection synchronized with source truth, durable intent отделён от volatile evidence.

### Axis C — ecosystem fit

- **OBS-C-1 (warning):** `docs/outbox/README.md:29` всё ещё указывает на удалённый `system/products-descriptions.yaml` как evidence для OB-0005 и вообще не содержит строки OB-0012. Это живой cold-handoff index, а не immutable исторический отчёт.
- **OBS-C-2 (warning):** `docs/outbox/OB-0012.yaml:6` утверждает, что lifecycle facts существуют только в pubspecs, reviews и operator memory. После реализации ADR-0007 это уже неверно: локальный durable classification surface существует в `system/products-catalog.yaml`, а upstream need изменился с “нет модели” на “нужна native upstream замена/миграция локальной companion schema”.

Исторические handoffs, session transcripts, старые reviews и archived ADR-0005 сознательно не требуют переписывания: они являются point-in-time evidence. Finding касается только живого outbox handoff surface.

### Axis D — forward-only compliance

Нарушений не найдено. Старый descriptions input удалён вместо поддержки двух параллельных источников истины; compatibility shim не создан.

### Axis E — agent-facing clarity

Нарушений не найдено. `scripts/sync-products-readme.mjs` содержит явный ADR trace, ошибки называют product id и конкретное противоречие, а README marker zone остаётся явно generated-only.

### Axis F — pragmatism

Нарушений не найдено. Реализация использует уже существующие `node`, `yaml`, `vitest` и один существующий sync script; новых зависимостей, команд или продуктовых репозиториев не потребовалось.

### Axis G — blind spots

Дополнительных открытых blind spots не найдено в самой реализации. Offline determinism соблюдён; network probes не добавлены; candidate rendering поддержан без изменения initial no-candidate mapping. Root formatting failure на OB-0012 зафиксирован как часть contract-impact finding.

### Axis H — fracture inference

Нарушений не найдено в implementation evidence: sync check и tests воспроизводимы. Однако открытые documentation findings показывают неполную передачу состояния внешнему upstream агенту; до их исправления implemented status преждевременен.

### Spec compliance

| Требование ADR-0007 | Статус | Evidence |
| --- | --- | --- |
| AC-1 catalog schema и полное покрытие active roster | Done | `system/products-catalog.yaml`; committed-tree test passes |
| AC-2 missing active entry exits non-zero and names product | Done | fixture test `missing catalog entries for active products: alpha` |
| AC-3 enum/impossible combination exits before rendering | Done | validator implementation plus impossible-combination fixture; README remains stale in fixture |
| AC-4 offline consistency contradictions reported | Done | `publish_to` and Fresher-overlay fixtures pass locally |
| AC-5 publication-first grouped compact README profiles | Done | `README.md` contains controlled/internal/infrastructure/upstream groups |
| AC-6 `pnpm test` includes validation and faithful projection | Done | `pnpm test` → 7 passed |
| Live handoff surfaces reflect the migrated input model | Partial | OBS-C-1/OBS-C-2 |

### Вопросы автору

Нет дополнительных вопросов — оба finding имеют самодостаточные corrective instructions.
