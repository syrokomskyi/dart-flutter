# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- PubDev publication completed on 2026-12-16 for the controlled publishable fleet: 23/23 packages are public at `1.0.0`; 21 are under verified publisher `warpgogol.com`. First-time uploads `dart_company_lints` and `dart_tiledmap` are public but still unverified because PubDev requires a browser-session Admin UI transfer to `warpgogol.com`; do not represent that transfer as complete until the API publisher changes.
- Controlled publication scope excludes upstream/foreign or non-package artifacts: `publish_tools` is owned on PubDev by `muayid.com`, `tiled` by `flame-engine.org`, `stacked_card_carousel` is an upstream/unverified package without confirmed upload rights, and `tiled_workspace` is only a Melos root. `publish_to: none` products/examples are internal artifacts.
- Fleet-wide major-version reset was completed and pushed before publication: publishable 0.x lines became 1.0.0, already-1.x example/share artifacts 2.0.0, 34 changelogs were curated, `stacked_card_carousel` gained a web example scaffold, and `fresher` gained hermetic CLI tests. Fresher 1.0.0 also fixes the lockfile-deletion defect tracked as F-0023, but post-generation git-status audits remain mandatory.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; do not add a remote merely for convenience. Branch protection was deliberately removed: publish through the explicit `HEAD:main` refspec after operator authorization and verify exact hash equality with `git ls-remote`.
- ADR-0006 is implemented and the in-repo CI/policy gates still run. `docs/outbox/` remains the standing cold-handoff queue for upstream Forge capability gaps; entries close only after a released npm upgrade is installed and locally re-verified.
- Warpgogol documentation standard: ADR-0003 is implemented; templates in `products/dart_flutter_fresher` are the source of truth. Documentation freshness before publishing is a documented local ritual, not a CI gate.

## Decisions in flight

- Manual PubDev Admin transfer of `dart_company_lints` and `dart_tiledmap` to `warpgogol.com`; optionally mark `dart_company_lints` discontinued there because its README declares deprecation.
- Lifecycle of upstream/fork products (`stacked_card_carousel`, `publish_tools`, `tiled_dart`): obtain transfer/upload rights or permanently document them as non-owned forks.
- Whether products without Fresher overlays enter the documentation-standard scope.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround — its inherited deny-delete ACE makes the new behavioral NTFS attestation fail closed. Linux/WSL clean clones remain the high-trust gate environment.
- WSL verifier Node: system v22 is too old for Forge `>=24` engines; portable v24.14.0 lives at `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` — prepend to PATH for clean-clone gates.
