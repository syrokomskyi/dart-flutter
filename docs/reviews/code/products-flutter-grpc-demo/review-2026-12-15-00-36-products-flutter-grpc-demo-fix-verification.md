---
reviewId: REVIEW-CODE-2026-12-15-06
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
      path: products/flutter_grpc_demo/.gitignore
      line: 90
    claim: >-
      The generic `bin/` ignore rule hid the Dart server entrypoint from git, so a clean checkout had no runnable server.
    fix: >-
      Исправлено в `cf0e93e fix: restore runnable grpc demo contracts`: the ignore is scoped to root `/bin/`, `server/bin/server.dart` is tracked, and both startup modes were smoke-run. Post-commit `git ls-files` confirms the entrypoint is tracked.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: fixed
    location:
      path: products/base_server/lib/src/base_server.dart
      line: 71
    claim: >-
      BaseServer startup crashed for plain generated `grpc.Service` implementations that do not use `ServiceMix`.
    fix: >-
      Исправлено upstream в `9cba889 fix: render plain grpc services safely`: service rendering now handles plain `grpc.Service` by `$name`/runtime type. A new upstream regression test initially failed with the same `MappedListIterable` JSON error and now passes. The demo in-process BaseServer gRPC round trip and both entrypoint modes pass against that upstream commit.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/flutter_grpc_demo/client/lib/app.dart
      line: 49
    claim: >-
      The client-owned `ClientChannel` was never shut down.
    fix: >-
      Исправлено в `cf0e93e`: production channel shutdown is unawaited from `dispose`; widget disposal is covered by the initial lifecycle test.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/flutter_grpc_demo/client/lib/app.dart
      line: 91
    claim: >-
      RPC failures were unhandled and had no deliberate UI state.
    fix: >-
      Исправлено в `cf0e93e`: failures are caught at the UI boundary, show `Todo service is unavailable.`, and clear after success. The widget error test initially failed to compile because no `fetchTodo` seam existed; it now passes.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/flutter_grpc_demo/server/test/server_integration_test.dart
      line: 1
    claim: >-
      No component had a test suite.
    fix: >-
      Исправлено в `cf0e93e`: added protobuf wire round-trip tests in `share` (+3), direct/Base service and in-process gRPC integration tests in `server` (+3), and widget initial/success/error/disposal tests in `client` (+3).
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: fixed
    location:
      path: products/flutter_grpc_demo/client/pubspec.yaml
      line: 20
    claim: >-
      Dependency metadata used `material_ui: any`, omitted upper SDK bounds, and left internal `share` publishable.
    fix: >-
      Исправлено в `cf0e93e`: `material_ui` is pinned to `^1.13.0` (lock resolves 1.14.0), SDK constraints are `<4.0.0`, `share` is `publish_to: none`, and application lockfiles for client/server are tracked. `flutter pub outdated` reports direct/dev dependencies up-to-date; only framework-pinned transitive versions have newer but unresolvable upstream releases.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/flutter_grpc_demo/README.md
      line: 1
    claim: >-
      Architecture, run modes, regeneration, and verification were undocumented; component READMEs were templates/typos.
    fix: >-
      Исправлено в `cf0e93e`: root and component READMEs now document architecture, both server modes, port configuration, client behavior, protobuf regeneration, and exact verification commands. Root CHANGELOG records the pass.
