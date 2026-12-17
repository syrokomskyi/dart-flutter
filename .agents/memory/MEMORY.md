# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- The 2026-12-16 fleet remediation and release wave are complete: ADR-0007 lifecycle catalog/README projection, exact release provenance, Uni Color web/Wasm decoupling, explicit fresh dependency constraints, synchronized GitHub presentation metadata, and the local fleet verification harness.
- Published in the release wave: `wfile` 1.1.1; `uni_color_model` 1.2.0; `animation_tools` 1.1.1; `datapipe` and `id_gen` 1.1.2. Follow-up lower-deps patch releases published `cross_file_manager` 1.1.2 and `fresher` 1.1.3. `system/products-releases.generated.yaml` proves all 23 current controlled PubDev releases; refresh it after future publications with `node scripts/sync-products-releases.mjs` and use `--check` offline.
- The controlled PubDev fleet was verified 23/23 at 160/160 after the release wave and the lower-deps patch publications, with publisher `warpgogol.com`. PubDev state is volatile — re-query the API before relying on it.
- `scripts/fleet-verify.mjs` is local-only: `static` offline invariants run in root tests; `presentation` is an explicit online public-GitHub audit; `deep` lanes run in disposable product copies with temporary internal dependency overrides. Do not move these lanes into GitHub Actions without operator direction.
- F-0072 is addressed: failing `lower-deps` lanes now emit schema-tagged diagnostics (`warpgogol/fleet-verify-lower-deps-diagnostics@1`) with the shortest resolved failing chain, direct lower-bound changes since the latest proven release commit, and `legacy-debt`/`candidate-regression`/`inconclusive` classification.
- The Uni Color family passes baseline, lower-deps, coverage, and Wasm lanes in the local closure. The `uni_color_model` web/Wasm decoupling is now published; use local overrides only for later unreleased cross-product changes.
- `cross_file_manager` and `fresher` lower-deps debt is fixed and published by direct `platform: ^3.2.0` floors in `cross_file_manager` 1.1.2 and `fresher` 1.1.3; deep baseline/lower-deps pass.
- GitHub presentation is synchronized for 30 policy-covered public repositories. `thematic_images` remains operator-excluded; `base_server` is nonpublic; `dart_tiledmap` is public now — the older invisibility note is obsolete.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; push explicit `HEAD:main` after authorization and verify exact hash equality with `git ls-remote`. Do not add a convenience remote.

## Decisions in flight

- Whether to mark `dart_company_lints` discontinued in the PubDev Admin UI; its README and pubspec already declare deprecation.
- Long-term upstream contribution or transfer posture for `publish_tools`, `stacked_card_carousel`, and `tiled_dart`. ADR-0007 classifies them as upstream/fork experimental; it does not execute the contribution decision.
- Whether non-publishable/internal or upstream products without Fresher overlays should enter the documentation-standard scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround. Linux/WSL clean clones remain the high-trust gate environment.
- PubDev score endpoints are eventually consistent; trust detailed metrics only when packageVersion/taskStatus match the release. Local pana 0.23.19 is not usable as Windows release evidence.
- WSL verifier Node: prepend `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` to PATH for clean-clone gates.
- Flutter 3.50's `flutter_test` pins `test_api`; Flutter packages should not carry an unused direct `test` dev dependency merely for symmetry.
