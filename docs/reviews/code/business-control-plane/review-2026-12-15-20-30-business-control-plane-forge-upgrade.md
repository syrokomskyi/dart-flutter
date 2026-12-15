---
reviewId: REVIEW-CODE-2026-12-15-56
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: subagent
  model: unknown
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
diffRange: 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4..a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c
candidateSha: a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c
adrId: ADR-0006
filesReviewed:
  - .agents/memory/MEMORY.md
  - .forge/pinned.yaml
  - .forge/policy.digest
  - .gitattributes
  - .github/CODEOWNERS
  - .github/workflows/ci.yml
  - .github/workflows/forge-policy.yml
  - .gitignore
  - AGENTS.md
  - docs/adrs/archive/implemented/adr-0006-bootstrap-the-control-plane-trust-boundary.md
  - docs/frictions/F-0046.yaml
  - docs/frictions/F-0047.yaml
  - docs/outbox/OB-0001.yaml
  - docs/outbox/OB-0002.yaml
  - docs/outbox/OB-0003.yaml
  - docs/outbox/OB-0004.yaml
  - docs/outbox/OB-0005.yaml
  - docs/outbox/OB-0006.yaml
  - docs/outbox/OB-0007.yaml
  - docs/outbox/OB-0008.yaml
  - docs/outbox/README.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-16-58-business-control-plane-trust-bootstrap-followup.md
  - forge.yaml
  - hooks/integration-gate.sh
  - hooks/worktree-setup.sh
  - package.json
  - patches/@warpgogol__forge@11.3.1.patch
  - patches/@warpgogol__forge@11.6.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - node_modules/@warpgogol/forge/AGENTS.md
  - node_modules/@warpgogol/forge/CHANGELOG.md
  - node_modules/@warpgogol/forge/os/correctness/gate/frozen.ts
  - node_modules/@warpgogol/forge/os/correctness/handlers/gate.ts
  - node_modules/@warpgogol/forge/os/core/handlers/pinned-validate.ts
  - node_modules/@warpgogol/forge/os/core/handlers/policy-digest.ts
  - node_modules/@warpgogol/forge/skills/fo/fo-add-tests/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-explore/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-idea-create-rfc/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-spec-ingest/SKILL.md
  - node_modules/@warpgogol/forge/src/business/command-topology.ts
  - node_modules/@warpgogol/forge/src/business/lifecycle.ts
  - node_modules/@warpgogol/forge/src/business/targeting.ts
  - node_modules/@warpgogol/forge/src/business/validate.ts
  - node_modules/@warpgogol/forge/src/correctness/policy-bundle.ts
  - node_modules/@warpgogol/forge/src/onboarding/doctor.ts
  - node_modules/@warpgogol/forge/src/onboarding/gitattributes.ts
  - node_modules/@warpgogol/forge/src/onboarding/upgrade.ts
  - node_modules/@warpgogol/forge/src/platform/platform.ts
  - node_modules/@warpgogol/forge/src/tests/business-proof-portfolio.posix.test.ts
  - node_modules/@warpgogol/forge/src/tests/business-upgrade.test.ts
  - node_modules/@warpgogol/forge/src/utils/verifier-git.ts
  - node_modules/@warpgogol/forge/src/utils/verifier-win32.ts
  - node_modules/@warpgogol/forge/src/validators/skill-validate.ts
contractSemantics: reviewed
contractImpactSurfaces:
  - .gitattributes
  - .forge/policy.digest
  - AGENTS.md
  - docs/frictions/F-0046.yaml
  - docs/frictions/F-0047.yaml
  - docs/outbox/OB-0008.yaml
  - docs/outbox/README.md
  - forge.yaml
  - package.json
  - patches/@warpgogol__forge@11.6.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - node_modules/@warpgogol/forge/skills/fo/fo-explore/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-spec-ingest/SKILL.md
