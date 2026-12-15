---
reviewId: REVIEW-CODE-2026-12-15-57
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: subagent
  model: devin
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
diffRange: 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4..fba7161d5dbfb8a9157226a216e16e8e0699b7cc
candidateSha: fba7161d5dbfb8a9157226a216e16e8e0699b7cc
adrId: ADR-0006
filesReviewed:
  - .agents/memory/MEMORY.md
  - .agents/skills/fo-add-tests/SKILL.md
  - .agents/skills/fo-explore/SKILL.md
  - .agents/skills/fo-idea-create-rfc/SKILL.md
  - .agents/skills/fo-spec-ingest/SKILL.md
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
  - docs/outbox/OB-0009.yaml
  - docs/outbox/README.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-16-58-business-control-plane-trust-bootstrap-followup.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-20-30-business-control-plane-forge-upgrade.md
  - forge.yaml
  - hooks/integration-gate.sh
  - hooks/worktree-setup.sh
  - package.json
  - patches/@warpgogol__forge@11.6.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - node_modules/@warpgogol/forge/CHANGELOG.md
  - node_modules/@warpgogol/forge/docs/reference/spec-driven-frame.md
  - node_modules/@warpgogol/forge/skills/fo/fo-add-tests/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-add-tests/mocking.md
  - node_modules/@warpgogol/forge/skills/fo/fo-add-tests/pbt-guide.md
  - node_modules/@warpgogol/forge/skills/fo/fo-add-tests/tests-reference.md
  - node_modules/@warpgogol/forge/skills/fo/fo-explore/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-idea-create-rfc/SKILL.md
  - node_modules/@warpgogol/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md
  - node_modules/@warpgogol/forge/skills/fo/fo-spec-ingest/SKILL.md
  - node_modules/@warpgogol/forge/src/onboarding/upgrade.ts
  - node_modules/@warpgogol/forge/src/spec/exploration-rubrics-schema.ts
  - node_modules/@warpgogol/forge/src/skill-schema.ts
  - node_modules/@warpgogol/forge/src/validators/skill-validate.ts
contractSemantics: reviewed
contractImpactSurfaces:
  - .agents/skills/fo-add-tests/SKILL.md
  - .agents/skills/fo-explore/SKILL.md
  - .agents/skills/fo-idea-create-rfc/SKILL.md
  - .agents/skills/fo-spec-ingest/SKILL.md
  - .forge/policy.digest
  - .gitattributes
  - AGENTS.md
  - docs/outbox/OB-0009.yaml
  - docs/outbox/README.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-20-30-business-control-plane-forge-upgrade.md
  - forge.yaml
  - package.json
  - patches/@warpgogol__forge@11.6.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
