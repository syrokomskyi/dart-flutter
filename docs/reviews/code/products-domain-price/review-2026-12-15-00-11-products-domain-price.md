---
reviewId: REVIEW-CODE-2026-12-15-03
date: 2026-12-15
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
      path: products/domain_price/lib/src/domain_price.dart
      line: 19
    claim: >-
      Price lookup is case-sensitive and rejects a single trailing DNS root dot even though DNS names are case-insensitive and fully qualified names may carry the root dot. Runtime probe: `DomainPrice('MYKID.COM').endingPriceEuro` and `DomainPrice('mykid.com.').endingPriceEuro` both return `-1` while lowercase `mykid.com` returns `12`.
    fix: >-
      Canonicalize lookup input by lowercasing and removing one trailing root dot, without changing the caller-visible `domain` value; add regression tests.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/domain_price/lib/src/domain_price.dart
      line: 20
    claim: >-
      Lookup returns the first matching table entry in insertion order rather than the longest matching ending. This makes custom tables order-dependent and can price a composite ending as its parent. Runtime probe with `{'mx': 38, 'com.mx': 19}` for `mykid.com.mx` returns `38` instead of `19`. The bundled table currently masks most of this defect by insertion order, but the public custom-table contract exposes it directly.
    fix: >-
      Select the longest matching ending independent of map iteration order; add regression tests proving parent-before-composite custom maps price the composite ending.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/domain_price/README.md
      line: 99
    claim: >-
      The documented matching rule says second-level endings price differently from their parent but does not state the required longest-match, DNS case, root-dot, or punycode/IDN boundaries. The tests cover only lowercase insertion-order-happy paths.
    fix: >-
      Document the canonical matching contract and bounded ASCII/punycode input scope; expand tests for case, root dot, unknown endings, and custom-table ordering.
diffRange: products/domain_price:a632e9733d0d509293f275a58e7b1a40ee86cfa1...HEAD
candidateSha: a632e9733d0d509293f275a58e7b1a40ee86cfa1
filesReviewed:
  - products/domain_price/pubspec.yaml
  - products/domain_price/README.md
  - products/domain_price/CHANGELOG.md
  - products/domain_price/lib/domain_price.dart
  - products/domain_price/lib/src/domain_price.dart
  - products/domain_price/lib/src/endings_price_euro.dart
  - products/domain_price/lib/src/simple_types.dart
  - products/domain_price/example/main.dart
  - products/domain_price/test/domain_price_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/domain_price/lib/src/domain_price.dart
  - products/domain_price/test/domain_price_test.dart
---

# Code review: products/domain_price full-tree pass

## Вердикт: Rejected (blockLevel: warning)

Mechanical floor и publish dry-run зелёные; semantic review нашёл два contract-level lookup defects и documentation/test blind spots.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 6 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+2: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- Working tree before review was clean at `a632e97`.

## Ось A — структурная корректность

OBS-A-1..OBS-A-2. The pricing result currently depends on input case, root-dot spelling, and unrelated map insertion order.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Sibling `domain_aim` уже canonicalizes DNS case/root-dot behavior; `domain_price` должен соответствовать той же domain-input semantics.

## Ось D — forward-only compliance

Correct lookup in-place; no order-sensitive compatibility mode should be preserved.

## Ось E — ясность для агентов

OBS-E-1. The public contract must state exactly how endings compete and which domain spellings are canonicalized.

## Ось F — прагматизм

Fix is a small longest-match scan over a 364-entry static table; no database dependency or registrar pricing refresh pipeline is needed.

## Ось G — слепые зоны

Current tests do not cover uppercase input, trailing root dot, custom map insertion order, or composite-vs-parent precedence independent of table ordering.

## Ось H — вывод о переломе

На текущем SHA требуется fix pass до approval.

## Соответствие спецификации

The implementation does not reliably satisfy the README claim that second-level endings price differently from their parent when both are present.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes | Longest-match and canonical input contract must be explicit |
| CHANGELOG | Yes | User-visible behavior corrections under `Unreleased` |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов.
