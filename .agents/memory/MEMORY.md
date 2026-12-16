# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- PubDev 1.x fleet is live. Wave 1 published 23/23 controlled packages at `1.0.0`; wave 2 on 2026-12-16 republished the 22 changed controlled packages at `1.0.1`/`1.1.0` with maximum resolvable dependencies. `title_widget` stays `1.0.0` because its published artifact was already maximal. Internal hosted constraints now use the new `^1.x` line.
- `dart_company_lints` and `dart_tiledmap` are public but still unverified: PubDev requires a browser-session Admin UI transfer to `warpgogol.com`; never represent that transfer as complete until the API publisher changes.
- Controlled publication scope excludes upstream/foreign or non-package artifacts: `publish_tools` is owned on PubDev by `muayid.com`, `tiled` by `flame-engine.org`, `stacked_card_carousel` is an upstream/unverified package without confirmed upload rights, and `tiled_workspace` is only a Melos root. `publish_to: none` products/examples are internal artifacts.
- Fleet release cascades must recompute the dependency graph each wave (`wfile` depends on `json_dart`), verify unreleased closure through temporary overrides, then remove overrides and regenerate canonical hosted lockfiles only after upstream tiers are really published. Never commit local overrides or path-source internal lock entries.
- Raised SDK floors can switch `dart format` style even in dependency-only waves; run the tracked-file format matrix before release commits. Formatting-only follow-ups do not require republication.
- Fresher 1.0.0 fixes the lockfile-deletion defect F-0023, but post-generation fleet git-status audits remain mandatory. Fresher templates in `products/dart_flutter_fresher` are the documentation-standard source of truth.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; do not add a remote merely for convenience. Branch protection was deliberately removed: push explicit `HEAD:main` after operator authorization and verify exact hash equality with `git ls-remote`.
- ADR-0006 is implemented and the in-repo CI/policy gates still run. `docs/outbox/` remains the standing cold-handoff queue for upstream Forge capability gaps; entries close only after a released npm upgrade is installed and locally re-verified.

## Decisions in flight

- Manual PubDev Admin transfer of `dart_company_lints` and `dart_tiledmap` to `warpgogol.com`; optionally mark `dart_company_lints` discontinued there because its README declares deprecation.
- Lifecycle of upstream/fork products (`stacked_card_carousel`, `publish_tools`, `tiled_dart`): obtain transfer/upload rights or permanently document them as non-owned forks.
- Whether products without Fresher overlays enter the documentation-standard scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround — its inherited deny-delete ACE makes the new behavioral NTFS attestation fail closed. Linux/WSL clean clones remain the high-trust gate environment.
- WSL verifier Node: system v22 is too old for Forge `>=24` engines; portable v24.14.0 lives at `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` — prepend to PATH for clean-clone gates.
- Flutter 3.50's `flutter_test` pins `test_api`; Flutter packages should not carry an unused direct `test` dev dependency merely for symmetry.