observations:
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: resolved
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
    resolution: >-
      Resolved in `fba7161` for review purposes, with an explicit evidence-quality caveat.
      AGENTS.md line 399 now states a concrete falsifiable floor: an upstream release is old enough
      7 days after npm publication unless the operator directs earlier adoption and the release,
      publication time, adoption date, and reason are durably recorded. The same line records the
      11.6.1 exception with those fields. I independently verified the objective chronology:
      npm publication `2026-12-15T15:46:30.886Z`, first upgrade commit `2026-12-15T19:13:34Z`
      (3.4509 hours later), and resolution commit `2026-12-15T20:46:53Z`. The stated reason is
      plausible because the 11.6.x changelog carries the evidence-channel fix plus native-Windows
      verifier research/hardening, while still disclaiming Windows certification. The residual truth
      is that this is retrospective regularization: the 7-day rule and durable exception record were
      written about 93 minutes after the adoption commit and only after the needs-revision review,
      so they cannot prove what was in the operator's mind at adoption time. I nevertheless judge the
      first-review remedy satisfied because that remedy required producing the operator-approved
      exception and concrete rule in durable governance evidence; it did not require the durable
      record itself to predate adoption. The record is candid about the same-day adoption rather than
      rewriting chronology, and future adoptions now have a falsifiable floor.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: resolved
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
    resolution: >-
      Resolved in `fba7161` as governance-honest delegation, not as repair of the upstream defect.
      OB-0009 is a unique open `forge/outbox@1` entry whose need accurately captures both acceptable
      upstream repair shapes: copy/rewrite/resolve support references for npm consumers or make
      consumer-unresolvable normative references fail validation. The README row is well-formed and
      the entry does not name a provider. AGENTS.md line 400 durably instructs agents not to treat the
      enumerated broken references as authoritative until OB-0009 is served and never to cite green
      `forge skill.validate` as consumer-resolvability proof. I treat that operator-facing rule, committed under the operator's git identity, as
      the functional waiver contemplated by the first review, although it is not labeled with the word
      “waiver”; its operative content is explicit acceptance of continued upstream delegation plus
      removal of authority from the broken instructions. I re-ran upgrade and a consumer-side probe in
      a clean Linux clone: the exact `packages/forge/...` paths and the three fo-add-tests auxiliary
      files are still missing, while controls exist under `node_modules/@warpgogol/forge`, and
      `forge skill.validate` still exits 0. That continuing red probe is expected because the defect is
      upstream-owned and OB-0009 remains open; it is no longer hidden or treated as authoritative.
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
      provides sanctioned leaf-level or major-only semantics. Carried forward at `fba7161`: the
      resolution commit did not change either version key, and the clean-clone doctor/business
      validations remain green.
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
      owner-reviewed or digested closure. Carried forward at `fba7161`: `.gitattributes` is unchanged
      after `a1b8cc4`, remains outside CODEOWNERS and the digest cover list, and no new interaction
      with the resolution commit was found.
  - id: OBS-E-2
    kind: note
    axis: E
    severity: observation
    status: waived
    location:
      path: .agents/skills/fo-idea-create-rfc/SKILL.md
      line: 133
    claim: >-
      The interim non-authority disclosure in AGENTS.md line 400 is not an exhaustive inventory of
      the same consumer-completeness class. `fo-idea-create-rfc` tells agents to follow the authoring
      standard in `packages/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md`; that
      exact consumer-relative path and a skill-local copy are both absent, while the file exists in
      the npm package. This reference already existed in the 11.3.1 package, so it is not an 11.6.1
      regression and was not one of OBS-E-1's two newly introduced examples, but it is another
      load-bearing support reference that the current sync leaves out.
    resolution: >-
      Waived for this follow-up scope because the defect predates the upgrade base — the reference and
      the declared-knowledge-only sync logic are both present in the 11.3.1 npm package — while
      OB-0009's `need` is written broadly enough to cover every referenced support file rather than only the examples,
      and AGENTS.md line 400 already destroys the false positive proof value of green skill validation.
      This waiver is not a finding that the reference is resolvable. When OB-0009 is re-verified, the
      consumer-side probe should include this acceptance-criteria file and any other referenced support
      files, not only the fo-explore/fo-spec-ingest/fo-add-tests examples.
---

# Code review: Forge upgrade follow-up `10fa7ae..fba7161`

Diff scope: the complete four-commit range `10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4..fba7161d5dbfb8a9157226a216e16e8e0699b7cc`; the candidate is exactly `fba7161d5dbfb8a9157226a216e16e8e0699b7cc`. The net diff is 21 files, 485 insertions, and 102 deletions. The commits are `f49b508` (`chore: upgrade Forge runtime to 11.6.1`, 2026-12-15 20:13:34 +0100), `a1b8cc4` (`fix: keep Forge upgrade policy surface stable`, 20:28:28 +0100), `8d4ccdd` (`review: needs-revision verdict on Forge 11.6.1 upgrade`, 21:42:30 +0100), and `fba7161` (`docs: resolve review findings on dependency age and skill references`, 21:46:53 +0100). The resolution commit itself is only three files and nine added lines: two AGENTS.md bullets, six lines of `docs/outbox/OB-0009.yaml`, and one outbox README table row. There is no scope creep beyond the two review findings.

## Verdict

**approved (blockLevel: pass).**

