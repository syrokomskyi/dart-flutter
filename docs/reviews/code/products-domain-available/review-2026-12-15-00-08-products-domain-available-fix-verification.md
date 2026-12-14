---
reviewId: REVIEW-CODE-2026-12-15-02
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
      path: products/domain_available/lib/src/utils.dart
      line: 23
    claim: >-
      `isValidDomain` was unreachable for normal valid input and did not enforce DNS hostname grammar.
    fix: >-
      Исправлено в `8bd6947 fix: restore domain validation and checker contracts`: validation now parses the original URI/domain, enforces the bare-origin contract, rejects userinfo/query/fragment/explicit-port/path input, and applies explicit ASCII hostname label grammar. Regression tests initially failed with valid domains returning false; they now pass.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/domain_available/lib/src/utils.dart
      line: 37
    claim: >-
      `sanitizeDomain` removed `www.` anywhere in the host and could emit invalid/non-dotted domains.
    fix: >-
      Исправлено в `8bd6947`: only one leading `www.` label is removed, one trailing root dot is canonicalized, and invalid/non-dotted hosts sanitize to empty. Regression probes `mywww.example.com`, `awww.example.com`, `example.com.`, `http://localhost/x.y`, and `a/b.com` are covered by tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/domain_available/lib/src/checked_domain.dart
      line: 21
    claim: >-
      `CheckedDomain` equality depended only on status and violated equality/hashCode identity semantics.
    fix: >-
      Исправлено в `8bd6947`: equality compares name, TLD, and status; `compareTo` remains status-first but uses name/TLD tie-breakers so zero is consistent with equality. Regression tests initially failed for same-status different-domain values; they now pass.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/domain_available/lib/src/utils.dart
      line: 85
    claim: >-
      Composite public suffixes such as `com.au` split incorrectly, causing RDAP queries for the wrong domain.
    fix: >-
      Исправлено в `8bd6947`: the common multi-label suffixes used across sibling domain products (`co.in`, `co.nz`, `co.uk`, `com.au`, `com.mx`) are recognized by longest match. Unknown multi-label suffix fallback is explicit in README and API docs; a complete embedded Public Suffix List remains intentionally out of scope.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/domain_available/lib/src/base_domain_available.dart
      line: 20
    claim: >-
      Empty TLD input reached `.first` and failed as an undocumented asynchronous `StateError`.
    fix: >-
      Исправлено в `8bd6947`: `registeredStatus` rejects an empty TLD set with `ArgumentError` at the public boundary; regression test passes.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/domain_available/lib/src/checkers/rdap_check.dart
      line: 20
    claim: >-
      Checker tests depended on live rdap.org state because the transport was hard-coded.
    fix: >-
      Исправлено в `8bd6947`: `RdapCheck` has an injectable `RdapRequest` transport while `const RdapCheck()` remains the production default. Tests were rewritten to deterministic fake 200/404/500/throwing transports; the initial red run failed to compile because no `request` parameter existed. Final `dart test` completes without live RDAP dependence.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/domain_available/lib/src/checkers/domain_da_pa_check.dart
      line: 1
    claim: >-
      A fully commented-out speculative checker file was dead code.
    fix: >-
      Исправлено в `8bd6947`: file removed; analyzer confirms no references.
diffRange: products/domain_available:3cb733c8c281112d5013d22d7fd59e9ff04ac5b9...8bd69479c1e53beb70e7739c80af7aab56de722d
candidateSha: 8bd69479c1e53beb70e7739c80af7aab56de722d
filesReviewed:
  - products/domain_available/CHANGELOG.md
  - products/domain_available/README.md
  - products/domain_available/lib/src/base_domain_available.dart
  - products/domain_available/lib/src/checked_domain.dart
  - products/domain_available/lib/src/checkers/rdap_check.dart
  - products/domain_available/lib/src/utils.dart
  - products/domain_available/test/checked_domain_test.dart
  - products/domain_available/test/domain_available_test.dart
  - products/domain_available/test/utils_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/domain_available/lib/src/checked_domain.dart
  - products/domain_available/lib/src/checkers/rdap_check.dart
  - products/domain_available/lib/src/utils.dart
  - products/domain_available/test/domain_available_test.dart
---

# Code review: products/domain_available fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-15-01` исправлены в `8bd6947`. Открытых findings на candidate SHA `8bd69479c1e53beb70e7739c80af7aab56de722d` не осталось.

## Механический уровень

- Red-first evidence: new regression tests initially produced 8 failing groups/cases, including equality failures, invalid validation/sanitization, composite suffix failure, and compile failure for the missing deterministic transport seam.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 16 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+29: All tests passed!`, exit 0.
- `dart run example/main.dart` — exit 0, printed the RDAP status and sanitized domain once each.
- `dart pub publish --dry-run` after the product commit — `Package has 0 warnings.`, exit 0.
- `git diff --check` перед commit — exit 0; `git status --short` после commit — пусто.

## Ось A — структурная корректность

Validation, sanitization, equality/hash semantics, composite suffix splitting, and empty-input error behavior now match explicit contracts.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

The multi-label suffix set reuses vocabulary already present in sibling domain products. No new dependency was added.

## Ось D — forward-only compliance

Broken behavior was corrected in place. Dead speculative code was removed rather than retained behind a compatibility artifact.

## Ось E — ясность для агентов

Tests now encode deterministic RDAP status mapping instead of relying on live network state. README documents validation, suffix fallback, IDN boundary, and network/test separation.

## Ось F — прагматизм

The transport seam is one function typedef, and suffix handling is bounded to known ecosystem-relevant endings. No large embedded public-suffix database or punycode conversion framework was introduced; both boundaries are documented.

## Ось G — слепые зоны

Malformed labels, embedded `www.`, root dots, composite suffixes, unknown-suffix fallback, HTTP 200/404/other, transport exceptions, and empty TLD sets now have direct tests. Unicode-to-punycode conversion remains an explicitly documented out-of-scope boundary.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA all available gates зелёные.

## Соответствие спецификации

The package now validates, sanitizes, splits, and checks domains according to its documented bounded contract, with deterministic unit-test verification and honest network limitations.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes — updated | Contract and verification boundaries documented |
| CHANGELOG | Yes — updated | Behavior corrections recorded under `Unreleased` |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Generated API surface не изменилась |

## Вопросы автору

Нет блокирующих вопросов.
