---
reviewId: REVIEW-CODE-2026-12-15-17
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: isolated-inline
  isolationFallback: policy-forbids-dispatch
  model: SWE-2.1 Max
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/publish_tools/lib/src/publish_tools_base.dart
      line: 175
    claim: >-
      `_clean` still cannot propagate a failed Homebrew repository deletion. The new `throw GrinderException` is inside the same `try` whose blanket `catch` immediately logs `Problem identifying repository` and swallows every exception, so the release operation can continue after the deletion failure that OBS-A-4 required to surface.
    fix: >-
      Rethrow `GrinderException` before the blanket catch or narrow the caught failure scope so deletion failures propagate deliberately; add focused regression coverage or extract the deletion decision into a deterministic helper so this propagation is executable without network side effects.
diffRange: products/publish_tools:830553f697967cf479ce2ade0cb8cc286ea09e0f...843e5c69678534a2abdfa1e12d52ea25ce41ff89
candidateSha: 843e5c69678534a2abdfa1e12d52ea25ce41ff89
filesReviewed:
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/CHANGELOG.md
  - products/publish_tools/README.md
  - products/publish_tools/tool/README.md
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/lib/src/model/markdown_template.dart
  - products/publish_tools/lib/src/service/repository_service.dart
  - products/publish_tools/pubspec.yaml
  - products/publish_tools/pubspec.lock
  - products/publish_tools/test/github_config_test.dart
  - products/publish_tools/test/homebrew_config_test.dart
  - products/publish_tools/test/meta_test.dart
  - products/publish_tools/test/public_api_test.dart
  - products/publish_tools/test/publish_tools_config_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/test
  - products/publish_tools/doc/api
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/pubspec.yaml
---

# Code review: products/publish_tools fix verification — control pass

## Вердикт: Needs revision (blockLevel: warning)

`REVIEW-CODE-2026-12-15-16` нельзя использовать как integration evidence: он записан с неканоническими машинными значениями `blockLevel: observation` и `status: fixed`, хотя `forge/review-findings@1` допускает только `pass | warning | soft-block | hard-block` и `open | resolved | disputed | waived`. Независимо от этой формальной ошибки, OBS-A-4 закрыт преждевременно: неудачное удаление Homebrew repository по-прежнему проглатывается blanket `catch`.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — exit 0, `0 changed`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+11: All tests passed!`.
- `dart run build_runner build` — exit 0, `wrote 0 outputs`, без warnings.
- `dart doc --dry-run .` — exit 0, `Found 0 warnings and 0 errors`.
- `dart run bin/grinder_plus.dart --help` — exit 0, задачи `pt-*` зарегистрированы.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart pub publish --dry-run` — exit 0, `Package has 0 warnings and 2 hints`; оба hints относятся к уже известному upstream/version-lineage вопросу и не являются code warnings.

## Axis A — структурная корректность

Открыт OBS-A-4. В `lib/src/publish_tools_base.dart` строка с `throw GrinderException` находится внутри `try`, а следующий `catch (exception)` ловит все объекты без фильтра и только пишет log. Поэтому заявленное исправление «failed deletion throws» текстually присутствует, но операционно недостижимо.

## Axis B — DNA alignment

Product-local architecture-dna/invariant file не найден; axis skipped.

## Axis C — ecosystem fit

Экспорт публичных моделей и миграция на maintained `pubspec_parse` соответствуют ecosystem direction. Вопрос ownership/version lineage сознательно не решается этим code pass и остаётся отдельным release decision.

## Axis D — forward-only compliance

Новых compatibility shims для token serialization нет. Legacy `optional*` YAML keys остаются только fallback input, что допустимо в рамках исходного finding.

## Axis E — agent-facing clarity

CI теперь запускает format, strict analysis и tests; packaged executable больше не no-op. Оставшийся дефект не documentation-related.

## Axis F — pragmatism

Нужное исправление малое и локальное: не требуется rewrite network orchestration или выполнение реальных GitHub/Homebrew operations.

## Axis G — blind spots

Для side-effecting release operations по-прежнему нет executable regression coverage. Это принимаемо как ограничение только после того, как failure propagation будет исправлен явно; сейчас отсутствие coverage скрыло недостижимость `throw`.

## Axis H — fracture inference

Один warning-level open finding. Других открытых code findings в этом pass не выявлено.

## Specification fit

Реализация в целом приблизилась к README-specified Grinder/config/metadata surface, но release cleanup failure semantics всё ещё не соответствует исправленному контракту OBS-A-4.

## Questions for the author

1. Должен ли `_clean` прерываться при неудачном remote deletion, как следует из OBS-A-4, или это сознательно best-effort cleanup? Если best-effort, требуется явное operator/design decision; текущий review исходит из уже записанного требования, что deletion failure должен бросаться.
