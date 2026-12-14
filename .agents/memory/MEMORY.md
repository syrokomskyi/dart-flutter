# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Warpgogol documentation standard: ADR-0003 `implemented` and archived; the spec was amended to v0.2.0 on 2026-12-14 (unified signature `[warpgogol®](https://warpgogol.com) · open engineering`, captioned single-line blockquote prompts, per-package concrete recipe MUST — decisions D-018/D-019). Spec remains `vendored`.
- `products/flutter_image_converter` is the compliant reference instance; templates in `products/dart_flutter_fresher` are the single source of truth. Documentation freshness before publishing is a documented LOCAL ritual (`Before publishing a package` in the dart_flutter_fresher README) — a CI projection gate was implemented and deliberately reverted by operator decision; do not reintroduce.
- NEXT WORKSTREAM: fleet-wide rollout, handed off at `docs/handoffs/handoff-2026-12-14-session-fleet-readme-standardization.md`. Key discovery: all overlays except flutter_image_converter use the legacy partial format (`description.md`/`root_sections.md`/`todo_list.md`) which the new template does not consume — rollout is per-product migration, not mere regeneration. Entry point: `json_dart`.
- Deliberately deferred by operator constraint (still NOT done): pub.dev publication, GitHub organization migration, Fresher core modification, automatic verification record, package rename/import-path change.
- `products/pure_dart_ui` 0.2.0 is implemented and verified as a Flutter 3.50.3 foundation-slice mirror; advisory review round 2 approved it, but human acceptance and pub.dev release are still pending. `master` is ahead of `origin/master` by `2c5b8fd` (license/capability attribution); `34ee79a` was already pushed by the parallel fleet README rollout. Before any 0.2.0 publication, update consumers deliberately: `dart_tiledmap` currently constrains `pure_dart_ui` to `^0.1.0`, which does not cover 0.2.0.
- Unpushed product commits as of 2026-12-14 session end: dart_flutter_fresher `90ed024` (pure_dart_ui capability/license attribution inputs) and pure_dart_ui `2c5b8fd` (license/capability attribution). Earlier fleet README rollout commits were pushed by the parallel session.

## Decisions in flight

- Whether and when spec `warpgogol-readme-standard` transitions from `vendored` to accepted/integrated status.
- Whether products without fresher overlays (12 of them — see handoff inventory) enter the rollout scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may be ahead of their remotes and may change in parallel.
- Windows: evidence-verified Forge commands can false-positive with `EVIDENCE-REFUSED` — see AGENTS.md section «Forge evidence verifier on Windows» for the diagnosis recipe and the NTFS deny-delete workaround.