diffRange: products/flutter_grpc_demo:3aa90ed5e37e38189e3f7956a1938dc2a37f4d36...cf0e93e1bea5e38ced39e56a93264c3815baa69b
candidateSha: cf0e93e1bea5e38ced39e56a93264c3815baa69b
filesReviewed:
  - products/flutter_grpc_demo/.gitignore
  - products/flutter_grpc_demo/CHANGELOG.md
  - products/flutter_grpc_demo/README.md
  - products/flutter_grpc_demo/client/README.md
  - products/flutter_grpc_demo/client/lib/app.dart
  - products/flutter_grpc_demo/client/pubspec.lock
  - products/flutter_grpc_demo/client/pubspec.yaml
  - products/flutter_grpc_demo/client/test/app_test.dart
  - products/flutter_grpc_demo/server/README.md
  - products/flutter_grpc_demo/server/bin/server.dart
  - products/flutter_grpc_demo/server/pubspec.lock
  - products/flutter_grpc_demo/server/pubspec.yaml
  - products/flutter_grpc_demo/server/test/server_integration_test.dart
  - products/flutter_grpc_demo/server/test/todo_service_test.dart
  - products/flutter_grpc_demo/share/README.md
  - products/flutter_grpc_demo/share/pubspec.yaml
  - products/flutter_grpc_demo/share/test/share_test.dart
  - products/base_server/lib/src/base_server.dart
  - products/base_server/test/base_server_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/flutter_grpc_demo/.gitignore
  - products/flutter_grpc_demo/server/bin/server.dart
  - products/flutter_grpc_demo/client/lib/app.dart
  - products/flutter_grpc_demo/client/pubspec.yaml
  - products/flutter_grpc_demo/share/pubspec.yaml
  - products/base_server/lib/src/base_server.dart
---

# Code review: products/flutter_grpc_demo fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-15-05` исправлены: demo commit `cf0e93e`, upstream prerequisite `9cba889` в `base_server`. Открытых findings на candidate SHA `cf0e93e1bea5e38ced39e56a93264c3815baa69b` не осталось.

## Механический уровень

- Red-first upstream evidence: new `base_server` regression initially failed with `Converting object to an encodable object failed: Instance of 'MappedListIterable<Service, String>'`.
- Red-first client evidence: widget tests initially failed to compile because `App` had no deterministic `fetchTodo` seam.
- `share`: format `9 files (0 changed)` exit 0; analyze `No issues found!` exit 0; `dart test --concurrency=1` `+3: All tests passed!` exit 0.
- `server`: format `8 files (0 changed)` exit 0; analyze `No issues found!` exit 0; `dart test --concurrency=1` `+3: All tests passed!` exit 0, including an in-process gRPC round trip.
- `client`: format `3 files (0 changed)` exit 0; `flutter analyze --fatal-infos --fatal-warnings` `No issues found!` exit 0; `flutter test` `+3: All tests passed!` exit 0.
- Entrypoint smoke: BaseServer mode printed `Server listening on port ...`; direct mode printed the same. Both were intentionally stopped by timeout after successful startup (timeout exit 124 expected).
- `git diff --check` перед commit — exit 0; `git status --short` после commit — пусто.
- Publish dry-run не применим: all component packages are application/internal (`publish_to: none` where Dart metadata supports it).

## Ось A — структурная корректность

The clean checkout now contains the server entrypoint, client transport ownership is closed, and RPC failure has an explicit UI state.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

The upstream `base_server` defect was fixed canonically rather than patched locally. Dependency constraints and lockfile tracking now match application reproducibility expectations.

## Ось D — forward-only compliance

The accidental ignored-local-file state was corrected by tracking the canonical entrypoint; no compatibility shim or duplicate source path remains.

## Ось E — ясность для агентов

Every component now has executable tests and accurate run/verification documentation.

## Ось F — прагматизм

The test seam is one small function injection. Server verification uses in-process gRPC rather than a heavyweight external service harness.

## Ось G — слепые зоны

Protobuf wire round trips, both service implementations, BaseServer network integration, widget success/error states, disposal, and both startup modes now have evidence. Platform-device deployment remains outside this pass by design.

## Ось H — вывод о переломе

Замечаний нет. На candidate SHA all available gates зелёные. Residual `flutter pub get` notes concern newer upstream versions that are not resolvable through Flutter/framework pins; direct and dev dependencies are up-to-date.

## Соответствие спецификации

The repository now satisfies its documented contract as a runnable full-stack Dart gRPC demo from a clean checkout.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes — updated | Architecture/run/verification workflow documented |
| CHANGELOG | Yes — updated | Demo corrections recorded under `Unreleased` |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | No | Existing generated protobuf artifacts verified by tests; regeneration not required |

## Вопросы автору

Нет блокирующих вопросов.
