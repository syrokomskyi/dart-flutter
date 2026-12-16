---
reviewId: REVIEW-CODE-2026-12-16-08
date: 2026-12-16
reviewer:
  skill: fo-review
  isolation: isolated-inline
  isolationFallback: policy-forbids-dispatch
  model: swe-2.1-max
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
      path: scripts/sync-products-releases.mjs
      line: 212
    claim: "The first release-provenance comparator normalized line endings only on the archive side, so a text blob committed with CRLF bytes could be reported as mismatched even when archive and commit were identical after the declared normalization."
    fix: "Normalize both committed and archived text bytes before comparing them, and cover the CRLF-committed/LF-archive case with a fixture test."
    resolution: "Resolved in c6af465: comparison is symmetric and test/products-releases.test.mjs now covers both sides of text EOL normalization."
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: test/dependency-constraints.test.mjs
      line: 33
    claim: "The first dependency ratchet rejected only constraints beginning with '>=', so another non-caret regression such as an exact pin or a differently formatted manual range could re-enter despite the explicit-fresh-caret policy."
    fix: "Ratchet every string-hosted dependency constraint to caret form, keeping only the operator-approved thematic_images meta exception."
    resolution: "Resolved in 79ee9f6: the guard now enumerates all non-caret string constraints and pins exactly one approved exception."
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: scripts/fleet-verify.mjs
      line: 1036
    claim: "Missing or vacuous deep-lane CLI values could fail with an implementation TypeError or produce a vacuously successful empty lane list instead of a clear operator-facing error."
    fix: "Reject missing/empty option values and reject an empty parsed lane list before executing verification."
    resolution: "Resolved in 92a4b33 and tightened further in a916f6a; CLI regression tests cover both cases."
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: scripts/fleet-verify.mjs
      line: 480
    claim: "Deep-lane disposable copies initially omitted .git metadata, so products with legitimate git-aware tests, notably fresher's GitLog test, failed in the copy while passing in the real checkout."
    fix: "Copy target git metadata when it is a normal directory, exclude stale lock files, and use an explicit synthetic baseline only when ordinary metadata is unavailable."
    resolution: "Resolved in 92a4b33; the repeated fresher deep baseline passes and the harness documents the semantics."
  - id: OBS-G-2
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: products/fresher/test/data/pubspec_yaml_only/.gitignore
      line: 1
    claim: "fresher's Windows CLI tests depended on test/data/pubspec_yaml_only/pubspec.lock while that fixture was ignored, so a clean checkout could not reproduce the locally green suite."
    fix: "Commit the intentional fixture lockfile as test data while keeping generated pubspec.yaml ignored."
    resolution: "Resolved in products/fresher d911c32; the disposable-copy fresher baseline now passes."
diffRange: b0774ac...HEAD plus managed-product remediation commits
candidateSha: c6af465726c9480d1c299ba89a19d18d4adb3470
filesReviewed:
  - .agents/memory/MEMORY.md
  - AGENTS.md
  - README.md
  - docs/adrs/archive/implemented/adr-0007-classify-fleet-products-in-a-control-plane-catalog.md
  - docs/frictions/F-0002.yaml
  - docs/outbox/OB-0013.yaml
  - docs/outbox/README.md
  - scripts/fleet-verify.mjs
  - scripts/sync-products-releases.mjs
  - system/products-releases.generated.yaml
  - test/dependency-constraints.test.mjs
  - test/fleet-verify.test.mjs
  - test/products-releases.test.mjs
  - products/ai_gen/pubspec.yaml
  - products/animation_tools/pubspec.yaml
  - products/cross_file_manager/pubspec.yaml
  - products/dart_flutter_fresher/dart/uni_color_model/+/+README.md/platform_notes.md
  - products/dart_flutter_fresher/dart/uni_color_model/+/+README.md/usage_sections.md
  - products/dart_helpers/pubspec.yaml
  - products/datapipe/pubspec.yaml
  - products/fresher/pubspec.yaml
  - products/fresher/test/data/pubspec_yaml_only/.gitignore
  - products/fresher/test/data/pubspec_yaml_only/pubspec.lock
  - products/id_gen/pubspec.yaml
  - products/uni_color_model/CHANGELOG.md
  - products/uni_color_model/README.md
  - products/uni_color_model/lib/src/palette.dart
  - products/uni_color_model/lib/src/palette_file_reader_io.dart
  - products/uni_color_model/lib/src/palette_file_reader_stub.dart
  - products/uni_color_model/lib/uni_color_model.dart
  - products/uni_color_model/pubspec.yaml
  - products/uni_color_model/test/palette_test.dart
  - products/wfile/pubspec.yaml
contractSemantics: reviewed
contractImpactSurfaces:
  - README.md
  - AGENTS.md
  - .agents/memory/MEMORY.md
  - scripts/fleet-verify.mjs
  - scripts/sync-products-releases.mjs
  - system/products-catalog.yaml
  - system/products-releases.generated.yaml
  - test/dependency-constraints.test.mjs
  - test/fleet-verify.test.mjs
  - test/products-releases.test.mjs
  - products/uni_color_model/lib/uni_color_model.dart
  - products/uni_color_model/pubspec.yaml
  - products/dart_flutter_fresher/dart/uni_color_model/+/+README.md/platform_notes.md
  - products/dart_flutter_fresher/dart/uni_color_model/+/+README.md/usage_sections.md
---

# Кодовое ревью: fleet remediation после REVIEW-CODE-2026-12-16-07

### Вердикт: approved (blockLevel: pass)