Both open warnings from `REVIEW-CODE-2026-12-15-56` are resolved in the precise governance sense its remedy text allowed. OBS-C-1 is resolved by a concrete 7-day adoption floor plus a durable, candid operator-exception record; the record is retrospective and self-attested, but the remedy required durable production of that exception and did not forbid retrospective regularization. OBS-E-1 is resolved as upstream-owned delegation: OB-0009 accurately captures the defect contract, and AGENTS.md removes authority from the broken references while destroying the false proof value of green skill validation. The underlying upstream skill-distribution defect still exists; approval here means the repository now represents and bounds it honestly, not that the references resolve.

No new open blocker was found in the resolution commit or its interaction with the full range. One additional pre-existing consumer-completeness instance (`fo-idea-create-rfc`'s acceptance-criteria standard) is carried as waived OBS-E-2 because OB-0009 already covers the upstream class and it was not introduced by this upgrade.

## Mechanical floor

Executed by this reviewer in a newly created disposable WSL/Linux clone at `~/review-followup-scratch/dart-flutter`, detached exactly at `fba7161d5dbfb8a9157226a216e16e8e0699b7cc`. I did not use or modify the pre-existing `~/forge-verify/*` or `~/review-scratch/*` clones. The toolchain was portable Node.js v24.14.0, corepack 0.34.6, and pnpm 10.33.0. The initial and final `git status --short` outputs were empty. Implementer-produced logs were not used as evidence.

Positive controls executed:

- `pnpm install --frozen-lockfile` — exit 0; lockfile up to date, 234 packages materialized, `@warpgogol/forge` 11.6.1 installed.
- `pnpm exec forge upgrade` — exit 0, `[forge.upgrade] Already up to date (v11.6.1)`; post-upgrade `git status --short` and tracked diff were empty.
- `pnpm exec forge doctor --json` — exit 0, `allPass: true`, 25 checks; `forge-version-sync` reported `syncedVersion matches installed v11.6.1`.
- `pnpm format:check` — exit 0, all matched files Prettier-clean.
- `pnpm test` — exit 0, 1 test file / 1 test passed.
- `pnpm exec forge pinned.validate --mode ci --json` — exit 0, status pass, no violations.
- `pnpm exec forge policy.digest --verify --base 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4 --json` — exit 0, status pass, sha256 `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`; cover list exactly `.forge/pinned.yaml`, `.github/CODEOWNERS`, both workflows, `forge.yaml`, and both hooks.
- `pnpm exec forge correctness.gate --policy-only --base 10fa7ae0e60cd864ac20183f3eda42c2a6a2fad4 --json` — exit 0, status pass, mode warn, 0 errors, 0 warnings, 0 weakenings.
- `pnpm exec forge friction.validate --json` — exit 0, status pass over 39 entries, with the same pre-existing warning that F-0027 references missing `products/pure_dart_ui/LICENSE-FLUTTER`.
- `pnpm exec forge adr.validate --json` — exit 0, all 6 ADRs passed.
- `pnpm exec forge skill.validate --json` — exit 0, 0 violations and 0 warnings; this is not consumer-reference completeness evidence (see Axis E).
- `pnpm exec forge business.validate --json` — exit 0, status pass; the sole declared doctor surface exited 0 and exports were not declared.
- `pnpm exec forge command.registry.export --json` — exit 0; 178 commands, zero command names containing `outbox`, and zero review-reservation-like command names.

All required JSON outputs were captured and parsed from the first `{`; no telemetry-warning prefix appeared in the required outputs in this run.

Consumer-side reference probe executed after upgrade in the clean clone:

- Missing: `packages/forge/src/spec/exploration-rubrics-schema.ts` referenced by `fo-explore` line 62.
- Missing: `packages/forge/docs/reference/spec-driven-frame.md` referenced by `fo-spec-ingest` line 116.
- Missing under `.agents/skills/fo-add-tests/`: `pbt-guide.md`, `tests-reference.md`, and `mocking.md`.
- Missing both as `packages/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md` and as a skill-local copy: the additional OBS-E-2 reference.
- Controls: the corresponding files do exist under `node_modules/@warpgogol/forge/`, confirming that the defect is path/sync completeness rather than absence from the npm package.
- `.forge-managed` for each of the four inspected skill directories lists only `SKILL.md`.

Windows-checkout inspection executed read-only by this reviewer:

- The persisted first review sha256 is `99ee8cb0177eb61f4b8fbbe759a7e1a56c3e2c5e66339c81bf4a58daca7d3601` in the working tree, in the blob at `8d4ccdd`, and in the blob at `fba7161`. `git log --follow` for that file shows only `8d4ccdd`, and `git diff 8d4ccdd..fba7161 -- <review-file>` is zero bytes.
- `git diff --check` is exit 0 both for `8d4ccdd..fba7161` and for the full range.
- The final commit trailer block carries the expected exact values `X-Expectation-Origin: independent-verifier`, `X-Verifier-Report: docs/reviews/code/business-control-plane/review-2026-12-15-22-30-business-control-plane-forge-upgrade-followup.md`, and `X-Policy-Digest: e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`; the commit object has no non-default encoding header.
- In the Windows candidate checkout I also verified the skill facts read-only: the two exact `packages/forge/...` paths are absent, the three fo-add-tests auxiliary files are absent from `.agents/skills/fo-add-tests/`, the controls exist under `node_modules/@warpgogol/forge`, and the relevant `.forge-managed` manifests list only `SKILL.md`.
- `npm view @warpgogol/forge@11.6.1` returned version 11.6.1, publication time `2026-12-15T15:46:30.886Z`, and integrity `sha512-1JZ4WxShQpBo/w8FuC4xk7uLzJB6UIQ2eZNFV0wcWv4YjI191sYb9wwzJDWx2oaDzwkZx/FoN+9C25cbwI6V4A==`; the lockfile carries the same integrity.
- The working-tree patch sha256, the git blob sha256 at HEAD, and the lockfile `patch_hash` are all `da091cfa0d523d1feb45ca1ed4b1a38da9dabd5d41ff55481c2cce6f944919e6`.
- A temporary `npm pack` extraction of Forge 11.3.1, used only to classify novelty, showed that the `fo-idea-create-rfc` acceptance-standard reference/support file and the declared-knowledge-only sync logic already existed before this upgrade.
- The primary Windows checkout remained clean at `fba7161` after inspection.

Prior evidence explicitly not re-executed here: the first review's pristine-package recursive comparison, its negative frozen-key/workflow controls, its independent digest canonicalization reimplementation, and the narrow native-Windows probes. I verified the immutability of that prior report and cite those as prior executed evidence only where the final resolution commit cannot have altered their meaning. They are not represented as commands run by this follow-up reviewer.

## Axis notes

- **A — technical correctness:** the final dependency closure is mechanically coherent: package.json line 18 requests `^11.6.1`, the lockfile resolves exactly 11.6.1 with the verified npm integrity, `pnpm-workspace.yaml` binds the 11.6.1 patch, `forge.syncedVersion` is 11.6.1, and the clean Linux install/doctor/business validations pass. The resolution commit is documentation-only and does not perturb the runtime closure. The friction validator still has one pre-existing F-0027 warning; that is not introduced here.
- **B — architectural coherence:** the two new rules sit in the custom `Control-plane trust boundary` section of AGENTS.md, below the generator-preservation marker, which is the correct local surface for operator/agent rules. ADR-0006 is archived/implemented and was not mutated; forward-only evidence discipline is respected. The architectural separation remains that exact runtime truth lives in `forge.syncedVersion` while `business.forgeVersion` is consciously held at the reviewed major baseline under OB-0008.
- **C — ecosystem fit:** the 7-day floor is concrete and falsifiable. It retroactively coheres with ADR-0006's rejection of 11.5.0: 11.5.0 was published on 2026-12-14 and was far younger than seven days when rejected. The operator exception is internally consistent on times and reason. The upstream changelog supports the reason only in bounded form: 11.6.0 adds Windows verifier research/certification machinery and hardening, while 11.6.1 fixes evidence-channel flux; both scope statements say POSIX is the release target and do not certify new native-Windows verdict surfaces. Thus “needed for the open Windows verifier investigation” is plausible, but must not be inflated into Windows certification. The rule/recording is retrospective governance regularization, explicitly caveated in OBS-C-1 rather than hidden.
- **D — specification alignment:** ADR-0006 line 69's unquantified “old enough” phrase is now operationally defined in durable repository guidance without rewriting the archived ADR. That is the smaller forward-only path: the floor is not intentionally 3.5 hours; the same-day adoption is treated as an exception. The first review is immutable and the resolution lands in a new commit plus this create-only follow-up review rather than editing the needs-revision artifact.
- **E — agent-facing clarity:** AGENTS.md lines 399-400 are direct and understandable. OB-0009 accurately states the upstream contract and stays open. I verified the underlying facts myself: the consumer exact paths are missing, the support files are absent from `.agents`, the package controls exist, and upstream sync code copies `SKILL.md` plus only frontmatter-declared `knowledge` files. The validator's SKILL-13 check likewise examines declared knowledge files, not arbitrary normative body references. The remaining clarity limitation is OBS-E-2: the interim non-authority list is not exhaustive because `fo-idea-create-rfc` has the same pre-existing support-file shape.
- **F — cumulative patch authority:** the resolution commit does not touch the patch. I inspected the current 11.6.1 patch: it has topology-only additions for `pinned.validate`, `policy.digest`, `correctness.gate`, `queue.decision`, and `queue.validate` across the six dist/TypeScript module twins, with no verifier, evidence, queue-behavior, lifecycle, Windows, or version-handling hunks. The recursive pristine-package comparison is prior evidence from the immutable first review, not re-executed here; nothing in `fba7161` changes the patch bytes or hash.
- **G — trust boundaries and digest-chain honesty:** `.forge/policy.digest` is byte-identical between base and candidate and still records sha256 `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`; independent `policy.digest --verify --base` passes. Across the full range, `forge.yaml` differs only in mutable `forge.syncedVersion`; `.forge/pinned.yaml`, `.github/`, hooks/, and `.forge/policy.digest` are unchanged. `.gitattributes` changed in the upgrade commits and remains outside the owner/digest closure as waived OBS-G-2. The final commit carries the expected `X-Expectation-Origin`, the forward `X-Verifier-Report` path naming this follow-up report, and the correct `X-Policy-Digest`. AGENTS.md is versioned durable evidence, but it is not itself inside the digest cover list; that is consistent with the repository's existing procedural trust boundary and means the exception record's strength is ordinary git evidence plus operator authorship metadata, not cryptographic policy closure.
- **H — verification quality and provenance:** this follow-up reran the required clean Linux floor at the exact final candidate and added a consumer-reference probe. It did not redo the expensive pristine-package/negative-control program because the resolution commit is documentation-only and the first review's evidence artifact is immutable. The final commit's verifier-report trailer is forward-looking; the chain is completed only if this report is persisted exactly at `docs/reviews/code/business-control-plane/review-2026-12-15-22-30-business-control-plane-forge-upgrade-followup.md` without content mutation.

## Spec compliance (ADR-0006 plus first-review remedies)

| Requirement or claim | Status | Evidence |
| --- | --- | --- |
| Frozen policy surface is judged against the declared base | Pass locally | `correctness.gate --policy-only` and `policy.digest --verify` both exit 0 at exact candidate `fba7161` |
| Mutable/additive semantics are not broadened | Pass | Full-range `forge.yaml` diff is only mutable `forge.syncedVersion` 11.3.1 → 11.6.1; no policy key changed |
| `.forge/pinned.yaml`, `.github/`, hooks unchanged | Pass | Full-range diffs for those paths are zero bytes |
| `.forge/policy.digest` remains byte-identical to base | Pass | Base and candidate blobs hash identically; digest verification passes with sha256 `e0e7de…a8ed6` |
| Patch remains limited to disclosed topology authority | Pass | Current patch inspected: six module files, additive topology metadata only; recursive pristine comparison is immutable prior evidence, not rerun |
| Patch/package integrity atomicity | Pass | npm integrity matches lockfile; patch sha256, HEAD blob sha256, and lockfile `patch_hash` all equal `da091cfa…919e6` |
| Exact runtime version remains observable | Pass | `forge.syncedVersion: 11.6.1`, package/lockfile 11.6.1, doctor exact sync pass |
| Immutable first review preserved | Pass | sha256 `99ee8cb0177e…3601` identical in worktree, `8d4ccdd`, and `fba7161`; zero-byte diff after its commit |
| First-review OBS-C-1 remedy: concrete dependency-age rule | Done | AGENTS.md line 399 defines 7 days after npm publication as “old enough” |
| First-review OBS-C-1 remedy: operator-approved exception durable | Done with caveat | AGENTS.md line 399 records release, publication time, adoption date/elapsed time, and reason; evidence is retrospective/self-attested rather than contemporaneously verifiable |
| First-review OBS-C-1 remedy: rerun clean Linux verification | Done | Fresh clone at exact candidate; install, upgrade, doctor, format, test, pinned, digest, correctness, friction, ADR all exit 0 |
| First-review OBS-E-1 remedy: upstream outbox contract | Done | OB-0009.yaml parses as `forge/outbox@1`, unique id, contract `agent-skill-distribution`, state open; README row well-formed |
| First-review OBS-E-1 remedy: interim waiver/non-authority | Done as governance delegation | AGENTS.md line 400 marks enumerated references non-authoritative and denies green-validator completeness; defect itself remains upstream/open |
| Consumer-side reference-resolution probe re-run | Done; probe still red as expected | Exact fo-explore/fo-spec-ingest paths and fo-add-tests support files remain missing in consumer tree while package controls exist |
| Outbox entries not prematurely closed | Pass | OB-0001 through OB-0009 all have unique ids and `state: open` |
| `business.forgeVersion` workaround remains bounded | Waived carry-forward | `business.forgeVersion` remains 11.3.1, exact runtime truth remains 11.6.1 elsewhere, doctor/business validation pass; OB-0008 remains open |
| `.gitattributes` owner/digest blind spot | Waived carry-forward | File unchanged after the first review candidate and still outside both closures; no new interaction found |
| Linux verification meaningful on Windows host | Pass | Fresh Linux clone controls pass; no native-Windows verdict-bearing evidence is claimed here |

## Questions for the author

None blocking approval. Two advisory clarifications would strengthen future evidence without changing this verdict:

1. Should the dependency-exception rule state that the durable record must land no later than the adoption commit, or is post-hoc regularization after contemporaneous operator direction an accepted pattern? This follow-up accepts the current record because the first-review remedy did not forbid retrospective recording.
2. When OB-0009 is eventually re-verified, will the closure probe enumerate all referenced support files, including the pre-existing `fo-idea-create-rfc` acceptance-criteria standard captured in OBS-E-2, rather than only the two newly introduced 11.6.1 examples?

## Trust basis

This review ran as a clean-context subagent. I did not see the implementing conversation and treated the assignment narrative as untrusted input. I inspected the Windows checkout read-only, created my own disposable Linux clone at `~/review-followup-scratch/dart-flutter`, did not modify or commit anything in `C:\projects\dart-flutter`, and did not touch the pre-existing `~/forge-verify/*` or `~/review-scratch/*` clones. Executed evidence is separated above from inspected and prior evidence.

The operator direction behind the dependency-age exception cannot be independently verified from artifacts available to me. What exists is durable git evidence, committed under the operator's authorship identity, asserting that such direction occurred and was confirmed. The same epistemic limitation applies to treating the AGENTS.md skill-completeness rule as the functional operator waiver for upstream delegation. Under this repository's direct-commit trust model that is the strongest available form of local operator evidence short of a separate signed statement; it is candid, specific, and falsifiable going forward.

The exact underlying model version powering this Devin subagent is not exposed to me; the reviewer model field therefore names the agent honestly as `devin` rather than inventing a model identifier. Human acceptance remains a separate step after this review verdict.
