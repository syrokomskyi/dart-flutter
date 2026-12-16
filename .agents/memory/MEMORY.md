# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- The 2026-12-16 fleet remediation is implemented locally: the ADR-0007 lifecycle catalog and README projection; exact commit provenance for all 23 current controlled PubDev releases; Uni Color web/Wasm decoupling; explicit fresh dependency constraints; synchronized GitHub presentation metadata; and the local fleet verification harness.
- No PubDev publication is authorized in this remediation. `system/products-releases.generated.yaml` proves the currently published archives, not later unpublished local commits. After any future publication, refresh it with `node scripts/sync-products-releases.mjs`; use `--check` for offline validation.
- The controlled PubDev fleet was 23/23 at 160/160 after wave 4, with publisher `warpgogol.com` verified at that time. PubDev state is volatile — re-query the API before relying on it.
- `scripts/fleet-verify.mjs` is local-only: `static` offline invariants run in root tests; `presentation` is an explicit online public-GitHub audit; `deep` lanes run in disposable product copies with temporary internal dependency overrides. Do not move these lanes into GitHub Actions without operator direction.
- The Uni Color family passes baseline, lower-deps, coverage, and Wasm lanes in the local closure. The `uni_color_model` Wasm decoupling is unpublished, so family verification must use local overrides rather than hosted resolution.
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