Открытых findings нет. Ревью нашло несколько реальных дефектов первой итерации — асимметричную EOL-нормализацию release evidence, неполный dependency ratchet, потерю git-контекста в disposable copies и ignored fixture, из-за которого чистый checkout `fresher` не воспроизводил тесты. Все они исправлены атомарными коммитами и перепроверены на candidate `c6af465`.

### Механический минимум

- `pnpm test` — pass, 4 test files / 23 tests.
- `pnpm format:check` — pass.
- `node scripts/sync-products-releases.mjs --check` — pass, 23 controlled current releases proven.
- `node scripts/fleet-verify.mjs static` — pass, 23 controlled packages, 0 findings.
- `node scripts/fleet-verify.mjs presentation` — pass, 30 public repositories; deliberate exclusions: `base_server` nonpublic, `thematic_images` operator-scoped.
- `pnpm exec forge adr.validate --id ADR-0007 --json` — pass, zero violations.
- Deep baseline для `animation_tools`, `cross_file_manager`, `datapipe`, `fresher`, `id_gen`, `uni_color_model`, `wfile`, `ai_gen`, `dart_helpers` — pass для всех 9.
- Uni Color deep lanes: baseline/lower-deps/Wasm — pass для `uni_color_model`, `uni_color_palette`, `uni_color_name`; coverage — pass после серийного перезапуска `uni_color_model` (351/474, 74.05%), `uni_color_palette` 27499/27499 (100.00%), `uni_color_name` 18/27 (66.67%). Один первый запуск coverage для `uni_color_model` упал с transient VM-service connection error при загрузке теста; серийное подтверждение зелёное, поэтому это не зачтено как product regression.
- Fleet clean-tree audit по control plane и всем 32 product worktrees — dirty 0.

### Axis A — структурная корректность

Открытых ошибок нет. OBS-A-1 и OBS-A-2 закрыты: release comparison теперь действительно соответствует объявленному режиму normalized text EOL, а dependency ratchet проверяет всю не-caret форму, а не только строки, начинающиеся с `>=`.

### Axis B — DNA alignment

Файл invariants отсутствует — проверка invariant alignment пропущена. Выученные принципы единой модели, synchronized projection, разделения durable intent/volatile evidence и локальной проверки без GitHub Actions соблюдены.

### Axis C — ecosystem fit

Открытых ошибок нет. README, AGENTS и project memory описывают текущий harness и границы; release ledger является generated projection с offline `--check`; README projection и ADR-0007 остаются synchronized. OB-0013 фиксирует отдельный upstream Forge defect и не смешивается с product remediation.

### Axis D — forward-only compliance

Открытых ошибок нет. Conditional import в `uni_color_model` является platform seam, а не backward-compatibility shim; старый `wfile` coupling удалён. Dependency constraints заменены forward-only на caret form без dual paths.

### Axis E — agent-facing clarity

Открытых ошибок нет. OBS-E-1 закрыт: CLI теперь отклоняет missing/vacuous values явно. README и AGENTS различают `static`, `presentation` и `deep`, объясняют local-only границу и не скрывают controlled-package scope.

### Axis F — pragmatism

Открытых ошибок нет. Harness использует существующие Dart/Flutter/Git инструменты и не добавляет зависимостей или hosted CI. Размер `fleet-verify.mjs` значителен, но файл имеет один coherent seam — локальная fleet verification — и покрыт unit/integration evidence; разделение ради разделения здесь не улучшило бы операционную модель.

### Axis G — blind spots

Открытых ошибок нет. OBS-G-1 и OBS-G-2 закрыты. Именно deep-copy verification выявил clean-checkout drift в `fresher`; это подтверждает ценность harness. Temporary copies удаляются автоматически, `--keep-temp` является explicit diagnostic mode.

### Axis H — fracture inference

Открытых ошибок нет. Состояние восстанавливается без разговора: catalog, release ledger, tests, README/AGENTS/memory, product commits и этот review несут durable state. Нет скрытых uncommitted implementation surfaces; нет claims о публикации, потому что публикация не выполнялась.

### Spec compliance

| Требование оператора | Статус | Evidence |
| --- | --- | --- |
| ADR-0007 реализовать и отметить | Done | ADR-0007 archived as implemented; `adr.validate` pass; README projection tests pass. |
| Машинная связка releases без лишней нагрузки GitHub | Done | `system/products-releases.generated.yaml` binds 23/23 current controlled PubDev archives to exact product commits; offline `--check` pass. |
| Разорвать Uni Color platform coupling и поддержать WebAssembly | Done locally, unpublished | `uni_color_model` no longer depends on `wfile`; Wasm lane passes for all three Uni Color packages through local dependency overrides. |
| `thematic_images` не трогать | Done | No writes or unpushed commits in `thematic_images`; presentation verifier treats it only as an operator-scoped exclusion. |
| Dependency constraints сузить до явной свежей версии | Done locally, unpublished | Nine product commits narrow constraints to caret form; root ratchet passes with exactly one approved `thematic_images` exception. |
| GitHub presentation править | Done | Online presentation audit passes for 30 public policy-covered repositories; `base_server` is nonpublic and `thematic_images` excluded. |
| Verification depth усилить без дополнительной нагрузки GitHub CI | Done | Static offline audit in root tests; deep baseline sweep passes for nine changed products; coverage ratchets and Wasm smoke are local-only. |
| Не публиковать на PubDev | Done | No publication command or upload was performed; all product-code/dependency changes remain unpublished local commits until operator authorization. |

### Questions for the author

Нет блокирующих вопросов. Оператору остаются только governance decisions вне этого diff: публиковать ли позже Uni Color/dependency updates, выполнять ли upstream contributions для forks и отмечать ли `dart_company_lints` discontinued в PubDev Admin UI.
