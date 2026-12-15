---
reviewId: REVIEW-CODE-2026-12-15-15
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: changes-requested
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/publish_tools/lib/src/model/github_config.dart
      line: 83
    claim: >-
      `GithubConfig.toJson()` deliberately inserts the resolved `bearerToken`, and `toString()` serializes that JSON. Because `PublishToolsConfig.toJson()` embeds this object, a GitHub personal access token from YAML or the environment can be copied into logs, templates, or diagnostics merely by stringifying configuration. This contradicts the README's secret-handling warning and is a security-relevant leak surface.
    fix: >-
      Never serialize resolved bearer tokens in diagnostic/config JSON. Keep parsing support for configured tokens, but remove the token field from `toJson` output and add regression coverage.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/publish_tools/lib/src/model/github_config.dart
      line: 497
    claim: >-
      Git remote parsing is non-portable and incorrect for common GitHub URLs. `fromUrl` shells out to the Unix `basename` executable, so Windows cannot parse a remote without Unix tools; SCP-style remotes such as `git@github.com:user/repo.git` are not parsed as user/repo by `Uri.parse(...).path.split('/')`. This repository's own origin uses that SCP-style form.
    fix: >-
      Parse HTTPS, SSH URI, and SCP-style GitHub remotes in pure Dart, strip a trailing `.git`, reject malformed input deliberately, and cover all three forms in tests.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/publish_tools/lib/src/model/homebrew_config.dart
      line: 611
    claim: >-
      Documented Homebrew YAML keys cannot configure the object. README documents `class_name`, `home_page`, `bin_src_file`, and `executable_name` semantics, and the JSON model uses those snake-case names, but `fromYamlMap` reads only `optionalClassName`, `optionalDescription`, `optionalHomePage`, `optionalBinSrc`, and `optionalExecutableName`, which users have no reason to write.
    fix: >-
      Read the documented snake_case keys, retaining the legacy `optional*` keys only as a fallback if compatibility is required, and add direct regression tests.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/publish_tools/lib/src/publish_tools_base.dart
      line: 303
    claim: >-
      Release automation contains definite correctness defects independent of network availability: the generated Homebrew formula asserts the hard-coded package name `obs_websocket`; `_clean` constructs `GrinderException` for a failed repository deletion but never throws it; the Formula directory is created non-idempotently; `.gitignore` is appended without a newline; overwrite markdown deletes the output file before rewriting it; and git detection depends on the non-Windows `which` executable.
    fix: >-
      Correct these local logic defects in place. Extracting a pure formula-template helper is acceptable where it makes the hard-coded-name regression executable without network or repository side effects.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/publish_tools/lib/meta.dart
      line: 17
    claim: >-
      The committed generated metadata is stale: it records `grinder: ^0.9.5` and `lints: ^3.0.0` while `pubspec.yaml` requires `^0.10.2` and `^6.1.0`. In addition, `_meta` embeds JSON in a single-quoted Dart string, so an apostrophe or interpolation-like content in package metadata can generate invalid or incorrect Dart, and it emits an outdated named library declaration.
    fix: >-
      Encode the nested JSON as a valid Dart string literal, emit the modern unnamed library declaration, regenerate/synchronize `lib/meta.dart`, and add a consistency regression test against `pubspec.yaml`.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/publish_tools/lib/publish_tools.dart
      line: 5
    claim: >-
      `PublishToolsConfig` is exported with public fields typed as `GithubConfig` and `HomebrewConfig`, but those model types themselves are not exported. Consumers cannot construct or inspect the public config API properly without reaching into `src`.
    fix: >-
      Export the public configuration model types from the package entrypoint.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/publish_tools/.github/workflows/dart.yml
      line: 23
    claim: >-
      There is no `test/` directory at all; `dart test --concurrency=1` exits 65 with `the default "test/" directory doesn't exist`. CI has both formatting and tests commented out, runs non-fatal analysis, and therefore cannot catch even deterministic model regressions.
    fix: >-
      Create a real deterministic unit-test suite, enable format and test steps in CI, and use fatal info/warning analysis locally and in CI.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/publish_tools/bin/grinder_plus.dart
      line: 1
    claim: >-
      `bin/grinder_plus.dart` is an empty `main`, so the packaged command exists but does nothing. README also contains copy/paste and usage inaccuracies (for example `pt-test` is described as generating API documentation, dependency examples use stale grinder constraints, and the pt-commit table uses square brackets that dartdoc treats as an unresolved documentation reference).
    fix: >-
      Either implement the executable as the advertised Grinder entrypoint or remove it; prefer implementation. Correct the operator-facing README inaccuracies.
  - id: OBS-E-3
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/publish_tools/pubspec.yaml
      line: 8
    claim: >-
      The checked-in dependency constraints are older than the lockfile-selected generator toolchain. `dart run build_runner build` resolves build_runner 2.17.1, json_serializable 6.15.2, and json_annotation 4.12.0, but warns that `json_annotation: ^4.8.1` permits incompatible versions and that the package language version `3.2.0` is below the generator-required `^3.8.0`. Code generation therefore emits warnings even when analysis and tests are clean.
    fix: >-
      Raise the SDK floor and direct dependency constraints to the lockfile-proven generator-compatible minimums, refresh the lockfile, and rerun generation until it completes without project-caused warnings.
  - id: OBS-E-4
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/publish_tools/pubspec.yaml
      line: 21
    claim: >-
      The direct runtime dependency `pubspec` is discontinued and `dart pub get` reports `1 package is discontinued` on every resolution. The replacement recommended by pub is `pubspec_parse`; continuing to carry the abandoned package makes routine dependency resolution permanently noisy and leaves parsing behavior unmaintained.
    fix: >-
      Migrate to `pubspec_parse`, preserve the existing simple string dependency shape in template/meta JSON where consumers already observe it, and regression-test both dependency serialization and custom `publish_tools` config-key handling.
