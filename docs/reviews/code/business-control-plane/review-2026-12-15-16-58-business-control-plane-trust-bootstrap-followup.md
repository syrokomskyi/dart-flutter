---
reviewId: REVIEW-CODE-2026-12-15-55
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: subagent
  model: unknown
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
diffRange: 3056dac6058a7c61b8d55f664bd8e2843fbd2480..82915c8f3017db4f61c162c962b7dc1bfc489038
candidateSha: 82915c8f3017db4f61c162c962b7dc1bfc489038
adrId: ADR-0006
filesReviewed:
  - .forge/pinned.yaml
  - .forge/policy.digest
  - .gitattributes
  - .github/CODEOWNERS
  - .github/workflows/ci.yml
  - .github/workflows/forge-policy.yml
  - .gitignore
  - .npmrc
  - .prettierignore
  - AGENTS.md
  - NEXT_STEPS.md
  - PREFERENCES.md
  - docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
  - docs/adrs/archive/implemented/adr-0005-render-the-readme-fleet-products-table-from-roster-data.md
  - docs/dart-flutter-plugin/01-plugin-architecture.md
  - docs/dart-flutter-plugin/02-dart-plugin-spec.md
  - docs/dart-flutter-plugin/03-flutter-plugin-spec.md
  - docs/dart-flutter-plugin/04-fleet-migration-findings.md
  - docs/dart-flutter-plugin/README.md
  - docs/frictions/F-0002.yaml
  - docs/frictions/F-0022.yaml
  - docs/frictions/F-0044.yaml
  - docs/frictions/F-0045.yaml
  - docs/handoffs/handoff-2026-12-15-session-adr-0005-readme-roster-sync.md
  - docs/metrics/sessions/2026-12-15-13-30-00-a4df61.metrics.yaml
  - docs/outbox/OB-0006.yaml
  - docs/outbox/OB-0007.yaml
  - docs/outbox/README.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-15-55-business-control-plane-trust-bootstrap.md
  - docs/sessions/2026-12-15-13-30-00-a4df61.md
  - forge.yaml
  - package.json
  - patches/@warpgogol__forge@11.3.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - scripts/clean.mjs
  - node_modules/@warpgogol/forge/docs/reference/trust-boundary.md
  - node_modules/@warpgogol/forge/os/core/core.module.ts
  - node_modules/@warpgogol/forge/os/correctness/correctness.module.ts
  - node_modules/@warpgogol/forge/os/queue/queue.module.ts
contractSemantics: reviewed
contractImpactSurfaces:
  - .forge/pinned.yaml
  - .forge/policy.digest
  - .github/CODEOWNERS
  - .github/workflows/ci.yml
  - .github/workflows/forge-policy.yml
  - .npmrc
  - forge.yaml
  - package.json
  - patches/@warpgogol__forge@11.3.1.patch
  - pnpm-lock.yaml
  - pnpm-workspace.yaml
  - docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
  - docs/outbox/OB-0006.yaml
  - docs/outbox/README.md
  - docs/reviews/code/business-control-plane/review-2026-12-15-15-55-business-control-plane-trust-bootstrap.md
  - node_modules/@warpgogol/forge/docs/reference/trust-boundary.md