observations:
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: package.json
      line: 18
    claim: >-
      The range adopts `@warpgogol/forge` 11.6.1 almost immediately after publication. npm metadata
      records 11.6.1 at `2026-12-15T15:46:30.886Z`; the first upgrade commit is
      `2026-12-15T20:13:34+01:00`, only 3.45 hours later, and the candidate followed at 3.70 hours.
      ADR-0006 line 69 makes “old enough under the dependency rule” the upgrade precondition, and
      the immediately preceding approved review line 223 explicitly declined 11.6.1 as “too new
      under the dependency rule”. The range contains no numeric floor evaluation, newly discovered
      security justification, operator waiver, or ADR amendment explaining why that judgment changed.
      This is a same-day adoption of a governance executable whose stock 11.3.1-to-11.6.1 package
      delta touches hundreds of files; green local gates do not substitute for the missing adoption-floor
      evidence.
    fix: >-
      Either produce the operator-approved exception and the concrete dependency-age rule that was
      applied, recording it in durable governance evidence, or keep the repository on the previously
      reviewed 11.3.1 line until 11.6.1 satisfies the floor. If the floor itself is intentionally
      this short, amend the governing rule/ADR explicitly rather than relying on an unquantified
      phrase; then rerun the clean Linux verification program at the resulting candidate.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: node_modules/@warpgogol/forge/skills/fo/fo-spec-ingest/SKILL.md
      line: 116
    claim: >-
      The 11.6.1 skill sync imports governance instructions that are not consumer-resolvable. Newly
      changed `fo-spec-ingest` says the normative objection-ritual wording lives in
      `packages/forge/docs/reference/spec-driven-frame.md`, and newly changed `fo-explore` points to
      `packages/forge/src/spec/exploration-rubrics-schema.ts`; neither `packages/forge/...` path exists
      in this consumer checkout. The files do exist inside `node_modules/@warpgogol/forge`, but the
      byte-copied skill text gives no consumer-relative path. The same sync writes only `SKILL.md`
      plus frontmatter-declared knowledge files: `fo-add-tests` references `pbt-guide.md`,
      `tests-reference.md`, and `mocking.md`, none of which is present under
      `.agents/skills/fo-add-tests/`, even though the package guide describes `.agents/skills/**` as
      a byte-identical runtime twin. That auxiliary-file part is pre-existing rather than introduced by
      11.6.1, but it proves the same sync/validation contract is incomplete. `forge.skill.validate`
      still exits 0 because it validates declared knowledge files, not arbitrary normative body references.
      Therefore the green “skills synced/validated” evidence does not prove that the newly synced agent
      instructions are operationally complete.
    fix: >-
      Record this as an upstream Forge outbox contract and fix the upstream sync/rendering contract:
      either copy every referenced support file and rewrite or resolve paths for npm consumers, or
      change the skill text/runtime validator so consumer-unresolvable references fail validation.
      Until such a release is adopted, either carry an explicitly reviewed remediation or document
      an operator waiver and avoid treating the affected `fo-explore`/`fo-spec-ingest` instructions as
      authoritative. Re-run upgrade plus a consumer-side reference-resolution probe.
  - id: OBS-G-1
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: forge.yaml
      line: 69
    claim: >-
      The final tree deliberately runs Forge 11.6.1 while keeping `business.forgeVersion: 11.3.1`.
      This is not supported by upstream's exact rewrite behavior: `forge upgrade` writes the exact
      runtime version into both `forge.syncedVersion` and the business key, and upstream's own
      business-upgrade test expects both to advance. The local state is nevertheless internally
      consistent with current enforcement because the only business-manifest compatibility consumer
      found compares only the major component, while exact runtime sync is enforced against
      `forge.syncedVersion`. It is a conscious temporary compatibility workaround, not stock upstream
      semantics.
    resolution: >-
      Waived for this range because the deviation is openly documented in AGENTS.md, F-0047, and
      OB-0008; exact runtime truth remains available in `forge.syncedVersion: 11.6.1`, package.json,
      and the lockfile; doctor and business.validate pass; and the frozen-key negative control proves
      that advancing the business key really is caught. OB-0008 must remain open until upstream
      provides sanctioned leaf-level or major-only semantics.
  - id: OBS-G-2
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: .gitattributes
      line: 7
    claim: >-
      `forge upgrade` also expanded `.gitattributes` with canonical upstream text/binary checkout
      rules. That file is an authority-adjacent checkout-semantics input for hooks, workflows, patch
      files, and evidence bytes, but it is neither in the CODEOWNERS dependency closure nor in the
      policy-digest cover list. The present content is conservative LF pinning generated by upstream
      and the repository currently has no matching binary assets; the omission is a governance-scope
      blind spot rather than a demonstrated bypass in this diff.
    resolution: >-
      Waived here because the added lines match upstream's canonical RFC-0073 reconciliation output,
      the change is visible in the reviewed diff, and no silent bypass through checkout normalization
      was demonstrated. A future policy-surface ADR should decide whether `.gitattributes` joins the
      owner-reviewed or digested closure.
