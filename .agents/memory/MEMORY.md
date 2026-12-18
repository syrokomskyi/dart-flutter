# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- The 2026-12-18 fleet investment and release round is complete: all five exploration directions were implemented, the seven forward versions were published on PubDev, 23/23 controlled releases are ledger-proven and tag-proven, curated GitHub Releases exist for the seven new versions, `publish_tools` PR #2 is open, and `tiled_dart` PR #104 is merged upstream.
- `system/products-releases.generated.yaml` proves the latest controlled PubDev release of every controlled product; refresh it after future publications with `node scripts/sync-products-releases.mjs` and use `--check` offline. The 2026-12-18 published forward line is `dart_tiledmap@1.2.0`, `domain_available@1.1.1`, `flutter_image_converter@1.1.0`, `id_gen@1.1.3`, `pure_dart_ui@1.1.0`, `thematic_images@1.2.0`, `uni_color_model@1.3.0`.
- Before the 2026-12-18 forward wave, the controlled PubDev fleet was verified 23/23 at 160/160 with publisher `warpgogol.com`. The seven versions are exact-uploaded, but their analysis/scorecards are eventually consistent — re-query exact `packageVersion`/`taskStatus` before relying on them.
- `scripts/fleet-verify.mjs` is local-only: `static` offline invariants run in root tests; `presentation` is an explicit online public-GitHub audit; `deep` lanes run in disposable copies with temporary internal dependency overrides. Hermetic lanes exclude product-declared `network` tags; curated Wasm probes execute on the VM before compilation. Do not broaden coverage/Wasm policy or move lanes into GitHub Actions without operator direction.
- F-0072 is addressed: failing `lower-deps` lanes emit schema-tagged diagnostics with the shortest failing chain, direct lower-bound changes since the latest proven release commit, and `legacy-debt`/`candidate-regression`/`inconclusive` classification.
- `suites/` is a non-published pure-Dart executable composition harness; ADR-0011 accepts its initial non-exhaustive seams. `thematic_images` now has a deterministic procedural CC0 dataset contract, not pixel-stable compatibility with the old unprovenanced corpus.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; push explicit `HEAD:main` after authorization and verify exact hash equality with `git ls-remote`. Do not add a convenience remote.

## Decisions in flight

- Whether PubDev analysis convergence requires downstream presentation-only patch releases for `uni_color_palette`/`uni_color_name`; solver constraints already accept `uni_color_model` 1.3.0, so do not assume constraint patches are needed.
- Whether to mark `dart_company_lints` discontinued in the PubDev Admin UI; its README and pubspec already declare deprecation.
- Maintainer follow-through for `publish_tools` PR #2; schedule split `tiled_dart` upstream follow-ups and the strategic `stacked_card_carousel` path; see `docs/portfolio/upstream-residuals.md`.
- Whether a separate Flutter-bound composition harness is needed for Flutter-only products, or suites should remain pure-Dart initial seams until consumer demand appears.
- Whether non-publishable/internal or upstream products without Fresher overlays should enter the documentation-standard scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround. Linux/WSL clean clones remain the high-trust gate environment.
- PubDev score endpoints are eventually consistent; trust detailed metrics only when packageVersion/taskStatus match the release. Local pana 0.23.19 is not usable as Windows release evidence.
- WSL verifier Node: prepend `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` to PATH for clean-clone gates.
- Flutter 3.50's `flutter_test` pins `test_api`; Flutter packages should not carry an unused direct `test` dev dependency merely for symmetry.
