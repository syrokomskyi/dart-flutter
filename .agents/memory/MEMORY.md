# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Warpgogol README Standard: ADR-0003 is `accepted` (reviewer `human:signmotion`, commit `7af42c2`); spec `warpgogol-readme-standard` remains `vendored`.
- A parallel implementation queue exists at `docs/queues/session-20261213-2241.yaml`; treat implementation state as potentially live and re-read it before acting.
- At this session close, parallel work was visible through control-plane commits `2523fca..7af42c2`, live README-template edits in `products/dart_flutter_fresher`, and dirty trees across most of the product fleet; treat fleet state as actively changing and do not overwrite foreign edits.
- Continuation context is in `docs/handoffs/handoff-2026-12-13-session-warpgogol-readme-standard.md`.

## Decisions in flight

- Whether and when spec `warpgogol-readme-standard` transitions from `vendored` to accepted/integrated status.
- Before implementation or resume, reconcile the spec with foreign/parallel `flutter_image_converter` commits `4d81d53` and `303cddb` plus any newer control-plane/product commits.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may be ahead of their remotes and may change in parallel.