observations:
  - id: OBS-F-1
    kind: finding
    axis: F
    severity: warning
    status: resolved
    location:
      path: patches/@warpgogol__forge@11.3.1.patch
      line: 50
    claim: >-
      The cumulative pnpm patch still declares `topology: { controlPlane: "allow" }` for
      `queue.decision` and `queue.validate` in both the dist and TypeScript twins (patch lines
      50/58 and 164/172), although the original ADR-0006 wording authorized a patch that declared
      control-plane topology only for `correctness.gate`, `pinned.validate`, and `policy.digest`.
      These queue grants are inherited from the parent patch rather than introduced by the
      bootstrap delta, but the candidate rebinds the lockfile to the whole cumulative patch; the
      reviewed runtime authority is therefore broader than the originally written decision.
    fix: >-
      Either remove the queue topology hunks and refresh the patch, lockfile, digest, and Linux
      positive/negative controls, or explicitly amend ADR-0006 and the upstream outbox contract to
      accept `queue.decision` and `queue.validate` as a separate reviewed control-plane topology
      exception with reasons; then rerun the same verification program.
    resolution: >-
      Resolved in `728c29c` by the explicit-amendment path. ADR-0006 line 41 now separates the
      narrow bootstrap delta from the cumulative patch and states why the pre-existing
      `queue.validate`/`queue.decision` allowances are control-plane-owned governance artifacts;
      OB-0006 inventories all five commands and the outbox README row was updated. Independent
      npm-package inspection confirmed that Forge 11.5.0 and 11.6.1 still place all five commands
      in the unknown control-plane topology set, so leaving OB-0006 open is accurate. The patched
      11.3.1 runtime in `node_modules` contains exactly the three policy-command grants plus the
      two disclosed queue grants, and the full-base positive controls pass at `82915c8`.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: resolved
    location:
      path: .github/CODEOWNERS
      line: 25
    claim: >-
      The owner-reviewed install/dependency closure omitted `/.pnpmfile.cjs`. pnpm 10.33.0 loads
      a root `.pnpmfile.cjs` automatically even for `pnpm install --frozen-lockfile`; a disposable
      probe whose `preResolution` hook threw was executed and failed the install before dependency
      resolution. A future change could therefore introduce executable install hooks that mutate
      configuration, lockfile resolution, fetchers, or package import behavior without triggering
      the CODEOWNERS owner review required by AC-5.
    fix: >-
      Add exact CODEOWNERS ownership for `/.pnpmfile.cjs` (and proactively `/.pnpmfile.mjs` for
      the next pnpm major) or explicitly disable and document pnpmfile loading with a verified
      fail-closed configuration; keep every such install hook path inside the owned closure.
    resolution: >-
      Resolved in `82915c8`. `.npmrc` line 2 now sets `ignore-pnpmfile=true`; CODEOWNERS lines
      24-26 own `/.npmrc`, `/.pnpmfile.cjs`, and `/.pnpmfile.mjs`, with lines 19-20 documenting
      the defense-in-depth intent; ADR-0006 gained AC-7; and the policy digest was re-attested as
      `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`. Independent Linux probes
      under pnpm 10.33.0 showed the negative control loading and executing a throwing hook when
      the setting was removed, while the repository configuration installed successfully and the
      hook file was not even loaded (both load and execution markers absent).
  - id: OBS-G-2
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
      line: 64
    claim: >-
      GitHub branch protection, required status checks, CODEOWNERS platform enforcement, and
      `flow.push` integration are not active yet. Until that follow-up lands, direct pushes and
      self-written provenance trailers can still bypass the external review boundary; the commit
      bootstraps the in-repo and workflow machinery but does not by itself make that machinery
      platform-binding.
    resolution: >-
      Waived for this bootstrap scope: ADR-0006 lines 43 and 64 explicitly defer platform
      hardening and disclose the direct-push residual.
  - id: OBS-G-3
    kind: note
    axis: G
    severity: observation
    status: waived
    location:
      path: docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
      line: 65
    claim: >-
      `pinned.validate --mode ci` inspects `HEAD~1..HEAD`, not every commit in a multi-commit push
      range. A pinned documentation/template mutation contained only in an earlier commit can
      escape that particular layer when a later commit is the push tip; the correctness gate and
      policy digest still re-judge the separate RFC-1616 policy freeze surface across the full
      base range.
    resolution: >-
      Waived as explicitly disclosed technical debt in ADR-0006 line 65; a custom per-commit or
      base-range pinned audit remains follow-up hardening.
---

# Code review: control-plane trust bootstrap follow-up `3056dac..82915c8`

Diff scope: the complete 14-commit range `3056dac6058a7c61b8d55f664bd8e2843fbd2480..82915c8f3017db4f61c162c962b7dc1bfc489038`, including the ADR-0005 lifecycle/session evidence, formatting baseline, trust bootstrap, immutable first review `REVIEW-CODE-2026-12-15-54`, and the two review-resolution commits. The candidate is exactly `82915c8f3017db4f61c162c962b7dc1bfc489038`.

