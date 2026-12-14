---
reviewId: REVIEW-CODE-2026-12-15-01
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
      path: products/domain_available/lib/src/utils.dart
      line: 5
    claim: >-
      `isValidDomain` is unreachable for normal valid input. It parses the already sanitized host without re-adding a scheme, so `Uri.host` is empty; runtime probe: `'mydomain.com'.isValidDomain` and `'https://mydomain.com'.isValidDomain` both return false. The intended URI validation checks are also ineffective because sanitization removes path and port before validation, and `Uri` itself accepts underscores, empty labels, and hyphen-invalid labels.
    fix: >-
      Validate the original URI/domain shape with an explicit DNS hostname grammar. Preserve the intended bare-origin contract: bare domains and scheme-qualified hosts are valid; paths beyond `/`, query strings, fragments, explicit ports, userinfo, and malformed host labels are not. Add regression tests.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/domain_available/lib/src/utils.dart
      line: 19
    claim: >-
      `sanitizeDomain` removes the substring `www.` anywhere in the host instead of only a leading `www.` label. Runtime probe: `mywww.example.com` becomes `myexample.com` and `awww.example.com` becomes `aexample.com`, corrupting unrelated domains. It can also emit values that are not valid dotted domains (`http://localhost/x.y` -> `localhost`; `a/b.com` -> `a`) despite documenting that it returns a valid domain or an empty string.
    fix: >-
      Strip only one leading `www.` label, reject invalid/non-dotted host output, canonicalize one trailing root dot, and add regression tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/domain_available/lib/src/checked_domain.dart
      line: 25
    claim: >-
      `CheckedDomain.operator==` delegates to `compareTo`, which compares only `registeredStatus.index`. Runtime probe: `CheckedDomain('a', 'com', taken) == CheckedDomain('b', 'org', taken)` is true while their hash codes differ. This violates both object identity and the equality/hashCode contract and corrupts use in sets and maps.
    fix: >-
      Make equality compare all identity fields and make `compareTo` a total ordering consistent with equality (status first, then stable field tie-breakers). Add regression tests.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/domain_available/lib/src/utils.dart
      line: 40
    claim: >-
      `splitNameTldDomain` assumes the public suffix is exactly the final label. Runtime probe: `openai.com.au` splits as `(com, au)`, so `RdapCheck` would query `com.au` instead of `openai.com.au`. The public contract gives no warning about this major second-level-suffix failure mode.
    fix: >-
      Handle the common multi-label public suffixes already used by the sibling domain products (`co.in`, `co.nz`, `co.uk`, `com.au`, `com.mx`) by longest suffix match, keep single-label fallback behavior explicit in documentation, and add regression tests.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/domain_available/lib/src/base_domain_available.dart
      line: 26
    claim: >-
      `firstRegisteredStatus` unconditionally calls `.first`; passing an empty TLD set therefore fails with an undocumented asynchronous `StateError` rather than a deliberate input error.
    fix: >-
      Reject an empty TLD set with `ArgumentError` at the public boundary and add a regression test.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/domain_available/test/domain_available_test.dart
      line: 5
    claim: >-
      The checker tests perform live requests to `rdap.org` and assert current real-world registration state. These tests are nondeterministic, require network access in unit-test CI, can be rate-limited, and will fail when registration state changes. `RdapCheck` hard-codes the top-level `get` function, so no deterministic transport seam exists.
    fix: >-
      Add a minimal injectable request transport to `RdapCheck` while preserving `const RdapCheck()` as the default, and rewrite checker tests around fake 200/404/error responses. Keep live network usage only in the documented example.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/domain_available/lib/src/checkers/domain_da_pa_check.dart
      line: 1
    claim: >-
      The checker directory contains a fully commented-out speculative implementation. It is dead code and distracts from the single supported checker contract.
    fix: >-
      Remove the dead placeholder file; future checkers can be added when implemented.
diffRange: products/domain_available:3cb733c8c281112d5013d22d7fd59e9ff04ac5b9...HEAD
candidateSha: 3cb733c8c281112d5013d22d7fd59e9ff04ac5b9
filesReviewed:
  - products/domain_available/pubspec.yaml
  - products/domain_available/README.md
  - products/domain_available/CHANGELOG.md
  - products/domain_available/lib/domain_available.dart
  - products/domain_available/lib/src/base_domain_available.dart
  - products/domain_available/lib/src/base_domain_checker.dart
  - products/domain_available/lib/src/checked_domain.dart
  - products/domain_available/lib/src/checkers/domain_da_pa_check.dart
  - products/domain_available/lib/src/checkers/rdap_check.dart
  - products/domain_available/lib/src/default_tlds.dart
  - products/domain_available/lib/src/domain_available.dart
  - products/domain_available/lib/src/list_checked_domain_ext.dart
  - products/domain_available/lib/src/registered_status.dart
  - products/domain_available/lib/src/utils.dart
  - products/domain_available/lib/src/utils_ext.dart
  - products/domain_available/example/main.dart
  - products/domain_available/test/domain_available_test.dart
  - products/domain_available/test/list_checked_domain_ext_test.dart
  - products/domain_available/test/utils_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/domain_available/lib/src/checked_domain.dart
  - products/domain_available/lib/src/checkers/rdap_check.dart
  - products/domain_available/lib/src/utils.dart
  - products/domain_available/test/domain_available_test.dart
---

# Code review: products/domain_available full-tree pass

## Вердикт: Rejected (blockLevel: warning)

Mechanical floor и publish dry-run зелёные, но semantic review нашёл несколько contract-level defects в validation/sanitization, value equality, suffix splitting, error boundaries и deterministic testing.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 16 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+16: All tests passed!`, exit 0 (при этом checker tests зависят от live network).
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- Working tree before review was clean at `3cb733c`.

## Ось A — структурная корректность

OBS-A-1..OBS-A-5. The most serious defects are not style issues: validation is effectively always false, sanitization corrupts legitimate names, equality violates hash semantics, and composite public suffixes query the wrong domain.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

No dependency or metadata conflicts. The composite endings selected for correction are already part of the sibling domain-product vocabulary (`domain_aim`, `domain_price`).

## Ось D — forward-only compliance

Correct contracts at the existing public boundary. No compatibility shim for corrupted sanitization or broken equality should be retained.

## Ось E — ясность для агентов

OBS-E-1..OBS-E-2. Tests must communicate deterministic contracts rather than live-network accidents; dead speculative files should not masquerade as supported architecture.

## Ось F — прагматизм

Fixes are deliberately bounded: explicit hostname grammar, one transport seam, a small longest-match table for known composite suffixes, and truthful documentation of fallback behavior. A full embedded public-suffix database is intentionally not introduced in this pass.

## Ось G — слепые зоны

Current tests never exercise validation truth values, malformed DNS labels, embedded `www.` substrings, composite suffixes, empty TLD input, or non-200/404 RDAP outcomes. These blind spots explain why all mechanical checks were green despite broken contracts.

## Ось H — вывод о переломе

На текущем SHA требуется fix pass до approval.

## Соответствие спецификации

The package does not currently satisfy its own README contracts for validating, sanitizing, and splitting domain names, nor reliable deterministic verification.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes | Validation, suffix fallback, and deterministic-test/network boundaries must be documented |
| CHANGELOG | Yes | User-visible behavior corrections under `Unreleased` |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов: fixes следуют из уже заявленных contracts.
