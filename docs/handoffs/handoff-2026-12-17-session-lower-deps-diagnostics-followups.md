# Handoff: lower-deps diagnostics follow-ups

Date: 2026-12-17  
Session: `2026-12-17-01-00-00-4cf6cf` (transcript at `docs/sessions/2026-12-17-01-00-00-4cf6cf.md`)

## Purpose and scope

The operator asked for a cross-session handoff to resolve the remaining questions from the lower-deps diagnostics closeout. The next session should focus on the actionable closure items below, not reopen the completed implementation.

**Authority boundary:** this handoff does **not** authorize a GitHub push, PubDev publication, or any other external side effect. The push step below requires a fresh explicit operator authorization in the next session.

## What this session was

- The pre-existing lower-deps debt in `cross_file_manager` and `fresher` was fixed by direct `platform: ^3.2.0` floors, published as `cross_file_manager` 1.1.2 and `fresher` 1.1.3, and proven in `system/products-releases.generated.yaml`.
- F-0072 was implemented locally: failing `lower-deps` lanes now emit schema-tagged machine diagnostics (`warpgogol/fleet-verify-lower-deps-diagnostics@1`) instead of requiring manual dependency-chain archaeology.
- The implementation and session-end bookkeeping are committed locally. At handoff authorship they formed three control-plane commits that had not been pushed; the handoff commit itself is an additional local commit.
- Session retro completed. F-0072 and the newly recorded F-0073 are both `addressed`; working trees were clean at handoff creation.

## References

- Implementation commit: `5b34fccce4ccd47dd1d0a324643b5871a1d3fdd8` (`feat: diagnose lower dependency failures`)
- Retro commits: `a30973cc60617105353c62d7e0ffbf2f0e0bf581`, `02ea9a9e926dd8277295da5ad055bc99824bfca5`
- Main implementation surface: `scripts/fleet-verify.mjs`
  - `packageManagerFor`: lines around 626-628
  - diagnostics helpers: lines around 656-923
  - `diagnoseLowerDependenciesFailure`: lines around 925-970
  - `runLowerDependenciesLane`: lines around 1002-1031
- Tests: `test/fleet-verify.test.mjs`
- Operator-facing contract: `README.md`, section around line 115
- Agent rule: `AGENTS.md`, line around 408
- Frictions: `docs/frictions/F-0072.yaml`, `docs/frictions/F-0073.yaml`
- Session transcript: `docs/sessions/2026-12-17-01-00-00-4cf6cf.md`
- Metrics artifact: `docs/metrics/sessions/2026-12-17-01-00-00-4cf6cf.metrics.yaml`

## Current state

- Control-plane branch: `main`. The last verified pushed control-plane bookkeeping commit before this closeout was `f4c1409`; every commit after it is local-only until a future authorized push.
- Working tree: clean at handoff creation (`bash scripts/check-clean-trees.sh` passed before the handoff file was written).
- Implementation/retro commit chain after `f4c1409`:
  1. `5b34fccce4ccd47dd1d0a324643b5871a1d3fdd8` — F-0072 diagnostics implementation
  2. `a30973cc60617105353c62d7e0ffbf2f0e0bf581` — Windows line-ending rule and F-0073
  3. `02ea9a9e926dd8277295da5ad055bc99824bfca5` — session transcript/metrics
- This handoff is itself committed after that chain. Do not treat `02ea9a9` as the final head; at resume run `git log --oneline f4c1409..HEAD` to derive the exact local commit set.
- The repository deliberately has no convenience remote configured. Use the explicit SSH URL `git@github.com:syrokomskyi/dart-flutter.git` for push and verification; do not add a remote merely for convenience.
- A read-only `git ls-remote` probe during handoff creation timed out on SSH. Treat that as a network/environment condition to retry, not as proof of missing access.
- Product repositories were clean after the release wave. `cross_file_manager` 1.1.2 and `fresher` 1.1.3 are published and represented in the release ledger.
- CI does not yet exist for the local commits after `f4c1409` because they have not reached GitHub.

## System State Transition

**Before:** `fleet-verify deep --lanes lower-deps` correctly detected lower-dependency failures, but a failure left the operator/agent to manually infer whether the cause was pre-existing legacy debt or a regression introduced by the current release wave. `cross_file_manager` and `fresher` carried a real legacy failure through `platform` 3.0.0.

**Change:** The dependency floors were fixed and published. The verifier gained resolver-graph extraction, hosted-cache/package-URI evidence extraction, shortest-chain derivation, direct lower-bound comparison against the latest proven release commit, and a tri-state classification (`legacy-debt`, `candidate-regression`, `inconclusive`). Human output now includes a short diagnosis summary; JSON output carries the full diagnostics object.

**After:** The pure-Dart `fresher` path is green in normal operation and both controlled classifier branches were reproduced against the historical `fresher -> process -> platform@3.0.0` failure. The Flutter-package path uses the same mechanism through `flutter pub deps --json`, but no controlled Flutter-package end-to-end failure has been reproduced yet. Three control-plane commits remain local-only.