---

# Code review: Forge 11.6.1 upgrade `10fa7ae..a1b8cc4`

Diff scope: the complete two-commit range `10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4..a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c`; the candidate is exactly `a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c`. The net diff is 19 files, 130 insertions, and 102 deletions. The commits are `f49b508` (`chore: upgrade Forge runtime to 11.6.1`, 2026-12-15 20:13:34 +0100) and `a1b8cc4` (`fix: keep Forge upgrade policy surface stable`, 20:28:28 +0100).

## Verdict

**needs-revision (blockLevel: warning).**

The central `business.forgeVersion` question resolves mostly in the repository's favor: the final state is mechanically coherent, exact runtime truth is preserved in `forge.syncedVersion` and the dependency closure, no exact-version consumer was found, and the workaround is openly captured rather than hidden. The patch is also genuinely topology-only, and the final digest/trailer chain is coherent at the reviewed endpoints.

Approval is nevertheless not warranted yet. The upgrade was adopted only about 3.5 hours after npm publication even though ADR-0006 makes dependency age an upgrade precondition and the immediately prior approved review called this exact release too new. No waiver or concrete age evaluation is present. Independently, the 11.6.1 skill sync imports newly changed normative instructions whose `packages/forge/...` support paths do not exist in this consumer checkout, while the skill validator remains green. Those are substantive governance/agent-contract defects, not cosmetic issues.

## Mechanical floor

Executed independently in a disposable WSL/Linux clone at the exact candidate (`~/review-scratch/dart-flutter`, detached at `a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c`) with Node.js v24.14.0, corepack 0.34.6, and pnpm 10.33.0. The pre-existing verifier clone under `~/forge-verify/` was inspected only; the Windows primary checkout remained clean and read-only. Implementer-produced logs were not treated as evidence.

Positive controls executed:

- `git diff --check 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4..a1b8cc4e9e20920ce8ef477a7290f38fe9c5e08c` — exit 0.
- `pnpm install --frozen-lockfile` — exit 0; initial clean install materialized 234 packages and the lockfile was up to date. A later rerun exited 0 with “Lockfile is up to date / Already up to date”.
- `pnpm exec forge upgrade` at the candidate — exit 0, `[forge.upgrade] Already up to date (v11.6.1)`, no tracked dirt.
- Version-change probe: after temporarily changing only `forge.syncedVersion` back to 11.3.1 in the disposable clone, `pnpm exec forge upgrade` exited 0, printed `OK — 43 skill(s) synced`, and the resulting `forge.yaml` diff rewrote `business.forgeVersion` from 11.3.1 to 11.6.1. The clone was then reset cleanly.
- `pnpm exec forge doctor --json` — exit 0, `allPass: true`; `forge-version-sync` reported `syncedVersion matches installed v11.6.1`.
- `pnpm format:check` — exit 0, all matched files Prettier-clean.
- `pnpm test` — exit 0, 1 test file / 1 test passed.
- `pnpm exec forge skill.validate` — exit 0, `0 violations` (see Axis E for what this does not prove).
- `pnpm exec forge friction.validate --json` — exit 0, status pass over 39 entries, with one pre-existing warning that F-0027 references missing `products/pure_dart_ui/LICENSE-FLUTTER`.
- `pnpm exec forge adr.validate --json` — exit 0, all 6 ADRs passed.
- `pnpm exec forge pinned.validate --mode ci --json` — exit 0, no violations.
- `pnpm exec forge policy.digest --verify --base 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4 --json` — exit 0, sha256 `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`, cover list exactly `.forge/pinned.yaml`, `.github/CODEOWNERS`, both workflows, `forge.yaml`, and both hooks.
- `pnpm exec forge correctness.gate --policy-only --base 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4 --json` — exit 0, status pass, 0 errors, 0 warnings, 0 weakenings.
- `pnpm exec forge business.validate --json` — exit 0, status pass; the sole declared surface `doctor` ran `pnpm exec forge doctor` with exit 0; exports were not declared.
- `pnpm exec forge command.registry.export --json` — exit 0; 178 registered commands, no command whose name contains `outbox`, and no review-id reservation command. This supports OB-0004 and part of OB-0001.
- Final scratch-clone `git status --short` was empty at the candidate.

