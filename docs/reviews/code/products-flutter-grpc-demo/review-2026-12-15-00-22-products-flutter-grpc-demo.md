---
reviewId: REVIEW-CODE-2026-12-15-05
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
      path: products/flutter_grpc_demo/.gitignore
      line: 94
    claim: >-
      The generic AndroidStudio `bin/` ignore rule also ignores Dart entrypoint directories. `server/bin/server.dart` exists on this machine but is not tracked (`git ls-files` empty; `git check-ignore` points to `.gitignore:94`). A clean checkout therefore has no server entrypoint even though `server/README.md` describes one.
    fix: >-
      Correct the ignore rule so Dart `bin/` source directories are trackable, add the entrypoint to git, and verify startup from source.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/flutter_grpc_demo/server/lib/base_server_service/todo_service.dart
      line: 5
    claim: >-
      Running the locally present entrypoint with the BaseServer implementation binds the server and then crashes inside `base_server` logging: `Converting object to an encodable object failed: Instance of 'MappedListIterable<Service, String>'`. The underlying cause is the upstream assumption that every service implements `ServiceMix`; the generated `TodoServiceBase` implementation in this demo does not. Thus the documented BaseServer mode is not runnable.
    fix: >-
      Harden upstream `base_server` service rendering for plain `grpc.Service` implementations with a regression test, commit that upstream fix separately, and verify the demo BaseServer mode end-to-end.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/flutter_grpc_demo/client/lib/app.dart
      line: 21
    claim: >-
      `_AppState` creates a `ClientChannel` but never shuts it down. The widget owns the transport resource and leaks open connections when disposed.
    fix: >-
      Shutdown the channel in `dispose` using the Flutter-safe unawaited pattern and add widget lifecycle coverage.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/flutter_grpc_demo/client/lib/app.dart
      line: 59
    claim: >-
      RPC failures are unhandled. If the server is unavailable, the button action produces an asynchronous error and leaves the UI without a deliberate failure state.
    fix: >-
      Catch RPC failure at the UI boundary, display a concise error state, and clear it on the next successful response; add regression coverage where practical.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/flutter_grpc_demo/server/pubspec.yaml
      line: 1
    claim: >-
      None of the three components has a test suite: `dart test` exits 65 in `share` because no `test/` exists, exits 79 in `server` with no tests, and `flutter test` exits 1 in `client` because the test directory is absent. The mechanical floor is therefore green only because no behavioral verification exists.
    fix: >-
      Add focused tests: protobuf round-trip/service descriptor tests in `share`, service and in-process gRPC lifecycle tests in `server`, and widget lifecycle/error-state tests in `client`.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/flutter_grpc_demo/client/pubspec.yaml
      line: 22
    claim: >-
      The client depends on `material_ui: any`, forfeiting version compatibility discipline. `share` is an internal path package but lacks `publish_to: none`, and client/server SDK constraints omit the ecosystem-standard `<4.0.0` upper bound.
    fix: >-
      Pin `material_ui` to the resolved compatible major range, mark `share` non-publishable, normalize SDK constraints, and refresh locks.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/flutter_grpc_demo/README.md
      line: 1
    claim: >-
      The root README is only three lines plus a video link. It does not explain the three-package architecture, protobuf regeneration, server startup modes, client startup, or verification commands. `share/README.md` contains a typo (`potobuf`), and `server/README.md` is an inaccurate template until tests/entrypoint are tracked.
    fix: >-
      Document architecture, direct/BaseServer modes, regeneration, run commands, and tests; correct placeholder package descriptions.
