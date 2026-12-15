---
reviewId: REVIEW-CODE-2026-12-15-37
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
    path: products/dart_company_lints/pubspec.yaml
    line: 14
  claim: 'Publish dry-run fails outright because the Dart SDK constraint has no upper bound: `sdk: ">=3.0.0"`.
    Pub rejects the package before publication.'
  fix: Add the fleet-standard `<4.0.0` upper bound and re-run publish dry-run to zero warnings/errors.
  resolution: 'Исправлено в `ecee327 fix: correct lint package metadata and scaffolding`: constraint is
    now `>=3.0.0 <4.0.0`. Initial publish dry-run failed with exit 65; post-fix publish dry-run reports
    `Package has 0 warnings.` and exit 0.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/dart_company_lints/pubspec.yaml
    line: 7
  claim: Package metadata points to `https://github.com/signmotion/company_lints`, while the actual product
    remote is `git@github.com:syrokomskyi/dart_company_lints.git`. Publication metadata would send users
    to the wrong organization and repository name.
  fix: Correct the repository URL to the actual product repository.
  resolution: 'Исправлено в `ecee327`: repository is now `https://github.com/syrokomskyi/dart_company_lints`.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/dart_company_lints/lib/company.yaml
    line: 1
  claim: 'User-visible scaffolding has accumulated spelling/markup defects: `projecs` in the lint set,
    reversed Markdown link syntax in README, and the GitHub template filename `lint-propoposal.md`.'
  fix: Correct spelling/link markup and rename the issue template without changing the intentional DEPRECATED
    status.
  resolution: 'Исправлено в `ecee327`: `projects` spelling corrected, README Markdown link/grammar fixed,
    issue template renamed to `lint-proposal.md` and aimed at the `company` rule set, example wording
    now says company lints.'
diffRange: products/dart_company_lints:c603ed96e546da2c899ac97adc5fb16edc9aa5ae...HEAD
candidateSha: ecee3279c17076957047542f58d72616cff9a48f
filesReviewed:
- products/dart_company_lints/pubspec.yaml
- products/dart_company_lints/lib/company.yaml
contractSemantics: reviewed
contractImpactSurfaces:
- products/dart_company_lints/pubspec.yaml
- products/dart_company_lints/lib/company.yaml
---

# Corrected Verification Review: products/dart_company_lints

This is a create-only schema correction for `review-2026-12-14-22-59-products-dart-company-lints-fix-verification.md` (`REVIEW-CODE-2026-12-14-29`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `ecee327`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-22-57-products-dart-company-lints.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-22-57-products-dart-company-lints.md` (`REVIEW-CODE-2026-12-14-28`)
- Legacy verification: `review-2026-12-14-22-59-products-dart-company-lints-fix-verification.md` (`REVIEW-CODE-2026-12-14-29`)
- Corrected review: `REVIEW-CODE-2026-12-15-37`
- Candidate SHA: `ecee3279c17076957047542f58d72616cff9a48f`