Independent cryptographic/package controls:

- The lockfile resolution is `@warpgogol/forge@11.6.1` with npm integrity `sha512-1JZ4WxShQpBo/w8FuC4xk7uLzJB6UIQ2eZNFV0wcWv4YjI191sYb9wwzJDWx2oaDzwkZx/FoN+9C25cbwI6V4A==`; `npm view @warpgogol/forge@11.6.1 dist.integrity` returned the same value, and independently hashing the packed tarball reproduced the same base64 sha512.
- sha256 of the working-tree patch file, sha256 of the git blob bytes at HEAD, and the lockfile `patch_hash` are all `da091cfa0d523d1feb45ca1ed4b1a38da9dabd5d41ff55481c2cce6f944919e6`.
- Recursive comparison of the installed patched package with a pristine `npm pack` extraction of 11.6.1 found differences only in the six module files named by the patch (`dist` and TypeScript twins for core, correctness, and queue), excluding maps and the nested dependency closure.
- An independently written recomputation script implemented the documented canonical JSON, judged-document stripping, file modes, LF normalization, ordering, and cover collection. It reproduced sha256 `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6` and the committed cover list exactly. The judged top-level keys were `bindings`, `business`, `loopMetrics`, `outcomeSurfaces`, `paths`, `policy`, `profile`, and `schema`; mutable `project`/`forge` content was stripped as designed.

Negative controls executed:

- Frozen business-key control: a disposable commit advancing only `business.forgeVersion` to 11.6.1 made `correctness.gate --policy-only` exit 1 with CORR-GATE-02: `frozen key business.forgeVersion changed — declare business under policy.mutable or policy.additive to permit this`. `policy.digest --verify` exited 1 and recomputed exactly the intermediate digest `f843769fd63ceac41d9c48677e36c55051cd56688f2769f0f5fdbfea1491c2b5`.
- Frozen workflow control: a disposable commit touching `.github/workflows/ci.yml` made `correctness.gate --policy-only` exit 1 with CORR-GATE-02 for an unreviewed frozen-file change.
- Artificial major-mismatch probe: changing `business.forgeVersion` to 10.3.1 did **not** make `business.validate` fail; that command executes declared surfaces and is not itself a version-compatibility check. The major-only enforcement is instead in the business targeting layer used by product-targeted commands.

Inspected but not independently re-executed:

- F-0046's narrow native Windows verifier probes and the deny-delete ACE environment. I did not rerun them. The hard platform refusal is nevertheless directly present in 11.6.1: `correctness.gate` checks `process.platform === "win32"` before execution and returns `WIN32-VERIFIER-POSIX-ONLY`; the verifier filesystem layer also contains `WIN32-VERIFIER-FS-UNSUPPORTED` and behavioral volume-attestation logic. The 11.6.x changelog explicitly says native Windows correctness-gate/base-authority surfaces remain uncertified and fail closed.

## Axis A — technical correctness

The dependency closure is internally consistent: `package.json` requests `^11.6.1`, the lockfile resolves exactly 11.6.1 with the correct npm integrity, pnpm applies the recorded patch hash, and `forge.syncedVersion` is exactly 11.6.1. Doctor's exact version-sync check compares the installed package version with `forge.syncedVersion`, not the business key, and passes. `business.validate` passes because the declared doctor surface passes.

The split version state does not produce a runtime contradiction under the implementation inspected. Exhaustive source inspection found `business.forgeVersion` used for schema presence, lifecycle creation, upgrade rewriting, and targeting; the targeting enforcement extracts `.split(".")[0]` and emits BIZ-TARGET-04 only on a major mismatch. The correctness-gate `forgeVersion` variable is unrelated runtime provenance stamped into gate bundles. No minor/patch enforcement consumer was found.

A direct version-change probe confirms the premise behind F-0047/OB-0008: upstream `forge upgrade` really does rewrite `business.forgeVersion` to the exact new runtime version. A direct final-state probe also confirms why the workaround passes gates: restoring 11.3.1 leaves the frozen policy surface unchanged while mutable `forge.syncedVersion` remains exact.

The main technical correctness concern is therefore not version sync but adoption readiness and the completeness of the synced agent instructions, captured in the open findings.

