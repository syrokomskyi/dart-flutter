---
reviewId: REVIEW-CODE-2026-12-15-54
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: subagent
  model: unknown
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
diffRange: 7ee3173c7b46220eee60c65f55be8b311ee95399..9048aa6078f86526bb871cb0121e58ba98160851
candidateSha: 9048aa6078f86526bb871cb0121e58ba98160851
adrId: ADR-0006
filesReviewed:
  - .forge/pinned.yaml
  - .forge/policy.digest
  - .github/CODEOWNERS
  - .github/workflows/ci.yml
  - .github/workflows/forge-policy.yml
  - patches/@warpgogol__forge@11.3.1.patch
  - pnpm-lock.yaml
  - forge.yaml
  - package.json
  - pnpm-workspace.yaml
  - .npmrc
  - .prettierignore
  - docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
  - docs/outbox/OB-0006.yaml
  - node_modules/@warpgogol/forge/docs/reference/trust-boundary.md
  - node_modules/@warpgogol/forge/os/core/handlers/pinned-validate.ts
  - node_modules/@warpgogol/forge/os/core/handlers/pinned-check.ts
  - node_modules/@warpgogol/forge/os/correctness/gate/frozen.ts
  - node_modules/@warpgogol/forge/os/correctness/gate/repo.ts
contractSemantics: reviewed
contractImpactSurfaces:
  - .github/workflows/forge-policy.yml
  - .github/workflows/ci.yml
  - .github/CODEOWNERS
  - .forge/pinned.yaml
  - .forge/policy.digest
  - forge.yaml
  - patches/@warpgogol__forge@11.3.1.patch
  - pnpm-lock.yaml
  - docs/adrs/adr-0006-bootstrap-the-control-plane-trust-boundary.md
  - docs/outbox/OB-0006.yaml
  - node_modules/@warpgogol/forge/docs/reference/trust-boundary.md
observations:
  - id: OBS-F-1
    kind: finding
    axis: F
    severity: warning
    status: open
    location:
      path: patches/@warpgogol__forge@11.3.1.patch
      line: 50
    claim: >-
      The cumulative pnpm patch still declares `topology: { controlPlane: "allow" }` for
      `queue.decision` and `queue.validate` in both the dist and TypeScript twins (patch lines
      50/58 and 164/172), although ADR-0006 line 41 authorizes a patch that declares control-plane
      topology only for `correctness.gate`, `pinned.validate`, and `policy.digest`. These queue
      grants are inherited from the parent patch rather than introduced by the candidate delta,
      but the candidate rebinds the lockfile to the whole cumulative patch; the reviewed runtime
      authority is therefore broader than the governing decision. `queue.decision` is also a
      write-capable governance command, so this is not a dead or cosmetic expansion.
    fix: >-
      Either remove the queue topology hunks and refresh the patch, lockfile, digest, and Linux
      positive/negative controls, or explicitly amend ADR-0006 and the upstream outbox contract to
      accept `queue.decision` and `queue.validate` as a separate reviewed control-plane topology
      exception with reasons; then rerun the same verification program.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: open
    location:
      path: .github/CODEOWNERS
      line: 19
    claim: >-
      The owner-reviewed install/dependency closure omits `/.pnpmfile.cjs`. pnpm 10.33.0 loads a
      root `.pnpmfile.cjs` automatically even for `pnpm install --frozen-lockfile`; a disposable
      probe whose `preResolution` hook threw was executed and failed the install before dependency
      resolution. A future change can therefore introduce executable install hooks that mutate
      configuration, lockfile resolution, fetchers, or package import behavior without triggering
      the CODEOWNERS owner review required by AC-5.
    fix: >-
      Add exact CODEOWNERS ownership for `/.pnpmfile.cjs` (and proactively `/.pnpmfile.mjs` for
      the next pnpm major) or explicitly disable and document pnpmfile loading with a verified
      fail-closed configuration; keep every such install hook path inside the owned closure.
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

# Code review: control-plane trust bootstrap `7ee3173..9048aa6`

Diff scope: candidate commit `9048aa6078f86526bb871cb0121e58ba98160851` against parent `7ee3173c7b46220eee60c65f55be8b311ee95399`, with trust evidence additionally judged against the supplied pre-bootstrap push base `3056dac6058a7c61b8d55f664bd8e2843fbd2480`. The later foreign commit `77677cec26f8253f44085e7c1f39e4f6fe97af54` only adds `docs/handoffs/handoff-2026-12-15-session-adr-0005-readme-roster-sync.md` and does not change the reviewed implementation surface.

## Verdict: needs-revision (blockLevel: warning)

The bootstrap is largely sound and its positive and negative Linux controls pass, but two open warning findings prevent approval. The cumulative Forge patch is broader than ADR-0006's "only three policy commands" topology scope because it still enables two queue commands at the control-plane root, and the CODEOWNERS install closure misses the automatically executed root `.pnpmfile.cjs` hook path.