diffRange: products/publish_tools:830553f697967cf479ce2ade0cb8cc286ea09e0f
candidateSha: 830553f697967cf479ce2ade0cb8cc286ea09e0f
filesReviewed:
  - products/publish_tools/README.md
  - products/publish_tools/CHANGELOG.md
  - products/publish_tools/pubspec.yaml
  - products/publish_tools/pubspec.lock
  - products/publish_tools/analysis_options.yaml
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/example/example.dart
  - products/publish_tools/tool/grind.dart
  - products/publish_tools/tool/README.md
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/publish_tools_config.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/lib/src/model/markdown_template.dart
  - products/publish_tools/lib/src/service/repository_service.dart
  - products/publish_tools/lib/src/util/ext.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/publish_tools/lib/publish_tools.dart
  - products/publish_tools/lib/meta.dart
  - products/publish_tools/lib/src/publish_tools_base.dart
  - products/publish_tools/lib/src/model/github_config.dart
  - products/publish_tools/lib/src/model/homebrew_config.dart
  - products/publish_tools/bin/grinder_plus.dart
  - products/publish_tools/test/github_config_test.dart
  - products/publish_tools/test/homebrew_config_test.dart
  - products/publish_tools/test/meta_test.dart
  - products/publish_tools/.github/workflows/dart.yml
  - products/publish_tools/README.md
  - products/publish_tools/CHANGELOG.md
---

# Code review: products/publish_tools

## Verdict: Changes requested (blockLevel: warning)

Format and strict analysis are clean, and publish dry-run reports zero warnings. That mechanical result is misleading: the package has no test directory, CI does not run tests or format, and semantic inspection reveals security, portability, configuration, generated-artifact, and release-automation defects. Publish dry-run additionally reports two informational hints because local version `0.1.0+15` is earlier than the already published upstream `1.0.1+1`; this is an ownership/release-lineage risk, not counted as a code finding in this pass.

## Mechanical floor

- `dart format --output=none --set-exit-if-changed .` — 0 changed, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — exit 65 because `test/` does not exist.
- `dart pub get` — exit 0, but reports `1 package is discontinued` because direct dependency `pubspec` is discontinued (OBS-E-4).
- `dart pub publish --dry-run` — `Package has 0 warnings and 2 hints`, exit 0.
- `dart run build_runner build --delete-conflicting-outputs` — exit 0 after a slow first AOT compilation, but emitted project-caused generator compatibility warnings recorded in OBS-E-3. The removed `--delete-conflicting-outputs` option warning is an invocation artifact, not a product defect.
- `dart doc` — exit 0, but initially emitted one unresolved-reference warning from README task-table markup; tracked `doc/api` output was also stale relative to the exported API.
- Git status before review — clean on `main` at candidate SHA.

## Axis A — structural correctness

OBS-A-1 through OBS-A-4 are warning-level because they concern secret leakage, cross-platform remote parsing, documented configuration that cannot work, and incorrect release side effects. OBS-A-5 is an observation because the stale metadata is generated state, but its generator can produce invalid Dart for realistic metadata.

## Axis B — DNA alignment

No product-local architecture-dna/invariant file was found. This axis is skipped rather than treated as a defect.

## Axis C — ecosystem fit

OBS-C-1. The package also has upstream/version-lineage drift: the repository remote is `syrokomskyi/publish_tools`, while package metadata and README badges still point at `faithoflifedev/publish_tools`. Because ownership intent is not established in the repository, this pass does not silently rewrite package identity.

## Axis D — forward-only compliance

No compatibility shim should preserve token serialization. For YAML keys, legacy `optional*` names can remain only as fallback while documented names become canonical.

## Axis E — agent clarity

OBS-E-1 and OBS-E-2. The repository currently teaches commands and examples that its own CI cannot validate, while one packaged executable is a no-op.

## Axis F — pragmatism

The correct pass is not a rewrite of the release orchestration. Deterministic model/config behavior should be unit-tested locally; network/GitHub/Homebrew side effects should receive only small high-confidence corrections.

## Axis G — blind spots

There is no executable coverage for URL parsing, token serialization, YAML keys, metadata consistency, model exports, or the executable entrypoint. CI would not run such coverage even if it existed.

## Axis H — breaking-point conclusion

Seven remarks remain at warning level and three at observation level. This is the first product in the current sweep whose mechanical green state is fundamentally unsupported by any test suite.

## Specification fit

The implementation only partially fits its README specification. The documented Grinder task surface exists, but key configuration and portability contracts are broken.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Managed-product operating model unchanged |
| README | Yes | Task descriptions, dependency examples, and configuration behavior need correction |
| CHANGELOG | Yes | User-visible behavior/security corrections need an Unreleased entry |
| Compass XML | No | Compass headers are not used here |
| architecture-dna.md | No | No new fleet invariant established |
| Templates | Yes | `tool/README.md` is the source template corresponding to README |
| Generated artifacts | Yes | `lib/meta.dart` must be synchronized |

## Questions for the author

No blocking questions for the local fix pass. The package ownership/version-lineage issue is intentionally left outside the code fix because changing publish identity or version lineage would be a release decision.