## Verdict: approved (blockLevel: pass)

Both open findings from the first review are honestly resolved, and no new open governance bypass was found in the full range. OBS-F-1 was resolved by making the cumulative queue topology explicit in ADR-0006 and OB-0006 rather than hiding it in patch bytes; OBS-G-1 was resolved by disabling pnpmfile execution, owning the hook paths, re-attesting the digest, and proving the behavior with positive and negative install probes. The remaining platform-enforcement and pinned-validation limitations are the same consciously disclosed, waived residuals from the first review — not new hidden defects.

## Mechanical floor

Pass in a clean disposable Linux/WSL clone at the exact candidate, using Node.js v24.14.0 and pnpm 10.33.0. The clone started with zero tracked dirty lines.

Independently executed evidence:

- `git diff --check 3056dac6058a7c61b8d55f664bd8e2843fbd2480..82915c8f3017db4f61c162c962b7dc1bfc489038` — pass.
- `pnpm install --frozen-lockfile` — pass; 234 packages installed, lockfile up to date.
- `pnpm exec forge upgrade` — exit 0 and no tracked dirt; it warned that Forge 11.6.1 exists but did not upgrade the pinned 11.3.1 closure.
- `pnpm exec forge doctor` — pass, all checks.
- `pnpm format:check` — pass.
- `pnpm test` — pass, 1 test file / 1 test.
- `actionlint` v1.7.12 over `.github/workflows/ci.yml` and `.github/workflows/forge-policy.yml` — 0 errors; its optional shellcheck/pyflakes rules were disabled because those executables were not installed in the disposable environment.
- Full-range policy controls: `correctness.gate --policy-only --base 3056dac...` passed with 0 errors, 0 warnings, and 0 weakenings; `pinned.validate --mode ci` passed with no violations; `policy.digest --verify` and `policy.digest --verify --base 3056dac...` passed.
- Independent recomputation of the policy-digest canonicalization reproduced recorded sha256 `e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6` and the recorded cover list exactly.
- Negative frozen-workflow control: a committed unreviewed mutation of `.github/workflows/ci.yml` made `correctness.gate --policy-only --base 3056dac...` fail with CORR-GATE-02 (`frozen file .github/workflows/ci.yml changed without the verifier trailer pair`) and made `policy.digest --verify --base 3056dac...` fail with `policy surface advanced without attestation`.
- Negative pinned-file control: a committed mutation of `docs/rfcs/rfc-0000-template.md` made `pinned.validate --mode ci` fail with one `modify` freeze violation.
- pnpmfile negative control: with `ignore-pnpmfile=true` removed, a root `.pnpmfile.cjs` was loaded, its `preResolution` hook executed, the install exited 1, and the error text `pnpmfile probe executed` / `pnpmfile load probe executed` appeared.
- pnpmfile positive control: with the repository `.npmrc` restored, the same hook file present at the root did not execute; the stronger load probe showed even the top-level load marker was absent while `pnpm install --frozen-lockfile` exited 0.
- `pnpm exec forge adr.validate --id ADR-0006 --json` — pass, zero violations.

Independently inspected evidence:

- The final commit trailer block contains `X-Expectation-Origin: independent-verifier`, this exact report path in `X-Verifier-Report`, and `X-Policy-Digest: e0e7de521d3ab0bb3871b58707c754a8924e155e44f03b95c9b6a7a6362a8ed6`; neither attestation commit uses a non-default encoding header.
- `forge.yaml` is byte-identical between push base and candidate and still has no `project.owner` key.
- The patch file sha256 remains `0fa70663e7abdada1cd2a5b0511f3eaee1376989b925f9bef7fc68127df96564`, matching the lockfile patch hash.
- Frozen-file last-touch inspection: `.github/CODEOWNERS` was last touched by `82915c8` with the verifier trailer pair; `.forge/pinned.yaml` and both workflows were last touched by `9048aa6` with the first review's verifier trailer pair; `forge.yaml` and both hooks were untouched in the range.
- The installed patched 11.3.1 runtime carries `controlPlane: "allow"` for `pinned.validate`, `policy.digest`, `correctness.gate`, `queue.decision`, and `queue.validate` in the TypeScript module twins, matching the reviewed patch and the amended ADR inventory.
- The npm tarballs for Forge 11.5.0 and 11.6.1 still list all five commands (`correctness.gate`, `pinned.validate`, `policy.digest`, `queue.decision`, `queue.validate`) in the unknown topology set. Therefore OB-0006 remains an honest open upstream contract; 11.6.1 being newer does not satisfy it.
- The immutable first review file is unchanged after its commit `43353cb` in the candidate range.