## Mechanical floor

Pass, with the platform caveat stated below.

Verified in the primary Windows checkout:

- `pnpm format:check` — pass.
- `pnpm exec forge policy.digest` — pass, sha256 `084b1965b343025eea1759bd124306c60b7ea7a80102d6f342612358ccccf115`.
- `pnpm exec forge policy.digest --verify` — pass.
- `pnpm exec forge policy.digest --verify --base 3056dac6058a7c61b8d55f664bd8e2843fbd2480` — pass.
- `pnpm exec forge pinned.validate --mode ci` — pass, no violations.
- Independent recomputation of the policy digest canonicalization — reproduced exactly `084b1965b343025eea1759bd124306c60b7ea7a80102d6f342612358ccccf115` over `.forge/pinned.yaml`, `.github/CODEOWNERS`, both workflows, `forge.yaml`, and both hook files.
- `sha256sum patches/@warpgogol__forge@11.3.1.patch` — `0fa70663e7abdada1cd2a5b0511f3eaee1376989b925f9bef7fc68127df96564`, exactly matching every `patch_hash` occurrence and the patched-dependencies entry in `pnpm-lock.yaml`.
- `git diff --check` for both the candidate diff and the full push-base range — pass.
- `git merge-base --is-ancestor` checks — the supplied base is an ancestor of the candidate and of the later foreign head; the candidate is an ancestor of that head.
- `git interpret-trailers` / `%(trailers)` parsing — the candidate carries a real final trailer block with `X-Expectation-Origin: independent-verifier`, this report path in `X-Verifier-Report`, and `X-Policy-Digest: 084b1965b343025eea1759bd124306c60b7ea7a80102d6f342612358ccccf115`; no non-default commit encoding is present.

Verified in a clean disposable Linux/WSL clone using Node.js v24.24.0 and pnpm 10.33.0:

- `pnpm install --frozen-lockfile` — pass.
- `pnpm exec forge upgrade` — exit 0; it warns that Forge 11.5.0 exists but leaves the tracked tree clean.
- `pnpm exec forge doctor` — all checks pass.
- `pnpm format:check` — pass.
- `pnpm test` — pass, 1 test file / 1 test.
- `actionlint` v1.7.12 over `.github/workflows/ci.yml` and `.github/workflows/forge-policy.yml` — pass.
- Exact AC-2 positive controls at the candidate: `correctness.gate --policy-only --base 3056dac...` pass, `pinned.validate --mode ci` pass, and `policy.digest --verify --base 3056dac...` pass.
- The same three positive controls at later foreign head `77677ce` — pass.
- Exact AC-3 negative control: a committed unreviewed mutation of `.github/workflows/ci.yml` made `correctness.gate --policy-only` fail with CORR-GATE-02 (`frozen file .github/workflows/ci.yml changed without the verifier trailer pair`) and made `policy.digest --verify --base` fail with `policy surface advanced without attestation`.
- Pinned-file negative control: a committed mutation of `docs/rfcs/rfc-0000-template.md` made `pinned.validate --mode ci` fail with one freeze violation.
- `.pnpmfile.cjs` probe: adding a temporary root pnpmfile whose `preResolution` hook threw made `pnpm install --frozen-lockfile` execute the hook and fail with `pnpmfile probe executed`; the probe file was removed and the disposable clone restored.

Not verified:

- No real GitHub Actions run, branch-protection setting, required-check setting, or explicit operator push was observable from this offline working copy. The local clone has no configured `origin`.
- The ADR acceptance checkboxes remain unchecked in the accepted ADR; this review supplies local evidence but does not stamp or implement the ADR.

## Axis notes

- **A — Structural correctness:** the workflow base resolution validates hexadecimal object ids, requires ancestry with `git merge-base --is-ancestor`, strips only the checkout credential key, and fails closed on unexpected git-config errors. The YAML is accepted by actionlint. No dead or unrelated workflow logic was found.
- **B — DNA alignment:** no invariants file — invariant alignment skipped (`bindings.paths.invariantsFile` is null).
- **C — Ecosystem fit:** the workflow now matches the upstream trust-boundary command shape (`correctness.gate --policy-only`, `pinned.validate --mode ci`, `policy.digest --verify --base`). CODEOWNERS correctly covers `forge.yaml`, `.forge/`, hooks, workflows, itself, and the current package-manager closure, but OBS-G-1 leaves one automatically executed pnpm input outside that closure.
- **D — Forward-only compliance:** no compatibility shim or dual path was added. The local Forge patch is explicitly treated as temporary and backed by open outbox entry OB-0006 rather than a silent permanent fork.
- **E — Agent-facing clarity:** the workflow comments accurately explain credential stripping and immutable-base anchoring. `.forge/policy.digest` has a clear schema, attester, timestamp, hash, and cover list. The ADR's patch-scope wording is nevertheless materially incomplete because it mentions the heartbeat/Windows evidence fixes but not the pre-existing queue topology grants.
- **F — Pragmatism:** OBS-F-1 is the scope finding. The candidate delta itself is narrow — 82 insertions and zero deletions in the patch file, adding topology declarations only to the three policy commands — but the cumulative patch it adopts still carries the older queue grants. The patch hash and lockfile are atomic and consistent.
- **G — Blind spots:** OBS-G-1 is the install-hook blind spot. The disclosed platform-enforcement and multi-commit pinned-validation limitations are recorded as waived notes OBS-G-2/OBS-G-3, not hidden defects. Nonexistent pinned paths (`docs/audits/audit-0000-template.md`, `docs/architecture-dna.md`, and `missions/`) are benign forward-pins: they do not restrict current content and do not create false violations.
- **H — Fracture inference:** the commit's digest, trailer, lockfile hash, and positive/negative control claims were independently reproduced rather than accepted narratively. The unchecked ADR acceptance boxes are consistent with its still-`accepted` lifecycle state. The main fracture is the mismatch between the ADR's narrow patch narrative and the broader cumulative patch bytes.