## Axis B — architectural coherence

The policy architecture is coherent once the local interpretation is made explicit. `policy.mutable` contains `project`, `forge`, and `moves`; `policy.additive` contains `bindings`, `paths`, and `loopMetrics`. `business` is outside both grants, so every business leaf — including `business.forgeVersion` — is frozen unless a sanctioned acceptance path is used. `forge` is mutable, so `forge.syncedVersion` can advance without being judged a policy weakening. That separation is architecturally plausible: the business key functions as a compatibility/major baseline for product targeting, while the mutable sync key is the exact package-sync tracker.

This is nevertheless a deliberate deviation from upstream's exact rewrite habit, not something upstream currently sanctions. OB-0008 accurately names the missing upstream semantic: leaf-level mutable grants, explicit major-only business-version semantics, or an upgrade-aware isolated acceptance mechanism. It should not be treated as a permanent reinterpretation of the upstream schema.

As required for this repository, invariant alignment is skipped: `bindings.paths.invariantsFile` is absent/null in the candidate `forge.yaml`, so there is no DNA/invariants file against which to judge the change.

The `.gitattributes` expansion matches upstream's canonical RFC-0073 reconciliation helper. Architecturally it is reasonable LF hygiene, but it is also a tracked checkout-semantics input outside the digest and CODEOWNERS closure; see OBS-G-2.

## Axis C — ecosystem fit

The patch topology itself fits the upstream ecosystem: stock 11.6.1 still places `correctness.gate`, `pinned.validate`, `policy.digest`, `queue.decision`, and `queue.validate` in the unknown control-plane topology set, and the local patch grants exactly those five control-plane allowances. The 11.6.x changelog also confirms that the older local evidence/verifier hunks are no longer needed as local patch bytes because the upstream release line carries the reworked evidence contour.

The ecosystem-fit failure is adoption timing. The npm publication time is `2026-12-15T15:46:30.886Z`; the first commit landed 3.45 hours later. The prior approved review had already inspected 11.6.1 and explicitly chose not to chase it because it was too new under the dependency rule. Nothing in this range records what changed. This is especially important because the upstream package delta is not a narrow patch release: excluding sourcemaps, a recursive comparison of the 11.3.1 and 11.6.1 npm packages shows hundreds of differing or added paths, including evidence, flow, Windows, telemetry, RFC, and skill machinery. The review did not attempt a full upstream audit of that large delta; the dependency-age rule is precisely the ecosystem control supposed to compensate for that limited audit.

## Axis D — specification alignment

Against ADR-0006's patch/narrowness requirements, the range is aligned. The final patch carries topology-only grants for the same five commands inventoried in the amended ADR and OB-0006. It does not carry verifier-git, evidence-read, queue-semantics, gate-bypass, or lifecycle patches. The lockfile binds the patch hash atomically.

Against ADR-0006's evolution precondition, compliance is unproven and presently adverse. The ADR says to upgrade when a released Forge version is old enough under the dependency rule. Neither the rule nor a waiver is documented in the range, and the objective timing evidence points the other way. This is OBS-C-1.

The process records are mostly honest:

- F-0047 accurately describes the frozen-key failure loop and does not claim the business key is unused everywhere.
- OB-0008 accurately requests an upstream sanctioned path and remains open.
- OB-0004 is supported by the exported 178-command registry containing no outbox command.
- OB-0006 is supported by stock 11.6.1's unknown-topology catalog and by the pristine-package comparison.
- OB-0007 is plausible from upstream lock-release code and local `.adr-locks` residue; the residue is intentionally gitignored, so leaving the entry open is honest.
- The friction validator remains green only with a pre-existing F-0027 warning; the range did not introduce that warning, but the exact mechanical result is “pass with one warning”, not an entirely silent pass.

## Axis E — agent-facing clarity

The new AGENTS.md rule is unusually transparent. It tells agents to keep `business.forgeVersion` at the reviewed major baseline, use `forge.syncedVersion` for exact sync, restore the baseline after `forge upgrade`, and prove the policy gate in Linux. That disclosure prevents the workaround from being hidden state.

The “43 skills” phrase needs interpretation. There are 41 actual package/project skill directories containing `SKILL.md`; the 43 count includes the `_shared` and `shared-knowledge` managed surfaces. The upgrade output literally says `43 skill(s) synced`, so the commit narrative is upstream-output-faithful but numerically imprecise if read as 41 versus 43 skills.

