---
reviewId: REVIEW-CODE-2026-12-15-04
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: observation
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/domain_price/lib/src/domain_price.dart
      line: 21
    claim: >-
      Price lookup was case-sensitive and rejected a single trailing DNS root dot.
    fix: >-
      Исправлено в `19fca22 fix: canonicalize domain price lookup`: lookup lowercases the domain and removes one trailing root dot while preserving the caller-visible `domain`. Regression tests initially failed for `MYKID.COM` and root-dot forms; they now pass.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/domain_price/lib/src/domain_price.dart
      line: 27
    claim: >-
      Lookup returned the first insertion-order match rather than the longest matching ending, making custom tables order-dependent.
    fix: >-
      Исправлено в `19fca22`: all entries are scanned and the longest matching ending wins independent of map order. Regression tests with parent-before-composite custom maps initially returned the parent price; they now return `com.mx`/`co.in` prices. The now-unused `collection` runtime dependency was removed.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/domain_price/README.md
      line: 99
    claim: >-
      The matching contract and input canonicalization boundaries were not explicit.
    fix: >-
      Исправлено в `19fca22`: README and API docs now state longest-match order independence, DNS case-insensitivity, one-root-dot canonicalization, and the ASCII/punycode boundary. CHANGELOG records the correction under `Unreleased`.
diffRange: products/domain_price:a632e9733d0d509293f275a58e7b1a40ee86cfa1...19fca228f1a5369a3451f583df93a0b9bc2c9666
candidateSha: 19fca228f1a5369a3451f583df93a0b9bc2c9666
filesReviewed:
  - products/domain_price/CHANGELOG.md
  - products/domain_price/README.md
  - products/domain_price/lib/src/domain_price.dart
  - products/domain_price/pubspec.lock
  - products/domain_price/pubspec.yaml
  - products/domain_price/test/domain_price_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/domain_price/lib/src/domain_price.dart
  - products/domain_price/test/domain_price_test.dart
---

# Code review: products/domain_price fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-15-03` исправлены в `19fca22`. Открытых findings на candidate SHA `19fca228f1a5369a3451f583df93a0b9bc2c9666` не осталось.

## Механический уровень

- Red-first evidence: new tests initially failed with uppercase/root-dot input priced `-1` and parent-before-composite custom table priced `38` instead of `19`.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 6 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+4: All tests passed!`, exit 0.
- `dart run example/main.dart` — exit 0 with the expected academy price.
- `dart pub publish --dry-run` after the product commit — `Package has 0 warnings.`, exit 0.
- `git diff --check` перед commit — exit 0; `git status --short` после commit — пусто.

## Ось A — структурная корректность

Lookup is now deterministic with respect to DNS spelling and table order, and composite endings win by longest match.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

The behavior now matches sibling `domain_aim` canonicalization expectations. Removing `collection` leaves the package with no runtime dependencies.

## Ось D — forward-only compliance

The lookup contract was corrected in place without retaining order-sensitive behavior.

## Ось E — ясность для агентов

README, API docs, tests, and CHANGELOG now communicate the same matching contract.

## Ось F — прагматизм

The fix is a small scan over the static table and removes a dependency rather than adding infrastructure.

## Ось G — слепые зоны

Uppercase, mixed-case composite endings, trailing root dot, parent-before-composite custom ordering, and unknown endings are covered. Registrar price freshness remains a documented static-data limitation, not a code defect.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA all available gates зелёные.

## Соответствие спецификации

The implementation now satisfies the documented longest-match second-level-ending pricing contract.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes — updated | Matching/canonicalization contract documented |
| CHANGELOG | Yes — updated | Behavior correction recorded |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов.
