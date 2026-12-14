# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Warpgogol documentation standard: ADR-0003 is `implemented` — stamped 2026-12-14T01:38Z against implementation commit `5d7a352`, stamp commit `92b7354`, archived at `docs/adrs/archive/implemented/`. Queue `docs/queues/session-20261213-2241.yaml` validated `pass` with `next: none`; the pipeline is closed.
- `products/flutter_image_converter` is the reference implementation (25 tests pass, `skills_lint` valid, two review rounds — second verdict approved). Template ownership lives in `products/dart_flutter_fresher`: change template inputs and re-apply Fresher, never hand-edit generated instances.
- Deliberately deferred by operator constraint (still NOT done): pub.dev publication, fleet-wide rollout, GitHub organization migration, Fresher core modification, automatic verification record, package rename/import-path change.
- Spec `warpgogol-readme-standard` remains `vendored`.

## Decisions in flight

- Whether and when spec `warpgogol-readme-standard` transitions from `vendored` to accepted/integrated status.
- Timing and scope of a fleet-wide documentation rollout beyond `flutter_image_converter`.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may be ahead of their remotes and may change in parallel.
- Windows: evidence-verified Forge commands can false-positive with `EVIDENCE-REFUSED` — see AGENTS.md section «Forge evidence verifier on Windows» for the diagnosis recipe and the NTFS deny-delete workaround.