The substantive clarity defect is OBS-E-1. Five skill bodies changed between 11.3.1 and 11.6.1 (`fo-explore`, `fo-idea-audit`, `fo-idea-create-rfc`, `fo-idea-implement`, and `fo-spec-ingest`). All 41 generated top-level `SKILL.md` files in `.agents/skills` are byte-identical to their package counterparts, but byte identity is exactly what makes the broken consumer paths propagate. The newly introduced `fo-explore` and `fo-spec-ingest` references to `packages/forge/...` did not exist in those skills in 11.3.1 and do not resolve in this repository in 11.6.1. The older `fo-add-tests` auxiliary-file gap is pre-existing, but it demonstrates the same validation blind spot. Since `.agents/skills/` is gitignored, these behavioral instruction changes also do not appear in the commit diff; reviewers must inspect the npm package delta, as done here.

## Axis F — cumulative patch authority

The patch is narrow in the precise sense relevant to ADR-0006. It touches exactly six files:

- `dist/os/core/core.module.js` and `os/core/core.module.ts`
- `dist/os/correctness/correctness.module.js` and `os/correctness/correctness.module.ts`
- `dist/os/queue/queue.module.js` and `os/queue/queue.module.ts`

It adds `topology.controlPlane: "allow"` for `pinned.validate`, `policy.digest`, and `correctness.gate` with root-owned reasons, and for `queue.decision` and `queue.validate` without reasons. There are ten hunks, all additive topology metadata. No hunk modifies verifier-git, evidence acquisition, gate verdict logic, queue behavior, lifecycle behavior, Windows behavior, or version handling. The older 11.3.1 verifier hunks are gone because the runtime baseline changed, not because they were hidden elsewhere in the patch.

The pristine-versus-installed recursive diff independently confirmed that those six files are the only package content differences. The command registry at the patched runtime resolves each of those five commands as control-plane `allow`. Thus the cumulative patch authority matches the amended ADR inventory.

## Axis G — trust boundaries and digest-chain honesty

The final `.forge/policy.digest` is byte-identical to the pre-upgrade base and still records the old `attestedAt`/`attestedBy` metadata. That is not inherently dishonest: the canonical judged policy surface is unchanged, so the same digest remains correct. The final commit also carries the same digest in `X-Policy-Digest`, providing range-level provenance. Independent recomputation reproduced both the digest and cover list.

The transient intermediate state is openly visible. `f49b508` advanced `business.forgeVersion` and `.forge/policy.digest` to `f843769...`; `a1b8cc4` restored the business key and the prior `e0e7...` bundle. The negative control reproduced `f843769...` exactly, so f49's digest was internally correct for its mutated surface. This is not a digest/trailer mismatch at either endpoint. If f49 had been judged as a standalone policy commit, however, the correctness gate would have failed it as an unaccepted frozen-key weakening.

`policy.digest --verify --base` verifies the current surface and, only when the current digest differs from the base digest, scans commits in `base..HEAD` for a matching `X-Policy-Digest` trailer. Because the final digest equals the base digest, endpoint verification does not need to inspect the transient mutation. That is consistent with a final-state policy surface, but it is not proof that no intermediate frozen-key mutation ever existed. Here the transient mutation is preserved in history rather than concealed.

The dependency/install closure is outside the cryptographic policy digest by design and relies on owner review. Since GitHub branch protection is deliberately absent, that review remains procedural rather than platform-enforced; this was already waived in the prior review and is not newly introduced. The `pinned.validate --mode ci` pass is especially narrow here: upstream code diffs only `HEAD~1..HEAD`, so it does not independently re-judge the first commit's package/lockfile/patch replacement, and `protect` mode permits modifications anyway. The meaningful dependency evidence in this review is therefore the explicit hash/patch audit, not the pinned command alone. `.gitattributes` is a newly modified authority-adjacent file outside even that owner list, captured as OBS-G-2.

## Axis H — verification quality and provenance

Verification quality is comparatively strong: a clean Linux clone was used, install was frozen, positive and negative controls were run, the patch was compared recursively against pristine npm bytes, and the digest canonicalization was independently reimplemented rather than trusting Forge's own verifier. The Windows primary checkout was not mutated.