## Resulting Architecture

```mermaid
flowchart LR
    lane["lower-deps lane"] --> failure["failure in disposable product copy"]
    failure --> deps["dart/flutter pub deps --json"]
    failure --> output["analyze/test output evidence"]
    failure --> ledger["release provenance baseline"]
    deps --> chain["shortest dependency chain"]
    output --> package["failing package evidence"]
    ledger --> diff["direct lower-bound diff"]
    chain --> classify["classification"]
    package --> classify
    diff --> classify
    classify --> report["JSON diagnostics + human summary"]
```

## Follow-up work plan

### 1. Close the push/CI gap — external side effect, explicit authorization required

Start here only after the operator explicitly authorizes pushing the control plane.

```bash
git push git@github.com:syrokomskyi/dart-flutter.git HEAD:main
git ls-remote git@github.com:syrokomskyi/dart-flutter.git refs/heads/main
```

Acceptance evidence:

- `ls-remote` prints exactly the final local `HEAD` that was pushed for `refs/heads/main`. Do not hard-code `02ea9a9` as the expected head: the handoff commit and any follow-up commits make the final head newer.
- GitHub Actions for the exact pushed head completes successfully. If the CLI is available, use `gh run list -R syrokomskyi/dart-flutter --commit <final-head-sha>` and inspect failures rather than assuming success.
- If SSH still times out, report it as an environment blocker and do not retry indefinitely.

Do not publish anything to PubDev as part of this step. This is only control-plane GitHub publication.

### 2. Reproduce the diagnostics end-to-end on a Flutter package

The missing evidence leg is a controlled failure in a Flutter product so `flutter pub deps --json` — not just `dart pub deps --json` — is exercised through the real lane.

Recommended subject: `cross_file_manager`, because it is a Flutter package and its published 1.1.2 baseline contains the direct `platform: ^3.2.0` floor that fixed the historical failure.

Suggested approach:

1. Preserve exact bytes before any temporary mutation (`read_bytes`/`write_bytes` or equivalent). Do not use Python text writes for patch/restore; F-0073 records the CRLF hazard.
2. Choose the execution mode explicitly. The current CLI copies the product and immediately runs the lane, so there is no existing pause point for editing the disposable copy. Preferred: introduce a narrow internal/test seam that lets a probe script copy the closure, mutate only the disposable copy, and then invoke the lower-deps lane. Acceptable controlled probe: byte-preserve `products/cross_file_manager/pubspec.yaml`, remove only its direct `platform` floor, run the real CLI, then byte-restore immediately and verify `git status`/blob equality.
3. Run `node scripts/fleet-verify.mjs deep --product cross_file_manager --lanes lower-deps --json` and capture the result.
4. Expected evidence: failing package `platform` (or the actual failing hosted package if the ecosystem has drifted), a non-null `minimalDependencyChain`, `directLowerBounds.status: changed`, and a classifier result consistent with the controlled baseline. Do not force `candidate-regression` if evidence genuinely points elsewhere — investigate and report the discrepancy.
5. Repeat the normal unmodified lane afterwards and confirm it returns green.

Important baseline caution: `compareLowerBoundsWithPublishedBaseline` reads `system/products-releases.generated.yaml` from the real control-plane root, not from the disposable product copy. Do not casually mutate the live ledger in a parallel-session environment. If legacy-vs-regression baseline manipulation is needed again, first introduce a narrow test seam or perform the mutation under explicit single-session control with byte-exact restoration.

### 3. Decide whether evidence-degradation hardening deserves a new work item

Current honest degradation is intentional: if resolver output is unavailable or compiler evidence is weak, `minimalDependencyChain` may be `null` and classification may be `inconclusive`. This is not a defect by itself.

A hardening work item is justified only if the next session can produce concrete failure shapes that the current extractors miss. Useful directions:

- fixture-based tests for downgrade/solver failures where `pub deps --json` is unavailable;
- additional compiler-output extractors for Flutter-specific error formats;
- clearer distinction between “no chain exists in resolver evidence” and “chain extraction failed”.

If this becomes more than a narrow diagnostic improvement, route it through `/fo-idea` rather than expanding the current implementation ad hoc.

### 4. Keep classifier semantics stable unless new evidence invalidates them

`candidate-regression` is deliberately a triage hypothesis, not proof. Do not “strengthen” it into a causal claim without a design decision. The current contract is documented in `README.md` and `AGENTS.md`.

### 5. Optional knowledge-routing follow-ups

These are useful but secondary to the two evidence gaps above:

- `/fo-session-save` — semantically annotate `docs/sessions/2026-12-17-01-00-00-4cf6cf.md`.
- `/fo-harvest` — evaluate the pending local fleet verification harness pattern for upstream Forge portability. The diagnostics work strengthens that candidate but does not create a new automatic port by itself.

## Unclosed items

