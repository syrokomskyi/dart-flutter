---
reviewId: REVIEW-CODE-2026-12-15-42
date: '2026-12-15'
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
    path: products/domain_price/lib/src/domain_price.dart
    line: 21
  claim: 'Price lookup is case-sensitive and rejects a single trailing DNS root dot even though DNS names
    are case-insensitive and fully qualified names may carry the root dot. Runtime probe: `DomainPrice(''MYKID.COM'').endingPriceEuro`
    and `DomainPrice(''mykid.com.'').endingPriceEuro` both return `-1` while lowercase `mykid.com` returns
    `12`.'
  fix: Canonicalize lookup input by lowercasing and removing one trailing root dot, without changing the
    caller-visible `domain` value; add regression tests.
  resolution: 'Исправлено в `19fca22 fix: canonicalize domain price lookup`: lookup lowercases the domain
    and removes one trailing root dot while preserving the caller-visible `domain`. Regression tests initially
    failed for `MYKID.COM` and root-dot forms; they now pass.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/domain_price/lib/src/domain_price.dart
    line: 27
  claim: 'Lookup returns the first matching table entry in insertion order rather than the longest matching
    ending. This makes custom tables order-dependent and can price a composite ending as its parent. Runtime
    probe with `{''mx'': 38, ''com.mx'': 19}` for `mykid.com.mx` returns `38` instead of `19`. The bundled
    table currently masks most of this defect by insertion order, but the public custom-table contract
    exposes it directly.'
  fix: Select the longest matching ending independent of map iteration order; add regression tests proving
    parent-before-composite custom maps price the composite ending.
  resolution: 'Исправлено в `19fca22`: all entries are scanned and the longest matching ending wins independent
    of map order. Regression tests with parent-before-composite custom maps initially returned the parent
    price; they now return `com.mx`/`co.in` prices. The now-unused `collection` runtime dependency was
    removed.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/domain_price/README.md
    line: 99
  claim: The documented matching rule says second-level endings price differently from their parent but
    does not state the required longest-match, DNS case, root-dot, or punycode/IDN boundaries. The tests
    cover only lowercase insertion-order-happy paths.
  fix: Document the canonical matching contract and bounded ASCII/punycode input scope; expand tests for
    case, root dot, unknown endings, and custom-table ordering.
  resolution: 'Исправлено в `19fca22`: README and API docs now state longest-match order independence,
    DNS case-insensitivity, one-root-dot canonicalization, and the ASCII/punycode boundary. CHANGELOG
    records the correction under `Unreleased`.'
diffRange: products/domain_price:a632e9733d0d509293f275a58e7b1a40ee86cfa1...HEAD
candidateSha: 19fca228f1a5369a3451f583df93a0b9bc2c9666
filesReviewed:
- products/domain_price/lib/src/domain_price.dart
- products/domain_price/README.md
contractSemantics: reviewed
contractImpactSurfaces:
- products/domain_price/lib/src/domain_price.dart
- products/domain_price/README.md
---

# Corrected Verification Review: products/domain_price

This is a create-only schema correction for `review-2026-12-15-00-14-products-domain-price-fix-verification.md` (`REVIEW-CODE-2026-12-15-04`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `19fca22`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-00-11-products-domain-price.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-00-11-products-domain-price.md` (`REVIEW-CODE-2026-12-15-03`)
- Legacy verification: `review-2026-12-15-00-14-products-domain-price-fix-verification.md` (`REVIEW-CODE-2026-12-15-04`)
- Corrected review: `REVIEW-CODE-2026-12-15-42`
- Candidate SHA: `19fca228f1a5369a3451f583df93a0b9bc2c9666`
