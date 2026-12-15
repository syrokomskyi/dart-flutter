---
reviewId: REVIEW-CODE-2026-12-15-16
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
      path: products/publish_tools/lib/src/model/github_config.dart
      line: 92
    claim: >-
      `GithubConfig.toJson()` serialized resolved bearer tokens, and `PublishToolsConfig` diagnostics inherited that leak surface.
    fix: >-
      Исправлено в `843e5c6 fix: restore publish tooling contracts`: token keys are excluded from serialized diagnostic JSON while input parsing remains supported. Red-first evidence: `toJson()` exposed `secret-token`; direct model and config-level regression tests now prove neither the key nor the token string is serialized.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/lib/src/model/github_config.dart
      line: 40
    claim: >-
      GitHub remote parsing depended on the Unix `basename` executable, retained a trailing newline, and failed SCP-style remotes used by this repository.
    fix: >-
      Исправлено в `843e5c6`: parsing is pure Dart and covers HTTPS, SSH URI, and SCP-style remotes with deliberate `ArgumentError` for malformed input. Red-first evidence: HTTPS/SSH results contained a trailing newline and SCP-style input threw `FormatException`; all parsing tests now pass.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/lib/src/model/homebrew_config.dart
      line: 70
    claim: >-
      Documented snake_case Homebrew YAML keys were ignored in favor of undocumented `optional*` keys.
    fix: >-
      Исправлено в `843e5c6`: documented `class_name`, `description`, `home_page`, `bin_src_file`, and `executable_name` keys are canonical, with legacy keys retained only as fallback. Red-first evidence: all documented values loaded as null; direct regression coverage now passes.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/lib/src/publish_tools_base.dart
      line: 327
    claim: >-
      Release automation contained local correctness defects: a hard-coded `obs_websocket` formula assertion, a never-thrown deletion exception, non-idempotent Formula directory creation, newlineless `.gitignore` append, delete-before-write markdown overwrite, and Unix-only git detection.
    fix: >-
      Исправлено в `843e5c6`: the formula uses the configured executable name, failed deletion throws, Formula creation is recursive/idempotent, `.gitignore` appends are newline-safe, overwrite writes without a delete window, and git detection uses `git --version` rather than `which`.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: fixed
    location:
      path: products/publish_tools/lib/meta.dart
      line: 8
    claim: >-
      Generated metadata was stale and `_meta` emitted fragile single-quoted nested JSON plus an outdated library declaration.
    fix: >-
      Исправлено в `843e5c6`: nested JSON is encoded as a valid Dart string literal with interpolation escaping, the generated library declaration is modern, and `lib/meta.dart` is synchronized with current dependencies and SDK metadata. Red-first evidence: metadata still recorded grinder `^0.9.5` versus pubspec `^0.10.2`; consistency tests now cover dependencies, version, SDK, and `pubspec_parse`.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: fixed
    location:
      path: products/publish_tools/lib/publish_tools.dart
      line: 4
    claim: >-
      Public config fields used model types that were not exported from the package entrypoint.
    fix: >-
      Исправлено в `843e5c6`: `GithubConfig`, `HomebrewConfig`, the `PubSpec` alias surface, and `Pubspec` are available through the public entrypoint. Red-first evidence: the public API test initially failed to compile because the model constructors were not found.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/test
      line: 1
    claim: >-
      The package had no `test/` directory; `dart test` exited 65, while CI had format and test steps commented out and used non-fatal analysis.
    fix: >-
      Исправлено в `843e5c6`: five deterministic test files now provide 11 tests, and CI runs format verification, strict fatal analysis, and serial tests on current stable Dart. Initial red evidence included compile failure of the public API test and six behavioral failures; final result is `+11: All tests passed!`.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/publish_tools/bin/grinder_plus.dart
      line: 1
    claim: >-
      `grinder_plus` was an empty executable, README contained stale or copied descriptions, and dartdoc emitted an unresolved-reference warning from task-table markup.
    fix: >-
      Исправлено в `843e5c6`: the executable registers all publish-tool Grinder tasks and awaits `grind`; README/template dependency examples, spelling, task descriptions, and dartdoc-hostile markup were corrected. Final `dart doc` reports `Found 0 warnings and 0 errors` and tracked API documentation was regenerated.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/pubspec.yaml
      line: 8
    claim: >-
      Lower-bound dependency and SDK constraints allowed generator-incompatible versions, causing build_runner/json_serializable warnings.
    fix: >-
      Исправлено в `843e5c6`: SDK floor is `>=3.8.0 <4.0.0`, with json_annotation `^4.12.0`, build_runner `^2.17.1`, and json_serializable `^6.15.2`. Final `dart run build_runner build` exits 0 in 1s, writes 0 outputs, and emits no warnings.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: warning
    status: fixed
    location:
      path: products/publish_tools/pubspec.yaml
      line: 19
    claim: >-
      Runtime parsing depended on discontinued package `pubspec`, making every dependency resolution report discontinued-package noise.
    fix: >-
      Исправлено в `843e5c6`: parsing migrated to maintained `pubspec_parse`; a compatibility normalization layer preserves the simple string dependency shape already exposed to templates/meta JSON. Red-first evidence: `PublishToolsConfig.fromYamlStrings` did not exist; custom-config and dependency-shape tests now pass, and final `dart pub get` no longer reports discontinued packages.
