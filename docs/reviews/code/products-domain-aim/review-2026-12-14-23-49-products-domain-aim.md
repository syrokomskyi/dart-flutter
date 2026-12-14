---
reviewId: REVIEW-CODE-2026-12-14-34
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: rejected
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/domain_aim/lib/src/appraiser.dart
      line: 54
    claim: >-
      Domain and TLD lookup is case-sensitive even though DNS names are case-insensitive. Runtime probe: `appraiseTld('COM')` and `appraiseDomain('Example.COM')` both return null while lowercase forms return grades. A fully qualified domain with a single trailing root dot (`example.com.`) also returns null.
    fix: >-
      Canonicalize lookup input for DNS case-insensitivity and a single trailing root dot without accepting whitespace-padded invalid names; add regression tests.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/domain_aim/example/main.dart
      line: 12
    claim: >-
      The example prints the same large filter map twice: once interpolated into a sentence and immediately again as a standalone value.
    fix: >-
      Keep one purposeful output and smoke-run the example.
diffRange: products/domain_aim:ebff5911af3e126c8766e39d62484b903a8cda4f...HEAD
candidateSha: 7fca72abe8fd696c6decae9a1150bc93039e515c
filesReviewed:
  - products/domain_aim/pubspec.yaml
  - products/domain_aim/README.md
  - products/domain_aim/CHANGELOG.md
  - products/domain_aim/lib/domain_aim.dart
  - products/domain_aim/lib/src/appraiser.dart
  - products/domain_aim/lib/src/grade.dart
  - products/domain_aim/lib/src/simple_types.dart
  - products/domain_aim/lib/src/suitabilities/personal_business_card/endings_grade.dart
  - products/domain_aim/lib/src/suitability.dart
  - products/domain_aim/example/main.dart
  - products/domain_aim/test/appraiser_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/domain_aim/lib/src/appraiser.dart
  - products/domain_aim/example/main.dart
---

# Code review: products/domain_aim full-tree pass

## Вердикт: Rejected (blockLevel: warning)

Mechanical floor и publish dry-run уже зелёные; найдено одно semantic DNS contract defect и один example-quality defect.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 8 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+8: All tests passed!`, exit 0.
- `dart run example/main.dart` — exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- Working tree before review was clean.

## Ось A — структурная корректность

OBS-A-1. DNS case-insensitivity is not optional behavior for a domain appraisal library.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Нет ecosystem conflicts; package metadata is coherent and publishable.

## Ось D — forward-only compliance

Canonicalize in-place. No compatibility aliases needed.

## Ось E — ясность для агентов

OBS-E-1. Example output should demonstrate one clear operation.

## Ось F — прагматизм

Fix is a small normalization boundary at public entry points, not a validation framework.

## Ось G — слепые зоны

Current tests cover lowercase only and never exercise trailing-root-dot FQDN form.

## Ось H — вывод о переломе

No hard-block; warning-level API semantics still must be fixed before completion per operator contract.

## Соответствие спецификации

README promises domain and TLD grading. DNS names are case-insensitive by protocol, so mixed-case input must appraise identically.

## Вопросы автору

Нет блокирующих вопросов.