Windows/platform caveat:

In the primary Windows checkout, `correctness.gate` fails closed with CORR-GATE-01 because an evidence-bound git read is refused in the current multi-session Windows environment. That is the documented Windows evidence-verifier contention/false-positive class, not a defect shown in the candidate diff; it does mean the positive gate evidence used here comes from the clean Linux clone rather than the Windows primary.

Not verified:

- No real GitHub Actions run, branch-protection setting, required-check setting, or operator push was observable from this offline working copy; the local clone has no configured `origin`.
- The ADR acceptance checkboxes remain unchecked because ADR-0006 is still `accepted`, not `implemented`. This review supplies evidence but does not stamp or implement the ADR.

## Axis notes

- **A — Structural correctness:** the workflow base resolver validates hexadecimal object ids, rejects non-ancestors, strips only the checkout credential key, and fails closed on unexpected git-config errors. The YAML parses cleanly under actionlint. The final `.npmrc`/CODEOWNERS/digest delta is small and internally consistent.
- **B — DNA alignment:** no invariants file — invariant alignment skipped (`bindings.paths.invariantsFile` is null).
- **C — Ecosystem fit:** the workflow now uses the upstream trust-boundary command shape, the dependency/install closure is owner-designated including pnpmfile paths, and the upstream topology gap is represented as an open outbox contract. The non-trust files in the range are ADR-0005 lifecycle evidence, session/friction/handoff records, memory-rule updates, and Prettier normalization; they do not alter `forge.yaml`, hooks, or the policy verifier logic.
- **D — Forward-only compliance:** no compatibility shim or dual governance path was added. The local Forge patch remains explicitly temporary and inventory-backed; the queue exception is now part of the current contract rather than a legacy parallel interpretation.
- **E — Agent-facing clarity:** ADR-0006 now accurately distinguishes the narrow bootstrap delta from the cumulative patch, names all five affected commands, and records AC-7. CODEOWNERS comments accurately state that `.npmrc` disables automatic pnpmfile execution while the hook paths remain owned as defense in depth.
- **F — Pragmatism:** the resolution chose the smaller honest path: amend the decision/outbox inventory and disable a hook mechanism the repository does not use. It did not chase the newly published 11.6.1, which is both too new under the dependency rule and still missing the required topology. The full-range diff contains formatting noise, but the authority-bearing delta remains narrow.
- **G — Blind spots:** the automatic install-hook path is now disabled and independently load-tested. The remaining trust limitation is explicit: `.npmrc` is pinned only in `protect` mode and is not itself byte-frozen or inside `.forge/policy.digest`'s cover list, so modification is allowed by local pinned validation and relies on CODEOWNERS owner review; before branch protection that review is procedural rather than platform-enforced. This is consistent with ADR-0006's deliberately conservative scope and is covered by waived OBS-G-2, but it is not a cryptographic guarantee.
- **H — Fracture inference:** the final commit's digest, trailer, lockfile hash, and positive/negative control claims were independently reproduced rather than accepted narratively. The forward-looking report trailer now points at this persisted report. The unchecked ADR acceptance boxes are consistent with the ADR's still-`accepted` lifecycle state and do not represent a hidden completion claim.

## Spec compliance (spec: ADR-0006 plus first-review remedy)

