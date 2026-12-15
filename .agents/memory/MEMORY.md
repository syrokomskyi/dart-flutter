# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Fleet-wide Forge quality sweep of all 32 active Dart/Flutter products completed on 2026-12-15: each product has a canonical final approved review with zero open observations, and the 12 previously ahead product branches were pushed after explicit operator authorization. Package versions remained unchanged and changelog entries stay under `Unreleased`; pub.dev publication remains a separate explicit decision.
- The control-plane GitHub publication channel is `git@github.com:syrokomskyi/dart-flutter.git` branch `main`. The local checkout intentionally has no configured remote; for authorized pushes use the explicit URL plus `HEAD:main` refspec and verify exact hash equality with `git ls-remote` rather than editing git config merely to add a remote.
- Warpgogol documentation standard: ADR-0003 `implemented` and archived; the spec is `accepted` at v0.3.3. The v0.3.x line includes agent-first fenced prompts with acceptance criteria, API fingerprint, self-contained deterministic setup, compact/member conversion-reference split, contracts/limits, and the orange Engineering Mark replacing the middle dot as the signature separator in README and diagram brand lines.
- `products/flutter_image_converter` is the v0.3.x reference instance; templates in `products/dart_flutter_fresher` are the single source of truth. Documentation freshness before publishing is a documented LOCAL ritual (`Before publishing a package` in the dart_flutter_fresher README) — a CI projection gate was implemented and deliberately reverted by operator decision; do not reintroduce.
- Fleet-wide v0.3.3 README rollout is complete across the 18 Fresher-maintained products and pushed to GitHub. As of the repeated verification on 2026-12-15 all 19 rollout repositories were clean, `ahead=0/behind=0`, and GitHub Actions were green for the 18 product repos; `dart_flutter_fresher` has no CI checks. `flutter_image_converter` additionally carries the approved error-contract fix `1cff705` with template-input sync `050da3e`; `id_gen` carries the approved identifier-contract fix `d14bd57` with template-input sync `2c25e93`; `json_dart` carries the approved JSON string-contract fix `82e0730` with template-input sync `c60aa30`. The rollout fleet is synchronized and CI-green; at the 02:15 closure snapshot `publish_tools` contained active post-cutoff foreign work outside that fleet and was intentionally left untouched.
- Mass pub.dev republication, GitHub organization migration, Fresher core modification, automatic verification record, and package rename/import-path change remain deliberately deferred. Exception: `wfile 0.5.6` was published on 2026-12-15 with explicit operator approval to close the Linux root-led path defect; `fresher` repo lockfile was advanced to it in `63f8e85`.
- `products/pure_dart_ui` 0.2.0 is implemented and verified as a Flutter 3.50.3 foundation-slice mirror; advisory review round 2 approved it, but human acceptance and pub.dev release are still pending. Its `master` is now pushed through `48c3a33`. Before any 0.2.0 publication, update consumers deliberately: `dart_tiledmap` currently constrains `pure_dart_ui` to `^0.1.0`, which does not cover 0.2.0.

## Decisions in flight

- Whether products without fresher overlays (12 of them — see handoff inventory) enter the documentation-standard scope.
- Whether and when any further pub.dev releases beyond the exceptional `wfile 0.5.6` should happen.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may be ahead of their remotes and may change in parallel.
- Windows: evidence-verified Forge commands can false-positive with `EVIDENCE-REFUSED` — see AGENTS.md section «Forge evidence verifier on Windows» for the diagnosis recipe and the NTFS deny-delete workaround.
