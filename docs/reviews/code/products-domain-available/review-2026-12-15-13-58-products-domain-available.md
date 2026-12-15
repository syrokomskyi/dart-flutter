---
reviewId: REVIEW-CODE-2026-12-15-41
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
    path: products/domain_available/lib/src/utils.dart
    line: 23
  claim: '`isValidDomain` is unreachable for normal valid input. It parses the already sanitized host
    without re-adding a scheme, so `Uri.host` is empty; runtime probe: `''mydomain.com''.isValidDomain`
    and `''https://mydomain.com''.isValidDomain` both return false. The intended URI validation checks
    are also ineffective because sanitization removes path and port before validation, and `Uri` itself
    accepts underscores, empty labels, and hyphen-invalid labels.'
  fix: 'Validate the original URI/domain shape with an explicit DNS hostname grammar. Preserve the intended
    bare-origin contract: bare domains and scheme-qualified hosts are valid; paths beyond `/`, query strings,
    fragments, explicit ports, userinfo, and malformed host labels are not. Add regression tests.'
  resolution: 'Исправлено в `8bd6947 fix: restore domain validation and checker contracts`: validation
    now parses the original URI/domain, enforces the bare-origin contract, rejects userinfo/query/fragment/explicit-port/path
    input, and applies explicit ASCII hostname label grammar. Regression tests initially failed with valid
    domains returning false; they now pass.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/domain_available/lib/src/utils.dart
    line: 37
  claim: '`sanitizeDomain` removes the substring `www.` anywhere in the host instead of only a leading
    `www.` label. Runtime probe: `mywww.example.com` becomes `myexample.com` and `awww.example.com` becomes
    `aexample.com`, corrupting unrelated domains. It can also emit values that are not valid dotted domains
    (`http://localhost/x.y` -> `localhost`; `a/b.com` -> `a`) despite documenting that it returns a valid
    domain or an empty string.'
  fix: Strip only one leading `www.` label, reject invalid/non-dotted host output, canonicalize one trailing
    root dot, and add regression tests.
  resolution: 'Исправлено в `8bd6947`: only one leading `www.` label is removed, one trailing root dot
    is canonicalized, and invalid/non-dotted hosts sanitize to empty. Regression probes `mywww.example.com`,
    `awww.example.com`, `example.com.`, `http://localhost/x.y`, and `a/b.com` are covered by tests.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/domain_available/lib/src/checked_domain.dart
    line: 21
  claim: '`CheckedDomain.operator==` delegates to `compareTo`, which compares only `registeredStatus.index`.
    Runtime probe: `CheckedDomain(''a'', ''com'', taken) == CheckedDomain(''b'', ''org'', taken)` is true
    while their hash codes differ. This violates both object identity and the equality/hashCode contract
    and corrupts use in sets and maps.'
  fix: Make equality compare all identity fields and make `compareTo` a total ordering consistent with
    equality (status first, then stable field tie-breakers). Add regression tests.
  resolution: 'Исправлено в `8bd6947`: equality compares name, TLD, and status; `compareTo` remains status-first
    but uses name/TLD tie-breakers so zero is consistent with equality. Regression tests initially failed
    for same-status different-domain values; they now pass.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/domain_available/lib/src/utils.dart
    line: 85
  claim: '`splitNameTldDomain` assumes the public suffix is exactly the final label. Runtime probe: `openai.com.au`
    splits as `(com, au)`, so `RdapCheck` would query `com.au` instead of `openai.com.au`. The public
    contract gives no warning about this major second-level-suffix failure mode.'
  fix: Handle the common multi-label public suffixes already used by the sibling domain products (`co.in`,
    `co.nz`, `co.uk`, `com.au`, `com.mx`) by longest suffix match, keep single-label fallback behavior
    explicit in documentation, and add regression tests.
  resolution: 'Исправлено в `8bd6947`: the common multi-label suffixes used across sibling domain products
    (`co.in`, `co.nz`, `co.uk`, `com.au`, `com.mx`) are recognized by longest match. Unknown multi-label
    suffix fallback is explicit in README and API docs; a complete embedded Public Suffix List remains
    intentionally out of scope.'
- id: OBS-A-5
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/domain_available/lib/src/base_domain_available.dart
    line: 20
  claim: '`firstRegisteredStatus` unconditionally calls `.first`; passing an empty TLD set therefore fails
    with an undocumented asynchronous `StateError` rather than a deliberate input error.'
  fix: Reject an empty TLD set with `ArgumentError` at the public boundary and add a regression test.
  resolution: 'Исправлено в `8bd6947`: `registeredStatus` rejects an empty TLD set with `ArgumentError`
    at the public boundary; regression test passes.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/domain_available/lib/src/checkers/rdap_check.dart
    line: 20
  claim: The checker tests perform live requests to `rdap.org` and assert current real-world registration
    state. These tests are nondeterministic, require network access in unit-test CI, can be rate-limited,
    and will fail when registration state changes. `RdapCheck` hard-codes the top-level `get` function,
    so no deterministic transport seam exists.
  fix: Add a minimal injectable request transport to `RdapCheck` while preserving `const RdapCheck()`
    as the default, and rewrite checker tests around fake 200/404/error responses. Keep live network usage
    only in the documented example.
  resolution: 'Исправлено в `8bd6947`: `RdapCheck` has an injectable `RdapRequest` transport while `const
    RdapCheck()` remains the production default. Tests were rewritten to deterministic fake 200/404/500/throwing
    transports; the initial red run failed to compile because no `request` parameter existed. Final `dart
    test` completes without live RDAP dependence.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/domain_available/lib/src/checkers/domain_da_pa_check.dart
    line: 1
  claim: The checker directory contains a fully commented-out speculative implementation. It is dead code
    and distracts from the single supported checker contract.
  fix: Remove the dead placeholder file; future checkers can be added when implemented.
  resolution: 'Исправлено в `8bd6947`: file removed; analyzer confirms no references.'
diffRange: products/domain_available:3cb733c8c281112d5013d22d7fd59e9ff04ac5b9...HEAD
candidateSha: 8bd69479c1e53beb70e7739c80af7aab56de722d
filesReviewed:
- products/domain_available/lib/src/utils.dart
- products/domain_available/lib/src/checked_domain.dart
- products/domain_available/lib/src/base_domain_available.dart
- products/domain_available/lib/src/checkers/rdap_check.dart
- products/domain_available/lib/src/checkers/domain_da_pa_check.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/domain_available/lib/src/utils.dart
- products/domain_available/lib/src/checked_domain.dart
- products/domain_available/lib/src/base_domain_available.dart
- products/domain_available/lib/src/checkers/rdap_check.dart
- products/domain_available/lib/src/checkers/domain_da_pa_check.dart
---

# Corrected Verification Review: products/domain_available

This is a create-only schema correction for `review-2026-12-15-00-08-products-domain-available-fix-verification.md` (`REVIEW-CODE-2026-12-15-02`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `8bd6947`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-00-00-products-domain-available.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-00-00-products-domain-available.md` (`REVIEW-CODE-2026-12-15-01`)
- Legacy verification: `review-2026-12-15-00-08-products-domain-available-fix-verification.md` (`REVIEW-CODE-2026-12-15-02`)
- Corrected review: `REVIEW-CODE-2026-12-15-41`
- Candidate SHA: `8bd69479c1e53beb70e7739c80af7aab56de722d`