| Requirement from the spec | Status | Evidence |
| --- | --- | --- |
| Pin `pnpm@10.33.0` through `packageManager` | Done | `package.json` line 6 carries `packageManager: pnpm@10.33.0`; Linux install used pnpm 10.33.0 |
| Deploy Forge skills with `forge upgrade` before `forge doctor` | Done | `.github/workflows/ci.yml` adds the upgrade step before doctor; clean Linux clone passed both |
| Prettier-clean baseline with evidence-aware exclusions | Done | Linux `pnpm format:check` passed; exclusions are limited to generated/evidence/machine-owned paths plus the pnpm-owned lockfile and scratch captures |
| Bootstrap patch delta limited to the three policy commands | Done | The candidate-added hunks are only `correctness.gate`, `pinned.validate`, and `policy.digest`; the two older queue grants are now explicitly disclosed rather than hidden |
| Inventory all five upstream topology gaps | Done | ADR-0006 line 41, OB-0006, and the outbox README name the three policy commands plus `queue.validate` and `queue.decision`; npm 11.5.0/11.6.1 inspection confirms the gap remains upstream |
| Activate `.forge/pinned.yaml` and `.forge/policy.digest` | Done | Both files exist; digest verification and independent recomputation pass at the final digest |
| Replace CODEOWNERS placeholder with `@syrokomskyi` | Done | All policy-surface and install-closure entries name `@syrokomskyi` |
| Keep install/dependency closure owner-reviewed | Done | `package.json`, lockfile, workspace file, `.npmrc`, both pnpmfile hook paths, and `patches/` are owned in `.github/CODEOWNERS` lines 21-27 |
| Resolve a validated immutable ancestor base | Done | PRs use `pull_request.base.sha`; pushes use `event.before`; malformed, zero, or non-ancestor bases fail closed |
| Do not change `project.owner` or existing `forge.yaml` policy keys | Done | `forge.yaml` is byte-identical across the full range and has no `project.owner` |
| AC-1 clean Linux CI floor | Done locally | install, upgrade, doctor, format, and test all passed in the disposable Linux clone; hosted CI was not observable |
| AC-2 Linux policy commands against pre-bootstrap base | Done locally | the exact three commands passed against base `3056dac...` at candidate `82915c8` |
| AC-3 unreviewed frozen workflow mutation fails closed | Done locally | correctness gate and digest both failed on the committed negative-control probe |
| AC-4 no policy-key or owner change | Done | full-range `forge.yaml` bytes unchanged |
| AC-5 CODEOWNERS owner coverage | Done | policy surface plus authority-bearing install/dependency closure are owner-designated, including pnpmfile paths |
| AC-6 open outbox entry | Done | OB-0006 is present and `state: open` |
| AC-7 throwing root pnpmfile is prevented | Done locally | negative control executed without the setting; with the repository setting the install passed and neither hook-load nor hook-execution markers appeared |
| First-review OBS-F-1 remedy | Done | explicit ADR/outbox amendment path implemented and re-verified |
| First-review OBS-G-1 remedy | Done | disablement plus ownership plus re-attestation implemented and re-verified |

## Questions for the author

None for this bootstrap scope. The already-declared follow-up is operational rather than a review question: configure GitHub branch protection/required checks and integrate `flow.push` before treating CODEOWNERS, trailers, or the digest as platform-binding.

## Trust basis

This review ran as a clean-context subagent with artifact-based inputs and independent command execution. It did not treat commit messages, ADR prose, or the prior review's conclusions as evidence. Executed evidence (Linux positive controls, negative controls, install-hook probes, digest recomputation, formatting, tests, ADR validation, and actionlint) is distinguished above from merely inspected evidence (diffs, trailers, npm package contents, CODEOWNERS/pinned/digest text, and runtime patch contents).

The trust boundary represented by this series is real but limited. Commit trailers are provenance hints, not proof of authorship; `.forge/policy.digest` is bookkeeping that becomes meaningful only with owner review and external CI; the Forge executable under test is itself part of the reviewed dependency closure; and platform enforcement is intentionally deferred. This report is the file named by the candidate's forward-looking `X-Verifier-Report` trailer, but the reviewer did not commit it or any other file. Human acceptance remains required before ADR-0006 can honestly move to implemented state.
