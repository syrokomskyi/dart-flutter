# Handoff: fleet-wide Warpgogol README standardization rollout

Date: 2026-12-14
Previous session: `docs/sessions/2026-12-13-22-41-00-7f9870.md` (ADR-0003 implementation + stamp), plus the post-retro amendment work described below.

## Mission for the next session

Roll out the Warpgogol README/documentation standard (ADR-0003, spec `warpgogol-readme-standard` v0.2.0) across the Dart/Flutter product fleet, replicating what was done for the reference implementation `flutter_image_converter`.

## Suggested skills

- No heavyweight governance pipeline is required for the rollout itself — the operator directive exists and ADR-0003 is `implemented`. Work in ROUTINE mode per product.
- `/fo-review` — optional spot-check after the first migrated product, before replicating the pattern to the rest.
- `/fo-session-retro` — mandatory at session end.
- Read `AGENTS.md` sections «Fleet verification harness pitfalls», «Forge evidence verifier on Windows», «Scripting against forge CLI output», «Cross-product implementation baselines», «Dart/Flutter documentation standard» BEFORE starting — they are dense, hard-won operational constraints.

## References (read these, do not re-derive)

- `docs/adrs/archive/implemented/adr-0003-adopt-the-warpgogol-open-engineering-documentation-standard-for-the-dart-and-flutter-fleet.md` — governing ADR (implemented, stamped).
- `docs/specs/warpgogol-readme-standard/README.md` — the normative standard, v0.2.0. Key sections: 6.2 signature, 8.1 prompts, 14 fixed attribution/signature. Decisions D-018/D-019 in `forge-spec.yaml` record the 2026-12-14 amendments.
- `products/flutter_image_converter/README.md` — the reference instance of a compliant README.
- `products/dart_flutter_fresher/flutter/flutter_image_converter/+/+README.md/` — the reference overlay in the NEW partial format (model to replicate per product).
- `.agents/memory/MEMORY.md` + `.agents/memory/daily/2026-12-14.md` — project memory; read at session start.
- `system/products.yaml` — the fleet roster (operator pruned it 2026-12-14; trust it over stale notes).

## Current state

### Governance/business root (`C:\projects\dart-flutter`, no remote — local only)

- Clean tree. ADR-0003 archived; spec v0.2.0 with rehashed integrity; all retro artifacts committed through `bc9fb19`.

### `products/dart_flutter_fresher` (templates repo, remote syrokomskyi/dart_flutter_fresher)

- Clean tree. Unpushed: `b1c911f` (gate added) + `3e288c8` (gate removed, ritual documented) — net effect vs remote: only the README «Before publishing a package» section is new; the CI template is byte-identical to remote. Pushed earlier: `2bc64ae` (signature + prompts amendment).
- Template structure: generic root templates in `+/` (NEW standard format, includes unified signature `[warpgogol®](https://warpgogol.com) · open engineering` on lines 1 and 48 of `+/README.md`); SDK-level overlays `dart/+/`, `flutter/+/`; per-product overlays `<sdk>/<product>/+/`.
- **Legacy-format overlays**: every product overlay EXCEPT `flutter/flutter_image_converter` still uses the OLD partial names (`description.md`, `root_sections.md`, `todo_list.md`) which the new template does not consume. They need per-product migration, not mere regeneration.

### `products/flutter_image_converter` (reference product, remote syrokomskyi/flutter_image_converter)

- Clean tree. Unpushed: `27585df` + `8ad3c20` — net effect vs remote: zero (gate added then removed; workflow byte-identical). Pushed earlier: `2c1fcea` (regenerated README with new signature/prompts).
- Fully standard-compliant; 25 tests pass; CI has no docs gate by design (local ritual instead).

### Fleet inventory

- Products with fresher overlays (rollout scope): dart: animation_tools, astronomical_measurements, datapipe, domain_aim, domain_available, domain_price, fresher, id_gen, json_dart, pure_dart_ui, replace_palette, thematic_images, thematic_names, wfile — flutter: cross_file_manager, magic_draw, title_widget (flutter_image_converter done).
- Products present in `products/` with NO overlay (out of fresher scope today — onboarding is a separate operator decision): ai_gen, base_server, dart_company_lints, dart_helpers, dart_tiledmap, flutter_grpc_demo, flutter_helpers, publish_tools, stacked_card_carousel, tiled_dart, uni_color_model, uni_color_name. Do not improvise onboarding; surface as a question if the operator wants them covered.

## System State Transition

**Before:** ADR-0003 implemented with the reference product compliant; signature `[**warpgogol.**]` in two inconsistent forms; prompts as fenced code blocks without captions; no defined mechanism for documentation freshness at publish time.

**Change:** Operator decisions amended the standard to v0.2.0: unified signature `[warpgogol®](https://warpgogol.com) · open engineering` (both header and footer); prompts became single-line blockquotes with purpose captions (fenced blocks cannot soft-wrap on GitHub); concrete recipe prompts are per-package authored (D-019). A CI projection gate was designed, implemented, then deliberately reverted at operator request in favor of a documented local pre-publish ritual (`products/dart_flutter_fresher/README.md` «Before publishing a package»). Templates and reference product regenerated, validated, committed; first batch pushed.

