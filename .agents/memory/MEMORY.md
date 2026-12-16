# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Controlled PubDev fleet is public at full score: all 23 controlled publishable packages are 160/160 after wave 4. Wave 4 patch-published `fresher`, `datapipe`, `id_gen` `1.1.1` and `pure_dart_ui` `1.0.2`; already compliant packages were not republished.
- Publisher state: `/api/packages/<package>/publisher` returns `warpgogol.com` for the five documentation-wave packages, including `dart_company_lints` and `dart_tiledmap`; verify current API state rather than repeating stale transfer warnings.
- `dart_tiledmap` accepts SSH pushes but is anonymous-invisible on GitHub; repo/raw/badge/license/test links return 404 externally. This remains the public documentation-evidence gap.
- Controlled publication excludes upstream/foreign/non-package artifacts: `publish_tools` is `muayid.com`, `tiled` is `flame-engine.org`, `stacked_card_carousel` lacks upload rights, `tiled_workspace` is only a Melos root; `publish_to: none` artifacts are internal.
- Recompute the fleet dependency graph each wave (`wfile` depends on `json_dart`); verify unreleased closure through temporary overrides, remove them, and regenerate canonical hosted lockfiles only after real upstream publication. Never commit local overrides or path-source internal lock entries.
- Raised SDK floors can switch `dart format` style even in dependency-only waves; run the tracked-file format matrix before release commits. Formatting-only follow-ups do not require republication.
- Fresher templates in `products/dart_flutter_fresher` own the documentation standard. Branch-sensitive templates use the default-branch variable; prove generated output with `--no-changes`; published README evidence requires anonymous probing of repo/raw/badge/license links. Fresher 1.0.0 fixes F-0023, but post-generation fleet status audits remain mandatory.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; push explicit `HEAD:main` after authorization and verify exact hash equality with `git ls-remote`; do not add a convenience remote.
- ADR-0006 is implemented; CI/policy gates still run. `docs/outbox/` is the cold-handoff queue for upstream Forge gaps; entries close only after the released npm upgrade is installed and re-verified here.

## Decisions in flight

- Whether to make `syrokomskyi/dart_tiledmap` public or otherwise change documentation hosting so GitHub-backed README evidence resolves externally.
- Whether to mark `dart_company_lints` discontinued in PubDev Admin UI; its README already declares deprecation.
- Lifecycle of upstream/fork products (`stacked_card_carousel`, `publish_tools`, `tiled_dart`): obtain transfer/upload rights or permanently document them as non-owned forks.
- Whether non-publishable/internal or upstream products without Fresher overlays should enter the documentation-standard scope even though they are not PubDev release candidates.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround — its inherited deny-delete ACE makes the new behavioral NTFS attestation fail closed. Linux/WSL clean clones remain the high-trust gate environment.
- PubDev score endpoints are eventually consistent; trust detailed metrics only when packageVersion/taskStatus match the release. Local pana 0.23.19 is not usable as Windows release evidence (colon-path validation plus missing webpinfo); use Linux/WSL if pre-publication pana is mandatory.
- WSL verifier Node: system v22 is too old for Forge `>=24`; prepend `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` to PATH for clean-clone gates.
- Flutter 3.50's `flutter_test` pins `test_api`; Flutter packages should not carry an unused direct `test` dev dependency merely for symmetry.
