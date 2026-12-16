# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Controlled PubDev fleet is public. Dependency wave 2 published 22 changed packages at `1.0.1`/`1.1.0` (`title_widget` stayed `1.0.0`). Documentation wave 3 patch-published five Fresher-remediated packages: `dart_company_lints 1.0.2`; `dart_tiledmap`, `uni_color_model`, `uni_color_palette`, `uni_color_name 1.1.1`.
- Publisher state has changed since the first publication wave: `/api/packages/<package>/publisher` now returns `warpgogol.com` for all five documentation-wave packages, including `dart_company_lints` and `dart_tiledmap`. Verify current API state; do not repeat stale transfer warnings.
- `dart_tiledmap` still accepts SSH pushes but is anonymous-invisible on GitHub: repo page, raw mark, CI badge, license, and test links return 404 to external visitors. This is the remaining public documentation-evidence gap.
- Controlled publication scope excludes upstream/foreign or non-package artifacts: `publish_tools` is owned on PubDev by `muayid.com`, `tiled` by `flame-engine.org`, `stacked_card_carousel` lacks confirmed upload rights, and `tiled_workspace` is only a Melos root. `publish_to: none` products/examples are internal artifacts.
- Fleet release cascades must recompute the dependency graph each wave (`wfile` depends on `json_dart`), verify unreleased closure through temporary overrides, then remove overrides and regenerate canonical hosted lockfiles only after upstream tiers are really published. Never commit local overrides or path-source internal lock entries.
- Raised SDK floors can switch `dart format` style even in dependency-only waves; run the tracked-file format matrix before release commits. Formatting-only follow-ups do not require republication.
- Fresher templates in `products/dart_flutter_fresher` are the documentation-standard source of truth. Branch-sensitive templates must use the default-branch variable, generated output must be proven with `--no-changes`, and published README evidence requires anonymous probing of repository/raw/badge/license links. Fresher 1.0.0 fixes F-0023, but post-generation fleet git-status audits remain mandatory.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; do not add a remote merely for convenience. Branch protection was deliberately removed: push explicit `HEAD:main` after operator authorization and verify exact hash equality with `git ls-remote`.
- ADR-0006 is implemented; CI/policy gates still run. `docs/outbox/` is the cold-handoff queue for upstream Forge gaps; entries close only after the released npm upgrade is installed and re-verified here.

## Decisions in flight

- Whether to make `syrokomskyi/dart_tiledmap` public or otherwise change documentation hosting so GitHub-backed README evidence resolves externally.
- Whether to mark `dart_company_lints` discontinued in PubDev Admin UI; its README already declares deprecation.
- Lifecycle of upstream/fork products (`stacked_card_carousel`, `publish_tools`, `tiled_dart`): obtain transfer/upload rights or permanently document them as non-owned forks.
- Whether non-publishable/internal or upstream products without Fresher overlays should enter the documentation-standard scope even though they are not PubDev release candidates.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround — its inherited deny-delete ACE makes the new behavioral NTFS attestation fail closed. Linux/WSL clean clones remain the high-trust gate environment.
- WSL verifier Node: system v22 is too old for Forge `>=24`; prepend `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` to PATH for clean-clone gates.
- Flutter 3.50's `flutter_test` pins `test_api`; Flutter packages should not carry an unused direct `test` dev dependency merely for symmetry.
