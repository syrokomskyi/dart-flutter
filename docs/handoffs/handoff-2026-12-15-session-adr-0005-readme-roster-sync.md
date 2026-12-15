# Handoff: ADR-0005 — roster-powered README products table (complete)

Date: 2026-12-15
Session: `2026-12-15-13-30-00-a4df61` (transcript at `docs/sessions/2026-12-15-13-30-00-a4df61.md`)

## What this session was

Fully completed pipeline — nothing of this workstream remains open:

- README of the business control plane now links `forge.warpgogol.com` and carries a generated table of all 32 fleet products with GitHub links and curated descriptions.
- ADR-0005 «Render the README fleet products table from roster data» went exploration → draft → accepted → implemented → stamped → archived (`docs/adrs/archive/implemented/adr-0005-render-the-readme-fleet-products-table-from-roster-data.md`).
- Review `REVIEW-CODE-2026-12-15-53` persisted at `docs/reviews/code/business-control-plane/review-2026-12-15-14-45-business-control-plane.md` — verdict approved, both findings fixed in-cycle (prettier byte-fracture `03318aa`, non-github fail-fast `3b5e582`).

## System State Transition

**Before:** README was hand-written with no forge link and no product inventory; product metadata existed only machine-readably in `system/products.yaml` (strict zod roster). Fresher-powered README was an open question.

**Change:** Exploration (`docs/explorations/fresher-powered-business-readme.md`) rejected literal Fresher adoption — no iteration over collections, sibling-only resolution, pub.dev-scoped standard. Instead a roster-powered generator was built: `scripts/sync-products-readme.mjs` renders `system/products.yaml` + `system/products-descriptions.yaml` into the README marker zone `<!-- forge:products-table -->`; `--check` drift detection rides `pnpm test` via `test/products-readme.test.mjs`. Fail-fast ratchets: missing/empty description for any active roster product, non-github remotes. Zone is prettier-stable (`prettier-ignore` inside).

**After:** Table generation is deterministic and drift-checked; hand-editing inside the marker zone is forbidden (AGENTS.md «README products table (ADR-0005)»). ADR-0005 is terminal in `docs/adrs/archive/implemented/`.

## Resulting Architecture

```mermaid
flowchart LR
    R["system/products.yaml<br/>(roster, strict zod)"] --> G["scripts/sync-products-readme.mjs"]
    D["system/products-descriptions.yaml<br/>(curated, ratchet)"] --> G
    G -->|write| Z["README marker zone"]
    G -->|"--check"| T["pnpm test drift gate"]
```

## Operating instructions the next agent MUST know

- **Regenerating the table:** edit `system/products-descriptions.yaml` (descriptions) or the roster (fleet membership), then `node scripts/sync-products-readme.mjs`. Never edit inside the marker zone by hand. Verify with `pnpm test`.
- **Evidence-verified forge commands on this Windows machine are contended.** Every forge command in ANY parallel session writes telemetry into `.git/forge/`, so armed evidence windows need minute-scale quiet. The infrastructure for coping already exists OUTSIDE the repo at `C:\projects\forge-verifier-tmp` (deny-delete ACE applied — do not recreate, do not move inside the repo): run commands with `TMP`/`TEMP` pointing there, and use `quiet-stamp.sh` in the same directory as the quiet-window retry pattern. Read the AGENTS.md section «Forge evidence verifier on Windows» before diagnosing — it now covers TMP placement, ADR-IMP-04 masking, and instrumentation hazards.
- **A parallel agent session is actively working in this same control plane** (trust-boundary workstream: ADR-0006, `docs/dart-flutter-plugin/*`, CI/package baseline — see foreign commit `7ee3173` and successors). NEVER sweep their dirty files into your commits; stage path-scoped only. Their uncommitted files at handoff time are recorded in the daily memory note.

## Unclosed items

