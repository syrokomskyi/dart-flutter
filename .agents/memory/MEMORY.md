# Project Memory

Curated project context (RFC-0664). This file is versioned — daily logs in `daily/` are git-ignored.

## Current focus

- Fleet-wide major-version reset of all 32 active Dart/Flutter products completed and pushed to GitHub on 2026-12-16: most publishable 0.x package lines are now 1.0.0, already-1.x example/share artifacts are 2.0.0, and 34 changelogs were curated. `stacked_card_carousel` gained a verified web example scaffold; `fresher` gained hermetic CLI integration tests. Pub.dev publication remains a separate explicit decision.
- Control-plane remote is `git@github.com:syrokomskyi/dart-flutter.git`; do not add a remote merely for convenience. Branch protection was briefly enabled and then deliberately removed: publish through the simple explicit `HEAD:main` refspec after operator authorization and verify exact hash equality with `git ls-remote`.
- ADR-0006 is implemented: the control-plane trust boundary was bootstrapped and published through `11d6b4c`; hosted `CI` and `forge-policy` are green at the current published hygiene head `297174f`. GitHub branch protection was deliberately removed after evaluation: future changes use direct commits/direct pushes like product repositories, while the in-repo CI/policy gates still run.
- `docs/outbox/` is the standing cold-handoff queue for upstream Forge capability gaps. Open entries are OB-0001…OB-0009, including review/governance ID allocation, legacy review evidence migration, Windows evidence verifier defects, missing product-side `outbox.validate`, native roster README sync, business control-plane command topology, and implement-stamp lock residue. Entries close only after a released npm upgrade is installed and locally re-verified.
- Warpgogol documentation standard: ADR-0003 is `implemented` and archived; the spec is `accepted` at v0.3.3. `products/flutter_image_converter` is the reference instance; templates in `products/dart_flutter_fresher` are the source of truth. Documentation freshness before publishing is a documented LOCAL ritual — a CI projection gate was deliberately reverted by operator decision; do not reintroduce.
- Fleet-wide v0.3.3 README rollout is complete across the Fresher-maintained products and pushed. `flutter_image_converter`, `id_gen`, and `json_dart` also carry approved contract fixes synchronized back into template inputs. The rollout fleet is synchronized and CI-green; `dart_flutter_fresher` legitimately has no CI checks.
- Mass pub.dev republication, GitHub organization migration, Fresher core modification, automatic verification record, and package rename/import-path change remain deliberately deferred. Exception: `wfile 0.5.6` was published with explicit operator approval; `fresher` advanced its lockfile in `63f8e85`.
- `products/pure_dart_ui` is now on the GitHub 1.0.0 stabilization line as part of the fleet reset; pub.dev release is still pending. `dart_tiledmap` now allows `pure_dart_ui` `>=0.1.0 <2.0.0`; because hosted resolution still selects the old published line, pre-release consumer verification must use temporary local overrides. Before publishing consumers that re-export dependency APIs, re-audit whether those transitional wide ranges should be narrowed.

## Decisions in flight

- Whether products without fresher overlays enter the documentation-standard scope.
- Whether and when any further pub.dev releases beyond `wfile 0.5.6` should happen.

## Environment notes

- Direct business-control-plane mode: run Forge commands from `C:/projects/dart-flutter`; product repositories may change in parallel.
- Windows/Forge 11.6.1: do not use the old `C:\projects\forge-verifier-tmp` deny-delete `TMP`/`TEMP` workaround — its inherited deny-delete ACE makes the new behavioral NTFS attestation fail closed (`WIN32-VERIFIER-FS-UNSUPPORTED`). Narrow positive evidence without the override: direct verifierGit ancestry probe exit 0, ADR dry-run free of false `ADR-IMP-03/04`, and real `friction.add` write F-0046. Linux/WSL clean clones remain the high-trust gate environment.
- WSL verifier Node: system v22 is too old for Forge `>=24` engines; portable v24.14.0 lives at `~/.cache/forge-verify/node-v24.14.0-linux-x64/bin` — prepend to PATH for clean-clone gates.
