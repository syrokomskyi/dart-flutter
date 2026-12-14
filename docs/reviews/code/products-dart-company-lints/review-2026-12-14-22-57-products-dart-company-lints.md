---
reviewId: REVIEW-CODE-2026-12-14-28
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: hard-block
verdict: rejected
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/dart_company_lints/pubspec.yaml
      line: 14
    claim: >-
      Publish dry-run fails outright because the Dart SDK constraint has no upper bound: `sdk: ">=3.0.0"`. Pub rejects the package before publication.
    fix: >-
      Add the fleet-standard `<4.0.0` upper bound and re-run publish dry-run to zero warnings/errors.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/dart_company_lints/pubspec.yaml
      line: 7
    claim: >-
      Package metadata points to `https://github.com/signmotion/company_lints`, while the actual product remote is `git@github.com:syrokomskyi/dart_company_lints.git`. Publication metadata would send users to the wrong organization and repository name.
    fix: >-
      Correct the repository URL to the actual product repository.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/dart_company_lints/lib/company.yaml
      line: 1
    claim: >-
      User-visible scaffolding has accumulated spelling/markup defects: `projecs` in the lint set, reversed Markdown link syntax in README, and the GitHub template filename `lint-propoposal.md`.
    fix: >-
      Correct spelling/link markup and rename the issue template without changing the intentional DEPRECATED status.
diffRange: products/dart_company_lints:c603ed96e546da2c899ac97adc5fb16edc9aa5ae...HEAD
candidateSha: 6837f218f717eb37161c8772a740629b17d51d59
filesReviewed:
  - products/dart_company_lints/pubspec.yaml
  - products/dart_company_lints/README.md
  - products/dart_company_lints/CHANGELOG.md
  - products/dart_company_lints/lib/company.yaml
  - products/dart_company_lints/example/pubspec.yaml
  - products/dart_company_lints/example/analysis_options.yaml
  - products/dart_company_lints/example/README.md
  - products/dart_company_lints/.github/ISSUE_TEMPLATE/lint-propoposal.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/dart_company_lints/pubspec.yaml
  - products/dart_company_lints/lib/company.yaml
  - products/dart_company_lints/README.md
---

# Code review: products/dart_company_lints full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Analyzer/include chain зелёные, но package cannot pass publish validation at all.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted no files`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- Example `dart pub get` + `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0; this proves the shared include chain resolves.
- `dart pub publish --dry-run` — exit 65 with SDK upper-bound error.
- Working tree before review was clean.

## Ось A — структурная корректность

OBS-A-1 is a direct mechanical-publish failure and therefore hard-blocking.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Fleet packages use `<4.0.0` upper bounds for Dart 3. Package has no runtime dependencies by design; the include chain resolves in the example.

## Ось D — forward-only compliance

Fix metadata directly; no deprecation/status reinterpretation is part of this pass.

## Ось E — ясность для агентов

OBS-E-1/OBS-E-2. Intentional DEPRECATED status is preserved, but wrong repository metadata and typos are not part of that decision.

## Ось F — прагматизм

Changes are small metadata/documentation corrections; no attempt to un-deprecate or expand the lint package.

## Ось G — слепые зоны

No Dart tests exist because package has no code. Example analyzer resolution is the meaningful executable smoke test.

## Ось H — вывод о переломе

Publish validation error hard-blocks acceptance even though analyzer is clean.

## Соответствие спецификации

A lint distribution package must be publishable and point consumers at the correct repository. Current metadata fails both.

## Вопросы автору

Нет блокирующих вопросов.