## Spec compliance (spec: ADR-0006)

| Requirement from the spec | Status | Evidence |
| --- | --- | --- |
| Pin `pnpm@10.33.0` through `packageManager` | Done | `package.json` carries `packageManager: pnpm@10.33.0`; Linux install used exactly 10.33.0 |
| Deploy Forge skills with `forge upgrade` before `forge doctor` | Done | `.github/workflows/ci.yml` adds the upgrade step before doctor; clean Linux clone passed both |
| Prettier-clean baseline with evidence-aware exclusions | Done | Linux and Windows `pnpm format:check` pass; tracked ignore surface is limited to generated/evidence/machine-owned paths plus the pnpm-owned lockfile and scratch captures |
| Patch declares control-plane topology only for the three policy commands | Scope creep | Candidate-added hunks are only those three, but the cumulative patch also grants `queue.decision` and `queue.validate` — OBS-F-1 |
| Record the upstream topology gap in outbox | Done | `docs/outbox/OB-0006.yaml` exists with `state: open`; npm inspection of 11.5.0 confirmed the three commands still lack topology declarations |
| Activate `.forge/pinned.yaml` and `.forge/policy.digest` | Done | Both files exist, validate, and the digest matches independently recomputed bytes |
| Replace CODEOWNERS placeholder with `@syrokomskyi` | Done | All generated policy-surface entries name `@syrokomskyi`; the GitHub user endpoint returns HTTP 200 |
| Keep install/dependency closure owner-reviewed | Partial | Current package/lock/workspace/npmrc/patches paths are owned, but automatically loaded `/.pnpmfile.cjs` is not — OBS-G-1 |
| Resolve a validated immutable ancestor base | Done | PRs use `pull_request.base.sha`; pushes use `event.before`; malformed/non-ancestor bases fail closed |
| Do not change `project.owner` or existing `forge.yaml` policy keys | Done | `forge.yaml` is byte-identical across the candidate diff and has no `project.owner` |
| AC-1 clean Linux CI floor | Done locally | install, upgrade, doctor, format, and test all passed in the disposable Linux clone; actual hosted CI not observed |
| AC-2 Linux policy commands against pre-bootstrap base | Done locally | exact three commands passed at candidate and later foreign head |
| AC-3 unreviewed frozen workflow mutation fails closed | Done locally | correctness gate and digest both failed on the committed probe |
| AC-4 no policy-key or owner change | Done | candidate diff does not touch `forge.yaml` |
| AC-5 CODEOWNERS owner coverage | Partial | policy surface covered; install closure incomplete because of OBS-G-1 |
| AC-6 open outbox entry | Done | OB-0006 is present and open |

## Questions for the author

1. Are `queue.decision` and `queue.validate` intentionally permanent control-plane-root capabilities? If yes, why are they absent from ADR-0006's topology inventory and OB-0006's upstream contract?
2. Should root pnpmfiles be owner-reviewed executable inputs, or should the repository explicitly disable pnpmfile loading and prove that the disablement is effective?
3. When branch protection is configured, which exact evidence paths (including verifier review reports) should be owner-reviewed so trailer provenance cannot be seeded independently of the policy-surface review?

## Trust basis

This review ran as a clean-context subagent with artifact-based inputs and independent command execution. It did not treat the commit message, ADR prose, or prior session narrative as evidence. The positive digest was recomputed independently, the lockfile patch hash was recomputed, and both positive and negative controls were executed in a disposable Linux clone.

The trust boundary represented by this commit is therefore real but limited: trailers and `.forge/policy.digest` are provenance/bookkeeping inputs, not cryptographic proof; the Forge executable under test is itself part of the reviewed dependency closure; and platform enforcement is intentionally deferred. This report is the file named by the candidate's forward-looking `X-Verifier-Report` trailer, but the reviewer did not commit it or any other file. Human acceptance remains required before the ADR can honestly move to implemented state.