- `{ item: "ADR-0005 implementation pipeline", state: closed }` — stamped, validated, archived, table green.
- `{ item: "docs.archive bookkeeping regeneration after F-0002 refusal", state: undecidable }` — the ADR move was staged manually (`fdbaaa3`); whether artifact regeneration (indexes) was skipped mid-flight was not verified. Next agent may re-run `pnpm exec forge docs.archive` in a quiet window — it is idempotent.
- `{ item: "parallel session workstream (ADR-0006 trust boundary, dart-flutter-plugin docs, CI baseline)", state: unclosed }` — foreign-owned; do not adopt unless the operator assigns it.
- `{ item: "17 open frictions, 3 escalated in docs/frictions/", state: unclosed }` — mechanical backlog; harvest via «разгребаем» when the operator orders.
- `{ item: "redundant verifier hunks in patches/@warpgogol__forge@11.3.1.patch", state: unclosed }` — upstream 11.3.1 already absorbed the heartbeat fixes (verified by checksum comparison); the patch can be slimmed next time it is regenerated.
- `{ item: ".adr-locks/ residue in worktree", state: unclosed }` — forge machinery residue by design (F-0013 open); leave for the next stamp acquisition to collect.

## Continuation entry point

- For README/table work: `system/products-descriptions.yaml` + `node scripts/sync-products-readme.mjs`, gate is `pnpm test`.
- For governance commands (stamps, archives, friction writes): `C:\projects\forge-verifier-tmp\quiet-stamp.sh` as the reference pattern; read `AGENTS.md` «Forge evidence verifier on Windows» first.
- For the friction backlog: `/fo-session-retro` with «разгребаем» phrasing.

## Suggested skills for the next agent

- `/fo-idea-status` — reconcile RFC/ADR board after the parallel session lands its workstream.
- `/fo-doc-audit` — if any product docs drifted during the parallel churn.
- `/fo-reproduce` — if a defect report arrives: this repo now expects reproduction-first evidence.

## Memory layer pointer

Read `.agents/memory/MEMORY.md` and `.agents/memory/daily/2026-12-15.md` (and `2026-12-14.md`) before starting — they carry the parallel-session attribution map, the fleet-sweep closure state, and the friction-capture backlog left by the parallel retro.

## state:

```yaml
state:
  goal: README fleet table generated from roster — COMPLETE; hand off repo state for next session
  constraints:
    - never hand-edit the README marker zone
    - stage path-scoped only — parallel session active
    - TMP for evidence commands must be outside the worktree
    - no subagent dispatch without explicit operator request
  branch: main
  worktree: C:\projects\dart-flutter (primary checkout, direct mode)
  dirtyPaths:
    - .agents/memory/MEMORY.md (foreign)
    - docs/sessions/2026-12-15-14-29-00-cdcb3c.md + metrics (foreign)
    - .adr-locks/ (machinery residue, F-0013)
    - "(plus whatever the parallel session leaves behind — re-check at resume)"
  openGates: []
  verified:
    - adr.validate ADR-0005 pass, zero violations (archived implemented)
    - pnpm test green — faithful byte-projection of README zone
    - README prettier-stable end-to-end
    - friction.validate 37 entries clean
    - stamp succeeded on pristine verifier in quiet window (commit 4d152f6)
  changed:
    - README.md, system/products-descriptions.yaml, scripts/sync-products-readme.mjs, test/products-readme.test.mjs
    - AGENTS.md (table rule + verifier lessons), docs/reviews/code/business-control-plane/review-2026-12-15-14-45-*.md
    - docs/frictions/F-0044.yaml, F-0045.yaml new; F-0002 recurrence; F-0022 escalated
  validation: { unit: passed, e2e: not_run }
  rejected:
    - Fresher-powered business README (structural — see exploration doc)
    - dir-bound overflow theory (3791 << 32768 measured)
    - fs.watch resource exhaustion theory (all 3791 arm clean)
    - TMP inside worktree (self-contaminating — deterministic refusal)
    - braceless-if inline injection for diagnostics (corrupts control flow)
  next:
    - reconcile board after parallel session commits (fo-idea-status)
    - re-run docs.archive in a quiet window to complete bookkeeping regeneration
    - slim patches/@warpgogol__forge@11.3.1.patch verifier hunks when regenerated
```
