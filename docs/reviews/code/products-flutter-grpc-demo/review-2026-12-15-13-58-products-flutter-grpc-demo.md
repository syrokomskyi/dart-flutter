---
reviewId: REVIEW-CODE-2026-12-15-43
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
    path: products/flutter_grpc_demo/.gitignore
    line: 90
  claim: The generic AndroidStudio `bin/` ignore rule also ignores Dart entrypoint directories. `server/bin/server.dart`
    exists on this machine but is not tracked (`git ls-files` empty; `git check-ignore` points to `.gitignore:94`).
    A clean checkout therefore has no server entrypoint even though `server/README.md` describes one.
  fix: Correct the ignore rule so Dart `bin/` source directories are trackable, add the entrypoint to
    git, and verify startup from source.
  resolution: 'Исправлено в `cf0e93e fix: restore runnable grpc demo contracts`: the ignore is scoped
    to root `/bin/`, `server/bin/server.dart` is tracked, and both startup modes were smoke-run. Post-commit
    `git ls-files` confirms the entrypoint is tracked.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: warning
  status: resolved
  location:
    path: products/base_server/lib/src/base_server.dart
    line: 71
  claim: 'Running the locally present entrypoint with the BaseServer implementation binds the server and
    then crashes inside `base_server` logging: `Converting object to an encodable object failed: Instance
    of ''MappedListIterable<Service, String>''`. The underlying cause is the upstream assumption that
    every service implements `ServiceMix`; the generated `TodoServiceBase` implementation in this demo
    does not. Thus the documented BaseServer mode is not runnable.'
  fix: Harden upstream `base_server` service rendering for plain `grpc.Service` implementations with a
    regression test, commit that upstream fix separately, and verify the demo BaseServer mode end-to-end.
  resolution: 'Исправлено upstream в `9cba889 fix: render plain grpc services safely`: service rendering
    now handles plain `grpc.Service` by `$name`/runtime type. A new upstream regression test initially
    failed with the same `MappedListIterable` JSON error and now passes. The demo in-process BaseServer
    gRPC round trip and both entrypoint modes pass against that upstream commit.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/flutter_grpc_demo/client/lib/app.dart
    line: 49
  claim: '`_AppState` creates a `ClientChannel` but never shuts it down. The widget owns the transport
    resource and leaks open connections when disposed.'
  fix: Shutdown the channel in `dispose` using the Flutter-safe unawaited pattern and add widget lifecycle
    coverage.
  resolution: 'Исправлено в `cf0e93e`: production channel shutdown is unawaited from `dispose`; widget
    disposal is covered by the initial lifecycle test.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: observation
  status: resolved
  location:
    path: products/flutter_grpc_demo/client/lib/app.dart
    line: 91
  claim: RPC failures are unhandled. If the server is unavailable, the button action produces an asynchronous
    error and leaves the UI without a deliberate failure state.
  fix: Catch RPC failure at the UI boundary, display a concise error state, and clear it on the next successful
    response; add regression coverage where practical.
  resolution: 'Исправлено в `cf0e93e`: failures are caught at the UI boundary, show `Todo service is unavailable.`,
    and clear after success. The widget error test initially failed to compile because no `fetchTodo`
    seam existed; it now passes.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/flutter_grpc_demo/server/test/server_integration_test.dart
    line: 1
  claim: 'None of the three components has a test suite: `dart test` exits 65 in `share` because no `test/`
    exists, exits 79 in `server` with no tests, and `flutter test` exits 1 in `client` because the test
    directory is absent. The mechanical floor is therefore green only because no behavioral verification
    exists.'
  fix: 'Add focused tests: protobuf round-trip/service descriptor tests in `share`, service and in-process
    gRPC lifecycle tests in `server`, and widget lifecycle/error-state tests in `client`.'
  resolution: 'Исправлено в `cf0e93e`: added protobuf wire round-trip tests in `share` (+3), direct/Base
    service and in-process gRPC integration tests in `server` (+3), and widget initial/success/error/disposal
    tests in `client` (+3).'
- id: OBS-C-2
  kind: finding
  axis: C
  severity: observation
  status: resolved
  location:
    path: products/flutter_grpc_demo/client/pubspec.yaml
    line: 20
  claim: 'The client depends on `material_ui: any`, forfeiting version compatibility discipline. `share`
    is an internal path package but lacks `publish_to: none`, and client/server SDK constraints omit the
    ecosystem-standard `<4.0.0` upper bound.'
  fix: Pin `material_ui` to the resolved compatible major range, mark `share` non-publishable, normalize
    SDK constraints, and refresh locks.
  resolution: 'Исправлено в `cf0e93e`: `material_ui` is pinned to `^1.13.0` (lock resolves 1.14.0), SDK
    constraints are `<4.0.0`, `share` is `publish_to: none`, and application lockfiles for client/server
    are tracked. `flutter pub outdated` reports direct/dev dependencies up-to-date; only framework-pinned
    transitive versions have newer but unresolvable upstream releases.'
- id: OBS-E-2
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/flutter_grpc_demo/README.md
    line: 1
  claim: The root README is only three lines plus a video link. It does not explain the three-package
    architecture, protobuf regeneration, server startup modes, client startup, or verification commands.
    `share/README.md` contains a typo (`potobuf`), and `server/README.md` is an inaccurate template until
    tests/entrypoint are tracked.
  fix: Document architecture, direct/BaseServer modes, regeneration, run commands, and tests; correct
    placeholder package descriptions.
  resolution: 'Исправлено в `cf0e93e`: root and component READMEs now document architecture, both server
    modes, port configuration, client behavior, protobuf regeneration, and exact verification commands.
    Root CHANGELOG records the pass.'
diffRange: products/flutter_grpc_demo:3aa90ed5e37e38189e3f7956a1938dc2a37f4d36...HEAD
candidateSha: cf0e93e1bea5e38ced39e56a93264c3815baa69b
filesReviewed:
- products/flutter_grpc_demo/.gitignore
- products/base_server/lib/src/base_server.dart
- products/flutter_grpc_demo/client/lib/app.dart
- products/flutter_grpc_demo/server/test/server_integration_test.dart
- products/flutter_grpc_demo/client/pubspec.yaml
- products/flutter_grpc_demo/README.md
contractSemantics: reviewed
contractImpactSurfaces:
- products/flutter_grpc_demo/.gitignore
- products/base_server/lib/src/base_server.dart
- products/flutter_grpc_demo/client/lib/app.dart
- products/flutter_grpc_demo/server/test/server_integration_test.dart
- products/flutter_grpc_demo/client/pubspec.yaml
- products/flutter_grpc_demo/README.md
---

# Corrected Verification Review: products/flutter_grpc_demo

This is a create-only schema correction for `review-2026-12-15-00-36-products-flutter-grpc-demo-fix-verification.md` (`REVIEW-CODE-2026-12-15-06`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `cf0e93e`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-15-00-22-products-flutter-grpc-demo.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-15-00-22-products-flutter-grpc-demo.md` (`REVIEW-CODE-2026-12-15-05`)
- Legacy verification: `review-2026-12-15-00-36-products-flutter-grpc-demo-fix-verification.md` (`REVIEW-CODE-2026-12-15-06`)
- Corrected review: `REVIEW-CODE-2026-12-15-43`
- Candidate SHA: `cf0e93e1bea5e38ced39e56a93264c3815baa69b`