- `{ item: "F-0072 implementation", state: closed }` — implemented, tested, documented, committed locally in `5b34fcc`.
- `{ item: "session retro bookkeeping", state: closed }` — transcript and metrics saved; retro commits `a30973c` and `02ea9a9` created.
- `{ item: "control-plane publication of the post-f4c1409 commit chain to GitHub", state: unclosed }` — requires explicit operator authorization; derive the exact chain at resume with `git log --oneline f4c1409..HEAD`, and note that CI is absent until the final head is pushed.
- `{ item: "Flutter-package controlled end-to-end lower-deps diagnostics reproduction", state: unclosed }` — pure-Dart `fresher` was reproduced; the real `flutter pub deps --json` lane was not.
- `{ item: "evidence-degradation hardening beyond honest inconclusive/null-chain behavior", state: unclosed }` — no concrete missed failure shape is yet recorded; only act if reproduction produces one.
- `{ item: "candidate-regression semantic", state: closed }` — intentionally a triage hypothesis, documented as not proof.
- `{ item: "pending fo-harvest routing for the fleet verification harness pattern", state: unclosed }` — optional upstream-portability evaluation, not required for F-0072 closure.
- `{ item: "semantic annotation of the saved session transcript", state: unclosed }` — optional `/fo-session-save` follow-up.

## Continuation entry point

Start with this handoff's **Follow-up work plan**, item 1. Before acting, read:

1. `.agents/memory/MEMORY.md`
2. `.agents/memory/daily/2026-12-17.md`
3. `git status --short --branch`
4. `AGENTS.md` sections «Fleet verification harness pitfalls», «MSYS shell hazards on Windows», and the lower-deps diagnostics rule around line 408

The code re-entry point for the Flutter reproduction is `runLowerDependenciesLane` in `scripts/fleet-verify.mjs` around lines 1002-1031, with `packageManagerFor` around lines 626-628.

## Suggested skills for the next agent

- `/fo-idea` — if concrete diagnostic extractor gaps justify a new hardening work item.
- `/fo-reproduce` — if a new lower-deps failure is reported and needs bounded reproduction before fixes.
- `/fo-harvest` — only for the optional harness portability evaluation.
- `/fo-session-save` — only for transcript annotation after the follow-up work is complete.

## Memory layer pointer

Read `.agents/memory/MEMORY.md` and the recent daily logs, especially `.agents/memory/daily/2026-12-17.md`. They carry the release-wave state, the unpushed-commit boundary, the pending harvest routing, and the Windows byte-preservation lesson. Do not duplicate those notes here; treat them as live project context.

## state:

```yaml
state:
  goal: close the remaining lower-deps diagnostics follow-ups without reopening completed F-0072 work
  constraints:
    - no GitHub push or PubDev publication without fresh explicit operator authorization
    - direct business-control-plane mode; no session worktree or flow integration
    - do not add GitHub Actions jobs or CI load
    - preserve exact bytes and line endings for temporary patch/restore probes
    - never mutate the live release ledger casually; prefer a narrow test seam
    - stage path-scoped only because parallel sessions may touch the control plane
  branch: main
  worktree: C:\projects\dart-flutter
  dirtyPaths: []
  openGates: []
  verified:
    - root pnpm test passed 5 files / 33 tests after F-0072 implementation
    - fleet-verify static passed for 23 controlled packages with 0 findings
    - real fresher lower-deps lane passed
    - controlled historical fresher failure produced legacy-debt and candidate-regression classifications
    - friction.validate passed with 65 entries and 0 violations
    - session.validate passed for 2026-12-17-01-00-00-4cf6cf
    - docs.archive completed with 0 moved and 28 skipped
    - check-clean-trees passed before handoff creation
    - read-only ls-remote probe to github.com timed out during handoff creation
  changed:
    - scripts/fleet-verify.mjs
    - test/fleet-verify.test.mjs
    - README.md
    - AGENTS.md
    - .agents/memory/MEMORY.md
    - docs/frictions/F-0072.yaml
    - docs/frictions/F-0073.yaml
    - docs/sessions/2026-12-17-01-00-00-4cf6cf.md
    - docs/metrics/sessions/2026-12-17-01-00-00-4cf6cf.metrics.yaml
    - docs/handoffs/handoff-2026-12-17-session-lower-deps-diagnostics-followups.md
  validation: { unit: passed, e2e: passed }
  rejected:
    - treating candidate-regression as proof of causality
    - replacing machine diagnostics with prose-only dependency archaeology
    - moving fleet verification lanes into GitHub Actions without operator direction
    - using Python text writes for temporary Windows patch/restore probes
  next:
    - after explicit authorization, push HEAD:main to the explicit GitHub SSH URL and verify exact remote hash plus CI
    - run a controlled Flutter-package lower-deps reproduction, preferably on cross_file_manager
    - only if reproduction exposes concrete missed evidence shapes, route diagnostic hardening through fo-idea
    - optionally annotate the transcript with fo-session-save
    - optionally evaluate the harness portability candidate with fo-harvest
```
