---
reviewId: REVIEW-CODE-2026-12-15-34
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
  severity: critical
  status: resolved
  location:
    path: products/astronomical_measurements/lib/src/unit.dart
    line: 271
  claim: '`Unit.operator ==` contradicts the documented type-safe exact equality contract and violates
    the equality/hash agreement. It compares values after converting the other unit to this unit and rounding
    with this object''s `equalsDigits`; consequently `Unit.kilometre(1) == Unit.metre(1000)` is true while
    their hashCodes differ, so equal keys can be lost in hash collections. Equality is also asymmetric
    when two instances carry different `equalsDigits`.'
  fix: 'Make equality and hashCode honor one explicit symmetric contract: the documented exact `value`/`type`
    value equality. Add regression evidence for cross-type inequality, hash agreement for equal units,
    and symmetric behavior when `equalsDigits` differs.'
  resolution: 'Исправлено в `08b6928 fix: align unit equality and rounding contracts`: conflicting custom
    equality/hash overrides removed, so Equatable equality uses exact `[value, type]` props with consistent
    hashing. Regression tests initially failed cross-type inequality and now prove exact same-value equality,
    cross-type inequality, num inequality, symmetry across different `equalsDigits`, and hash agreement.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/astronomical_measurements/lib/src/unit.dart
    line: 135
  claim: '`round()` and `roundValue()` default `decimalPlaces` to 0 even though the public contract says
    `equalsDigits` controls default decimal places. A unit configured with `equalsDigits: 2` therefore
    rounds `1.234` to `1.0` instead of `1.23` when no override is passed.'
  fix: Use the existing sentinel path so omitted decimal places resolve through `equalsDigits`, while
    preserving an explicit zero override; add regression evidence.
  resolution: 'Исправлено в `08b6928`: both methods use the existing `-1` sentinel, so omitted precision
    resolves through `equalsDigits` while explicit zero remains integer rounding. Regression evidence
    initially rounded `1.234` with `equalsDigits: 2` to `1.0`; it now yields `1.23`.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/astronomical_measurements/pubspec.yaml
    line: 10
  claim: Pubspec topic `lenght` is a misspelling of `length`, weakening package metadata and discovery.
  fix: Correct the topic spelling.
  resolution: 'Исправлено в `08b6928`: topic is `length`.'
diffRange: products/astronomical_measurements:f7f575137f6d9744ab6c4f4676c1ac1fbb306f75...HEAD
candidateSha: 08b692863eb46a5347e2287074baebfdfe310867
filesReviewed:
- products/astronomical_measurements/lib/src/unit.dart
- products/astronomical_measurements/pubspec.yaml
contractSemantics: reviewed
contractImpactSurfaces:
- products/astronomical_measurements/lib/src/unit.dart
- products/astronomical_measurements/pubspec.yaml
---

# Corrected Verification Review: products/astronomical_measurements

This is a create-only schema correction for `review-2026-12-14-22-41-products-astronomical-measurements-fix-verification.md` (`REVIEW-CODE-2026-12-14-25`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `08b6928`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-22-36-products-astronomical-measurements.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-22-36-products-astronomical-measurements.md` (`REVIEW-CODE-2026-12-14-24`)
- Legacy verification: `review-2026-12-14-22-41-products-astronomical-measurements-fix-verification.md` (`REVIEW-CODE-2026-12-14-25`)
- Corrected review: `REVIEW-CODE-2026-12-15-34`
- Candidate SHA: `08b692863eb46a5347e2287074baebfdfe310867`