diffRange: products/publish_tools:830553f697967cf479ce2ade0cb8cc286ea09e0f...843e5c69678534a2abdfa1e12d52ea25ce41ff89
candidateSha: 843e5c69678534a2abdfa1e12d52ea25ce41ff89
filesReviewed:
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/CHANGELOG.md
  - products/publish_tools/README.md
  - products/publish_tools/tool/README.md
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/lib/src/model/markdown_template.dart
  - products/publish_tools/lib/src/service/repository_service.dart
  - products/publish_tools/pubspec.yaml
  - products/publish_tools/pubspec.lock
  - products/publish_tools/test/github_config_test.dart
  - products/publish_tools/test/homebrew_config_test.dart
  - products/publish_tools/test/meta_test.dart
  - products/publish_tools/test/public_api_test.dart
  - products/publish_tools/test/publish_tools_config_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/test
  - products/publish_tools/doc/api
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/pubspec.yaml
---

# Code review: products/publish_tools fix verification

## Verdict: Approved (blockLevel: observation)

All ten open findings from `REVIEW-CODE-2026-12-15-15` are fixed in product commit `843e5c6 fix: restore publish tooling contracts`. No open code findings remain on candidate SHA `843e5c69678534a2abdfa1e12d52ea25ce41ff89`.

## Mechanical floor

- Red-first evidence was captured before source fixes: URL parsing retained newlines or threw on SCP syntax, bearer tokens serialized into JSON, documented Homebrew keys loaded as null, generated metadata was stale, public models failed to compile through the package entrypoint, and the pure config factory did not exist.
- Post-commit `dart format --output=none --set-exit-if-changed .` — exit 0, 0 changed.
- Post-commit `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- Post-commit `dart test --concurrency=1` — `+11: All tests passed!`, exit 0.
- Post-commit `dart run build_runner build` — exit 0 in 1s, `wrote 0 outputs`, no warnings.
- `dart doc` — exit 0, `Found 0 warnings and 0 errors`; tracked generated `doc/api` is synchronized with the public API.
- `dart pub get` — exit 0 and no discontinued-package notice.
- `dart pub outdated` — `Found no outdated packages`, exit 0.
- Post-commit `dart pub publish --dry-run` — `Package has 0 warnings and 2 hints`, exit 0.
- `git status --short` after commit — empty.

The two publish hints are the previously identified release-lineage facts: local version `0.1.0+15` is earlier than upstream-published `1.0.1+1` and is not an incremental continuation. They are not warnings and were deliberately not “fixed” by inventing a new package identity or version lineage.

## Axis A — structural correctness

Secret serialization, remote parsing, documented YAML keys, metadata generation, release-template literals, deletion failure propagation, and cross-platform git detection are corrected. Network/GitHub/Homebrew operations were not executed; only deterministic local logic was changed and tested.

## Axis B — DNA alignment

No product-local invariant file was found; invariant alignment remains skipped.

## Axis C — ecosystem fit

The public API now exports the types it exposes. Package identity/upstream ownership remains an explicit release decision outside this code-quality pass.

## Axis D — forward-only compliance

Token serialization was removed rather than shimmed. Documented snake_case YAML keys are canonical; legacy `optional*` keys remain only as input fallback, not as documented or serialized guidance.

## Axis E — agent clarity

The package now has executable deterministic coverage, strict CI gates, corrected operator docs, a working packaged Grinder entrypoint, and generated docs consistent with the exported API.

## Axis F — pragmatism

The fix deliberately avoids rewriting the network orchestration. It modernizes parsing and deterministic model behavior, applies small high-confidence local corrections to side-effecting paths, and does not perform any real git/GitHub/Homebrew/pub release operation.

## Axis G — blind spots

Coverage now exists for token redaction, URL forms, malformed remotes, Homebrew keys, metadata consistency, public exports, config parsing, custom config paths, and simple dependency-shape compatibility. Side-effecting release operations remain unsimulated by design.

## Axis H — breaking-point conclusion

No remarks remain. All product-owned gates are green with zero warnings. The only residual output is the pair of publish version-lineage hints caused by upstream ownership/history, not by the reviewed code state.

## Specification fit

The implementation now substantially fits its README-specified Grinder/config/metadata surface. The packaged command is no longer a no-op, documented configuration keys work, and documentation generation is clean.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Yes — updated | Corrected task descriptions, dependency examples, Homebrew keys, spelling, and dartdoc markup |
| CHANGELOG | Yes — updated | User-visible fixes recorded under `Unreleased` |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant introduced |
| Templates | Yes — updated | `tool/README.md` matches generated README guidance |
| Generated artifacts | Yes — updated | `lib/meta.dart` and tracked `doc/api` regenerated/synchronized |

## Questions for the author

No blocking questions. A separate ownership decision is still required before any future publish: whether this fork should continue the upstream `publish_tools` release lineage, remain unpublished, or be renamed. Nothing was pushed or published in this pass.
