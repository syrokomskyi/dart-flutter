---
reviewId: REVIEW-CODE-2026-12-15-53
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: isolated-inline
  isolationFallback: policy-forbids-dispatch
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
candidateSha: 3b5e582807756985d914ab99d9730f66f6a5e299
observations:
  - id: OBS-H-1
    kind: finding
    axis: H
    severity: warning
    status: resolved
    location:
      path: scripts/sync-products-readme.mjs
    claim: >-
      The generated products table was emitted in a byte layout that Prettier rewrites: markdown
      tables get their cells padded to uniform width and HTML-comment blank lines normalized.
      Any `pnpm format` run or editor format-on-save would silently reshape the generated zone,
      breaking the byte-exact projection that `--check` verifies — the suite would go red with no
      input change to blame, a latent fracture at the very next step.
    fix: >-
      Emit the zone in Prettier's own canonical markdown layout (blank line after the opening
      comment, none between the ignore comment and the table, blank line before the closing
      marker) and protect the table node itself with a load-bearing `prettier-ignore` comment.
    resolution: >-
      Resolved in `03318aa`. Red-first evidence: a probe formatting the pre-fix README showed
      padded rows (`| [ai_gen](https://github.com/syrokomskyi/ai_gen)                    |` vs the
      emitted unpadded form). After the fix a full `prettier` pass over the README is byte-stable
      (`fmt == cur` probe true) and `--check` stays green; the README is additionally fully
      Prettier-clean as a side effect.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: scripts/sync-products-readme.mjs
    claim: >-
      The GitHub URL derivation silently fabricated nonsense links for any roster remote that is
      not hosted on github.com: an unmatched remote string was interpolated wholesale into a
      `https://github.com/` prefix, producing a plausible-looking but wrong public link while the
      ADR claims the URL is derived from the roster remote.
    fix: >-
      Fail loudly with a message naming the product when a remote matches neither the SSH nor the
      HTTPS github.com shape, consistent with the fail-fast ratchet design of the sync inputs.
    resolution: >-
      Resolved in `3b5e582`. Probe evidence: injecting `git@gitlab.com:syrokomskyi/wfile.git` into
      the roster makes the run exit 1 with `remote of wfile is not a github.com remote`; the file
      bytes stay unchanged in `--check` mode and the restored tree re-verifies synchronized.
---

# Code review: ADR-0005 roster-powered products table doc-sync

Diff scope: session commits `d853680..3b5e582` (file-set: `README.md`, `docs/explorations/fresher-powered-business-readme.md`, `docs/adrs/adr-0005-*`, `scripts/sync-products-readme.mjs`, `system/products-descriptions.yaml`, `test/products-readme.test.mjs`, `package.json`, `pnpm-lock.yaml`, `AGENTS.md`), reviewed at candidate `3b5e582807756985d914ab99d9730f66f6a5e299`.

## Verdict: approved (blockLevel: pass)

Two findings total, both resolved with probe evidence in the same review cycle; zero open entries.

## Mechanical floor

- `pnpm test` — pass (`Test Files 1 passed (1)`), includes the faithful-projection check required by AC-4.
- `pnpm exec forge adr.validate --id ADR-0005 --json` — pass, zero violations.
- `prettier --check` on the implementation files — pass; the repo-wide baseline is red on 113 pre-existing files (out of scope), and the README itself is now byte-stable under a full Prettier pass after OBS-H-1.

## Axis notes

- **A — Structural correctness:** fail-fast error paths with context throughout; no dead code; the single OBS-A-1 input-validation gap found and closed. Scripts in this repository carry no Compass blocks by convention (`scripts/clean.mjs`); the file instead carries the `// Implements ADR-0005` inline trace per the implement-flow fallback.
- **B — DNA alignment:** no invariants file — invariant alignment skipped (`paths.invariantsFile` binding is null).
- **C — Ecosystem fit:** `AGENTS.md` gained the generated-zone rule section; roster schema untouched (strict zod contract honored — descriptions live in a separate file precisely because of it).
- **D — Forward-only:** single rendering path, no shims, no dual formats.
- **E — Agent-facing clarity:** artifact names reveal intent; failure messages tell the operator exactly what to run.
- **F — Pragmatism:** one small script, one data file, one test; `yaml` devDependency justified (no stdlib YAML in Node, roster is nested YAML). No speculative generality — the `--check`/write split is the minimum useful surface.
- **G — Blind spots:** EOL style detected and preserved; empty-fleet and concurrent-run cases are degenerate-but-harmless for an operator ritual at this scale.
- **H — Fracture inference:** the OBS-H-1 prettier fracture was found by probing the formatter rather than assuming layout stability; AC evidence entries record real command output, not intentions.

## Spec compliance (spec: ADR-0005 Decision)

| Requirement | Status | Evidence |
| --- | --- | --- |
| Writes only inside the marker zone | Done | `synchronize()` splices strictly between the two marker strings |
| `warpgogol/products-descriptions@1` schema, ratchet on missing description | Done | schema guard plus probe: removed `wfile` entry → exit 1 naming the product |
| Only `status: active` roster products rendered | Done | `filter((p) => p.status === "active")` |
| URL derived from roster remote, not product id | Done | `tiled_dart` row links to `syrokomskyi/tiled.dart` |
| `--check` wired into `pnpm test` | Done | `test/products-readme.test.mjs` green in suite |
| Scope creep | None beyond review-cycle fixes | OBS-H-1/OBS-A-1 fixes are inside the decision's correctness intent |

## Questions for the author

None.

## Trust basis

This review ran `isolated-inline` with fallback `policy-forbids-dispatch`: the session's operating policy does not permit subagent dispatch without an explicit operator request, so no clean-context reviewer was spawned. Independence is correspondingly weaker than a dispatched review; the artifacts are small, mechanical, and probe-verified, but the operator may commission an independent re-review at any time — the diff surface is exactly the file-set listed above.
