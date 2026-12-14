# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Warpgogol documentation standard: ADR-0003 `implemented` and archived; the spec is `accepted` at v0.3.2. The v0.3.x line includes agent-first fenced prompts with acceptance criteria, API fingerprint, self-contained deterministic setup, compact/member conversion-reference split, contracts/limits, and the orange Engineering Mark replacing the middle dot as the signature separator in README and diagram brand lines.
- `products/flutter_image_converter` is the v0.3.x reference instance; templates in `products/dart_flutter_fresher` are the single source of truth. GitHub is pushed through flutter_image_converter `3d0ea85` and dart_flutter_fresher `a6bdabe`. Documentation freshness before publishing is a documented LOCAL ritual (`Before publishing a package` in the dart_flutter_fresher README) — a CI projection gate was implemented and deliberately reverted by operator decision; do not reintroduce.
- Fleet-wide v0.2.0 README rollout completed across 18 maintained products on 2026-12-14. The open rollout question is now v0.3.x: the composition is proven in flutter_image_converter but has not been rolled out to the fleet.
- Deliberately deferred by operator constraint (still NOT done): pub.dev publication, GitHub organization migration, Fresher core modification, automatic verification record, package rename/import-path change.
- `products/pure_dart_ui` 0.2.0 is implemented and verified as a Flutter 3.50.3 foundation-slice mirror; advisory review round 2 approved it, but human acceptance and pub.dev release are still pending. `master` is ahead of `origin/master` by `2c5b8fd` (license/capability attribution); `34ee79a` was already pushed by the parallel fleet README rollout. Before any 0.2.0 publication, update consumers deliberately: `dart_tiledmap` currently constrains `pure_dart_ui` to `^0.1.0`, which does not cover 0.2.0.
- Push-state note: dart_flutter_fresher `90ed024` and the README pilot commits through `a6bdabe` are now pushed. Check pure_dart_ui separately before any release because parallel sessions may change its push/acceptance state.

## Decisions in flight

- Whether and when the v0.3.x README composition rolls out beyond the flutter_image_converter pilot.
- Whether products without fresher overlays (12 of them — see handoff inventory) enter the rollout scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may be ahead of their remotes and may change in parallel.
- Windows: evidence-verified Forge commands can false-positive with `EVIDENCE-REFUSED` — see AGENTS.md section «Forge evidence verifier on Windows» for the diagnosis recipe and the NTFS deny-delete workaround.