The provenance trailers are forward-looking: both commits name `docs/reviews/code/business-control-plane/review-2026-12-15-20-30-business-control-plane-forge-upgrade.md` before that report exists. That pattern is consistent with the prior trust bootstrap, and this independent draft is the evidence intended to complete the chain, but trailers remain claims rather than proof. The report must eventually exist at exactly that path for the chain to be complete.

The Windows posture is honestly bounded. Native `correctness.gate` is hard-refused by upstream code on win32, and the changelog explicitly disclaims certification of new native Windows verdict-bearing surfaces. F-0046's narrow probe claims may be true, but they are not evidence of full Windows certification and were not independently rerun here. Treating Linux/WSL clean-clone verification as the meaningful gate evidence is therefore correct for this range.

## Spec compliance (RFC-1615/RFC-1616)

| Requirement or claim | Status | Evidence |
| --- | --- | --- |
| Frozen policy surface is judged against the declared base | Pass locally | `correctness.gate --policy-only` and `policy.digest --verify` both exit 0 at the exact candidate |
| Mutable/additive semantics are not broadened | Pass | `forge` was already mutable; `business` remains ungranted and frozen. Negative control shows a business-key advance fails |
| Patch limited to disclosed topology authority | Pass | Six files, ten additive topology hunks, exactly the five ADR/OB-0006 commands; pristine-package diff confirms no other content changes |
| Patch and package integrity atomicity | Pass | npm integrity matches registry; patch sha256/worktree blob/lockfile `patch_hash` all match |
| Exact runtime version remains observable | Pass | `forge.syncedVersion: 11.6.1`, package/lockfile 11.6.1, doctor exact sync pass |
| `business.forgeVersion` workaround currently consistent with enforcement | Pass with waiver | Only major component is consumed by targeting; exact rewrite behavior is documented and OB-0008 remains open |
| Upgrade occurs only once the release is old enough | **Not satisfied / unproven** | 11.6.1 adopted 3.45 hours after publication; prior approved review called it too new; no waiver or concrete floor evidence |
| Outbox entries updated honestly | Mostly pass | OB-0004/0006/0007 spot checks support the claims; no entries were prematurely closed. Not every Windows probe was independently repeated |
| Agent-facing synced instructions are complete and resolvable | **Fail** | New `packages/forge/...` normative references do not resolve in the consumer; referenced auxiliary files are absent; skill validator still passes |
| Linux verification meaningful on Windows host | Pass | Upstream refuses native win32 correctness gate fail-closed; clean Linux clone positive/negative controls pass |

## Questions requiring author/operator response

1. What concrete dependency-adoption floor was applied to Forge 11.6.1, and where is the operator's evidence or waiver for adopting it 3.45 hours after publication? If there was no waiver, should the range be reverted or held until the floor is met?
2. Is the repository intentionally redefining `business.forgeVersion` as a major-generation baseline rather than an exact runtime declaration? If yes, should OB-0008 explicitly ask upstream to encode that semantics in schema/docs rather than relying on current enforcement details?
3. Will the author record and remediate the consumer-broken skill references/support-file sync gap as an upstream outbox contract before treating the newly changed `fo-explore`/`fo-spec-ingest` instructions as authoritative?
4. Should `.gitattributes` be added to the owner-reviewed dependency/checkout closure or the policy-digest surface in a future policy-surface ADR?

## Trust basis

This review ran as a clean-context subagent. It inspected the complete commit range in the Windows checkout read-only and executed verification in an independent disposable WSL clone at the exact candidate. It did not use the implementer's log files as proof and did not commit or modify the reviewed repository. Executed evidence is separated from inspected evidence in the mechanical floor.

The upstream 11.3.1-to-11.6.1 package delta is large; this review did not audit every upstream behavioral change. It targeted the trust-critical surfaces named in the assignment: version semantics, upgrade rewriting, business targeting/validation, command topology, patch bytes, policy digest/gate canonicalization, Windows fail-closed behavior, skill synchronization, and the outbox claims. That targeted review is sufficient to identify the two open warnings above, but it is not a full audit of Forge 11.6.1.

Severity values in `observations` use the machine schema vocabulary (`warning`/`observation`). In prose, both open warnings are major non-cosmetic review findings. Human/operator judgment remains required on the dependency-age governance question before this candidate can honestly be approved.