diffRange: products/flutter_grpc_demo:3aa90ed5e37e38189e3f7956a1938dc2a37f4d36...HEAD
candidateSha: 3aa90ed5e37e38189e3f7956a1938dc2a37f4d36
filesReviewed:
  - products/flutter_grpc_demo/.gitignore
  - products/flutter_grpc_demo/README.md
  - products/flutter_grpc_demo/CHANGELOG.md
  - products/flutter_grpc_demo/share/pubspec.yaml
  - products/flutter_grpc_demo/share/README.md
  - products/flutter_grpc_demo/share/lib/share.dart
  - products/flutter_grpc_demo/share/lib/src/generated/todo.pb.dart
  - products/flutter_grpc_demo/share/lib/src/generated/todo.pbgrpc.dart
  - products/flutter_grpc_demo/share/protos/todo.proto
  - products/flutter_grpc_demo/share/protos/server_state.proto
  - products/flutter_grpc_demo/server/pubspec.yaml
  - products/flutter_grpc_demo/server/README.md
  - products/flutter_grpc_demo/server/bin/server.dart
  - products/flutter_grpc_demo/server/lib/base_server_service/live.dart
  - products/flutter_grpc_demo/server/lib/base_server_service/server.dart
  - products/flutter_grpc_demo/server/lib/base_server_service/state.dart
  - products/flutter_grpc_demo/server/lib/base_server_service/todo_service.dart
  - products/flutter_grpc_demo/server/lib/direct_service/todo_service.dart
  - products/flutter_grpc_demo/client/pubspec.yaml
  - products/flutter_grpc_demo/client/README.md
  - products/flutter_grpc_demo/client/lib/app.dart
  - products/flutter_grpc_demo/client/lib/main.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/flutter_grpc_demo/.gitignore
  - products/flutter_grpc_demo/server/bin/server.dart
  - products/flutter_grpc_demo/server/lib/base_server_service/todo_service.dart
  - products/flutter_grpc_demo/client/lib/app.dart
  - products/flutter_grpc_demo/client/pubspec.yaml
  - products/flutter_grpc_demo/share/pubspec.yaml
  - products/base_server/lib/src/base_server.dart
---

# Code review: products/flutter_grpc_demo full-tree pass

## Вердикт: Rejected (blockLevel: warning)

Static analysis чистый, но это ложная зелень: entrypoint не tracked, tests отсутствуют во всех component roots, а локальный запуск BaseServer mode падает после bind из-за upstream service-rendering assumption.

## Механический уровень

- `share`: `dart pub get` success; format `8 files (0 changed)`; analyze `No issues found!`; `dart test` exit 65 because `test/` отсутствует.
- `server`: `dart pub get` success; format `6 files (0 changed)`; analyze `No issues found!`; `dart test` exit 79 (`No tests ran`).
- `client`: `flutter pub get` success; format `2 files (0 changed)`; `flutter analyze --fatal-infos --fatal-warnings` `No issues found!`; `flutter test` exit 1 because `test/` отсутствует.
- Local probe `dart run` in `server` using the ignored entrypoint: starts BaseServer mode and exits 255 with the JSON/service-cast failure above.
- Working tree before review was clean at `3aa90ed`, but the ignored untracked entrypoint means the clean checkout is incomplete.

## Ось A — структурная корректность

OBS-A-1..OBS-A-3. The demo cannot honestly be considered runnable from a clean checkout, and the client mishandles resource/error boundaries.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

OBS-C-1..OBS-C-2. The upstream `base_server` integration is broken for this generated-service shape, and dependency metadata is looser than fleet discipline.

## Ось D — forward-only compliance

Track the real entrypoint rather than preserving a local accidental file; fix upstream behavior at the canonical dependency rather than patching around it in the demo.

## Ось E — ясность для агентов

OBS-E-1..OBS-E-2. Template READMEs and absent tests leave no executable specification of how the demo works.

## Ось F — прагматизм

The necessary tests are small: generated-message round trips, an in-process gRPC server/client round trip, and a widget smoke test. No large integration harness is required.

## Ось G — слепые зоны

No tests exercise protobuf wire shape, server startup, direct-vs-BaseServer modes, RPC success/failure, widget disposal, or a clean-checkout source set.

## Ось H — вывод о переломе

На текущем SHA требуется fix pass до approval, включая upstream `base_server` hardening commit.

## Соответствие спецификации

The repository currently does not satisfy its own description as a runnable full-stack Dart gRPC demo from a clean checkout.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model не изменился |
| README | Yes | Architecture/run/test contract absent |
| CHANGELOG | Yes | Demo behavior and packaging corrections should be recorded |
| Compass XML | No | Compass headers не используются |
| architecture-dna.md | No | Новый invariant не введён |
| Templates | No | Изменение локально |
| Generated artifacts | Yes — regenerated only if protobuf output drift appears | Generated protobuf files already parse; regeneration must be verified, not blindly rewritten |

## Вопросы автору

Нет блокирующих вопросов.