**After:** The standard, templates, and reference product are consistent at v0.2.0. The remaining fleet is unmigrated; old overlays are format-incompatible. Freshness before publishing is maintainer discipline documented in the templates repo README — no CI enforcement exists anywhere.

## Resulting Architecture

No diagram: this session did not change system structure — the generation pipeline (templates → fresher → product) is unchanged; only template content and process documentation moved.

## Unclosed items

- { item: push dart_flutter_fresher (`b1c911f`, `3e288c8`) and flutter_image_converter (`27585df`, `8ad3c20`) — net-neutral content but should go out for clone parity, state: unclosed }
- { item: migrate remaining 17 overlay products to the new README standard, state: unclosed }
- { item: decide whether/how overlay-less products enter the fresher scope, state: unclosed — operator decision required, do not assume }
- { item: spec `warpgogol-readme-standard` transition vendored → accepted/integrated, state: unclosed — operator decision }
- { item: verify that a legacy-overlay regeneration is non-destructive before overwriting real product READMEs (old partials are ignored by the new template — confirm whether stale overlay files should be deleted or ported), state: unclosed — establish with the FIRST product and encode the pattern }
- { item: pub.dev publication of any package, state: closed — deliberately out of scope by operator constraint }

## Continuation entry point

Start here: pick the first migration candidate (suggested: `json_dart` — small, pure Dart, overlay exists) and:

1. Read its current product README, pubspec, and overlay files.
2. Author the new-format overlay partials copying the structure of `products/dart_flutter_fresher/flutter/flutter_image_converter/+/+README.md/` — with a package-specific concrete recipe prompt (D-019) and real usage examples.
3. Remove or port legacy partials after verifying how fresher treats files it no longer consumes (check `products/fresher/lib/src` conflict-resolution behavior first; do not assume).
4. Regenerate: `cd products/dart_flutter_fresher && dart ../fresher/bin/fresher.dart --projects <id> --no-upgrade --no-git-logs .` (direct dart invocation works; compiled exe unnecessary).
5. Verify: faithful-projection re-run with `--no-changes`; product `dart format`/`analyze`/tests per AGENTS.md pitfalls (explicit `cd` in every command; serial `dart test` where `dart_test.yaml` requires it; probe `dart:ui` binding before choosing dart vs flutter test runner).
6. Commit product + templates separately; push templates BEFORE products when both change.

## Next steps

1. Establish the migration pattern with one product end-to-end (see entry point) and have it reviewed before replication.
2. Replicate across the remaining dart-overlay products, then flutter-overlay products; commit per product, push in small batches.
3. Surface the overlay-less product question and the spec-status question to the operator at a natural checkpoint — do not improvise either.
4. If any product's verification fails for pre-existing reasons unrelated to the migration, record precisely, do not fix opportunistically — report instead (fleet hygiene is actively changing underneath; see AGENTS.md pitfalls).

## Memory layer pointer

Read `.agents/memory/MEMORY.md` first, then `.agents/memory/daily/2026-12-14.md` and the current day's file if present. AGENTS.md custom sections carry the operational pitfalls — they are mandatory reading, not optional context.

```yaml
state:
  goal: Roll out the Warpgogol README standard v0.2.0 across the Dart/Flutter fleet via dart_flutter_fresher overlay migration
  constraints:
    - no pub.dev publication, no fleet mass-publish, no GitHub organization migration
    - no Fresher core modification, no package rename or import-path changes
    - templates are the single source of truth — never hand-edit generated product files
    - concrete recipe prompt must be package-specific per product (spec D-019)
    - commit per product; templates pushed before products; never commit foreign/parallel edits
    - communication with operator in formal Russian; documentation in English
  branch: master (products), main (business root)
  worktree: none — primary checkouts, direct mode
  dirtyPaths: []
  openGates: []
  verified:
    - flutter_image_converter is a faithful fresher projection (--no-changes re-run empty)
    - spec.validate passes at v0.2.0 with rehashed integrity
    - generated workflow YAML valid; template and product CI byte-identical to pre-gate state
    - legacy overlays use incompatible partial names (json_dart inspected: description.md/root_sections.md/todo_list.md)
    - direct dart fresher invocation works in this environment (compiled exe unnecessary)
  changed:
    - docs/specs/warpgogol-readme-standard/* v0.2.0 (business root, committed)
    - dart_flutter_fresher templates + README ritual (committed, 2 unpushed)
    - flutter_image_converter README + workflow (committed, 2 unpushed net-zero)
  validation: { unit: not_run, e2e: not_run }
  rejected:
    - CI docs-projection gate — implemented, then deliberately reverted by operator decision; do not reintroduce
    - publishing automation (release workflow) — premature while publication itself is deferred
    - empty-link signature variant — operator clarified: plain [warpgogol®](https://warpgogol.com) · open engineering
  next:
    - migrate first product (json_dart suggested) end-to-end and review the pattern
    - replicate across 16 remaining overlay products in batches
    - push pending commits in both repos
    - surface overlay-less scope + spec status questions to operator
```
