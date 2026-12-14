---
reviewId: REVIEW-CODE-2026-12-14-26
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
      path: products/base_server/lib/src/mocks/service_mock.dart
      line: 4
    claim: >-
      `ServiceMock` overrides grpc.Service's working method registry with no-op `$addMethod` and always-null `$lookupMethod`. Any service mixing it in — including the package's own `StarService` — silently drops every registered RPC method and cannot actually serve those methods. The current test suite only starts a server and logs state; it never tests registration or an RPC path, so this central defect is invisible mechanically.
    fix: >-
      Remove the registry-breaking mock behavior, rely on grpc.Service's canonical registry, and add regression evidence that a method added to a service can be looked up. Strengthen the server test with assertions rather than log-only execution.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/base_server/lib/src/messages/empty_message.dart
      line: 5
    claim: >-
      `EmptyMessage.clone()` returns `this`, although protobuf documents clone as a deep copy. Even an empty message can carry unknown fields/metadata, so identity reuse violates the type contract.
    fix: >-
      Return a new `EmptyMessage` merged from the source and add identity regression evidence.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/base_server/README.md
      line: 18
    claim: >-
      README is still the package-template placeholder with TODO sections and a `sample` snippet. The product has no example directory, so the lifecycle contract (`instantiate`, `start`, `shutdown`) is not executable documentation.
    fix: >-
      Replace the placeholder with truthful concise usage documentation, add a runnable example, and verify it executes.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/base_server/lib/src/mixins/change_on_live_mix.dart.dart
      line: 1
    claim: >-
      Source filename has a duplicated `.dart.dart` suffix, making the library layout look accidental and complicating references.
    fix: >-
      Rename the part file to `change_on_live_mix.dart` and update the library part directive.
diffRange: products/base_server:38505eab85b13dcaab0cf558905d3f2435a4c7cc...HEAD
candidateSha: 9ed58aec1b14ae5ea937e9a6e4c61a2f84adbb68
filesReviewed:
  - products/base_server/pubspec.yaml
  - products/base_server/README.md
  - products/base_server/lib/base_server.dart
  - products/base_server/lib/src/base_live.dart
  - products/base_server/lib/src/base_server.dart
  - products/base_server/lib/src/base_service.dart
  - products/base_server/lib/src/base_state.dart
  - products/base_server/lib/src/messages/empty_message.dart
  - products/base_server/lib/src/mixins/change_on_live_mix.dart.dart
  - products/base_server/lib/src/mixins/error_on_live_mix.dart
  - products/base_server/lib/src/mocks/call_service_mock.dart
  - products/base_server/lib/src/mocks/service_mock.dart
  - products/base_server/lib/src/server_bloc_observer.dart
  - products/base_server/lib/src/server_type.dart
  - products/base_server/test/star_live_test.dart
  - products/base_server/test/servers/star/star_live.dart
  - products/base_server/test/servers/star/star_server.dart
  - products/base_server/test/servers/star/star_service.dart
  - products/base_server/test/servers/star/star_state.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/base_server/README.md
  - products/base_server/lib/base_server.dart
  - products/base_server/lib/src/messages/empty_message.dart
  - products/base_server/lib/src/mocks/service_mock.dart
  - products/base_server/test/star_live_test.dart
---

# Code review: products/base_server full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical gates зелёные, но own mock layer ломает canonical grpc method dispatch, а tests не проверяют behavior assertions.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 17 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+1: All tests passed!`, exit 0.
- Publish dry-run неприменим: `publish_to: none`.
- Working tree before review was clean.

## Ось A — структурная корректность

OBS-A-1/OBS-A-2. Upstream grpc 5.x already implements `$addMethod`/`$lookupMethod` correctly through `_$methods`; mixin override removes that behavior.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Forward-compatible fix is to use grpc.Service canonical registry rather than preserve a stale mock introduced for an older abstraction.

## Ось D — forward-only compliance

No parallel registry workaround should remain. Because package is `publish_to: none`, harmful mock surface can be removed rather than deprecated.

## Ось E — ясность для агентов

OBS-E-1/OBS-E-2. README currently provides no truthful usage, while filename typo signals unfinished scaffolding.

## Ось F — прагматизм

Fix scope small: delete/replace harmful mixin behavior, correct clone, rename file, write concise internal-package docs and smoke example. A full gRPC client integration test would require generated proto scaffolding and is intentionally not required for this hygiene pass.

## Ось G — слепые зоны

Existing sole test has no expectation about temperature, server port, method registry, or protobuf copy semantics. Regression tests must cover those narrow contracts.

## Ось H — вывод о переломе

OBS-A-1 hard-blocks acceptance: a service using the package's own mixin cannot dispatch registered RPC methods.

## Соответствие спецификации

Package description promises virtual servers; silent loss of registered service methods contradicts the central server premise. README does not currently constitute a usable specification.

## Вопросы автору

Нет блокирующих вопросов.
