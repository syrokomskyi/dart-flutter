---
id: ADR-0006
title: "Bootstrap the control-plane trust boundary"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: workspace
decider: architecture
createdAt: 2026-12-15
updatedAt: 2026-12-15
implementedAt: 2026-12-15
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0001
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0006: Bootstrap the control-plane trust boundary

## Context

The business control plane was onboarded to Forge, but the RFC-1616 trust boundary was only half-scaffolded. `.github/workflows/forge-policy.yml` already invoked `correctness.gate`, `pinned.validate`, and `policy.digest`, while `.github/CODEOWNERS` still contained the placeholder owner `@OWNER`, `.forge/pinned.yaml` and `.forge/policy.digest` did not exist, and the workflow could not resolve a safe immutable base for push and pull-request events. Pushed `main` was therefore red rather than governed.

The normal CI workflow had two independent bootstrap defects: fresh checkouts intentionally do not contain `.agents/skills/`, so `forge doctor` failed before `forge upgrade` deployed them, and `package.json` had no `packageManager` field even though the policy workflow uses `pnpm/action-setup`. Underneath those operational failures, Forge 11.3.1 intentionally fails closed with `BIZ-DISPATCH-03` when the three policy commands run at a business control-plane root because their topology is `unknown`.

Two further constraints bound the decision. First, `@warpgogol/forge` 11.5.0 was published too recently to adopt under the repository dependency rule, and inspection showed that it still leaves the same commands in the unknown control-plane topology set. Second, the repository had never enforced Prettier as a CI gate; making `pnpm format:check` green requires either a one-time formatting baseline or an evidence-aware ignore boundary. Review reports, archived ADRs, and handoffs are point-in-time or machine evidence and must not be rewritten merely to satisfy a formatter.

## Decision

The control plane adopts the RFC-1616 trust boundary locally without weakening or deleting the generated policy workflow.

- Pin `pnpm@10.33.0` through `packageManager`, deploy Forge skills with `forge upgrade` before `forge doctor`, and make the existing documentation/script baseline Prettier-clean while excluding immutable evidence surfaces and the pnpm-owned lockfile from formatting authority.
- Keep `@warpgogol/forge` at 11.3.1 and carry a reviewed pnpm patch whose bootstrap delta declares control-plane topology only for `correctness.gate`, `pinned.validate`, and `policy.digest`. The cumulative patch also preserves the pre-existing control-plane allowances for `queue.validate` and `queue.decision` because root queue manifests and decision ledgers are control-plane-owned governance artifacts; inventory all five upstream topology gaps as outbox contracts rather than treating the local patch as a permanent fork.
- Activate `.forge/pinned.yaml` and `.forge/policy.digest`, replace the CODEOWNERS placeholder with `@syrokomskyi`, make the policy workflow resolve a validated immutable ancestor base, disable automatic pnpmfile execution through `.npmrc`, and keep the dependency/install closure owner-reviewed without changing `project.owner` or any `forge.yaml` policy key in the bootstrap.
- Publish through the established explicit URL plus `HEAD:main` refspec because this control plane intentionally has no configured `origin`; `flow.push` integration and GitHub branch protection are separate follow-up hardening steps rather than prerequisites hidden inside this ADR.

## Justification

A complete local bootstrap is the smallest honest path to a green and meaningful control-plane CI. Removing `forge-policy.yml`, skipping the digest, or weakening the gate would make the workflow green by destroying the property it exists to enforce. Waiting for a stock Forge release would leave pushed `main` red and the boundary inactive; the npm inspection of 11.5.0 shows that simply upgrading would not remove the topology blocker even if the release were old enough to adopt.

The bootstrap patch delta is narrow and auditable. It does not bypass verification, alter evidence reads, or weaken correctness semantics; it only tells the business-dispatch layer that the three root-owned policy commands are allowed at the root. The cumulative patch also preserves the pre-existing heartbeat and Windows evidence-noise fixes plus the already-operational queue topology allowances. Those queue allowances are not new bootstrap authority: `docs/queues/` manifests and decision ledgers are root governance artifacts, and their local exception is now explicit instead of hidden in patch bytes. `pnpm` pins the cumulative patch hash in `pnpm-lock.yaml`, so patch and lockfile land atomically and tampering fails installation.

Formatting is separated by evidence ownership. Formatting the remaining legacy baseline once makes the quality gate real. Excluding `docs/reviews/`, archived ADRs, handoffs, and `pnpm-lock.yaml` does not exempt authored source code or active documentation; it prevents a layout tool from mutating immutable evidence or machine-owned dependency closure.

Alternatives considered:

- **Upgrade directly to Forge 11.5.0** — rejected for now: the release is younger than the repository dependency-adoption floor and still has the relevant commands in the unknown topology set.
- **Delete or weaken `forge-policy.yml`** — rejected: it would convert a half-scaffolded trust boundary into no boundary.
- **Expand `policy.freezeFiles` or declare policy mutability in the same commit** — rejected: the bootstrap must first establish a working attestation and external judgement loop. Policy-key changes deserve a later isolated decision with a sanctioned operator-acceptance path.
- **Run Prettier over every historical document** — rejected for immutable evidence surfaces; active source and documentation are formatted, but point-in-time evidence is excluded by ownership.
- **Set `project.owner` and regenerate CODEOWNERS** — deferred: `project.owner` is itself a carved trust anchor, and manual CODEOWNERS adoption is sufficient for this repository.

## Consequences

- Positive: fresh CI checkouts can install, deploy skills, run doctor, format, test, validate pinned files, verify the policy digest, and re-judge the frozen policy surface outside the session. Unreviewed workflow mutation, policy-surface advance without attestation, and automatic root pnpmfile execution fail closed.
- Negative: the repository carries a small local Forge patch until upstream implements the business control-plane topology; CODEOWNERS review is not platform-enforced until GitHub branch protection is configured; direct pushes can still bypass pull-request review until that platform step is done.
- Technical debt: `flow.push` is not integrated because the root intentionally has no `origin`; pinned validation currently uses Forge's CI mode rather than a custom per-commit multi-push audit; policy keys and expanded `policy.freezeFiles` remain undeclared; the exact set of files protected beyond the Forge-generated minimum is deliberately conservative.

## Evolution

Revisit when upstream Forge ships reviewed business control-plane topology for the policy and queue commands inventoried in the outbox (retire the local patch and close the entry), when GitHub branch protection is configured (make CODEOWNERS and required checks enforceable), when a released Forge version is old enough under the dependency rule (upgrade and re-run the Linux workflow-equivalent gates), or when the operator accepts a separate policy-surface ADR for `project.owner`, policy keys, or expanded freeze coverage. The implementation evidence is the trust-bootstrap commit that carries `X-Expectation-Origin`, `X-Verifier-Report`, and `X-Policy-Digest` trailers plus its persisted independent review report.

## Acceptance criteria

<!-- Optional. If present, each criterion is a falsifiable claim about an observable artifact,
     written in EARS form with a stable AC-N: identifier. See packages/forge/skills/fo/fo-idea-create-rfc/acceptance-criteria-standard.md (RFC-0996).
     When this section exists and the ADR is implemented, adr.validate enforces AV-17: all items must be checked with (evidence: ...). -->

- [x] AC-1: WHEN a clean Linux checkout installs the pinned dependency closure, THE control-plane CI floor SHALL pass `forge upgrade`, `forge doctor`, `pnpm format:check`, and `pnpm test` (evidence: REVIEW-CODE-2026-12-15-55 clean Linux controls)
- [x] AC-2: WHEN the bootstrap range is judged in Linux, THE commands `correctness.gate --policy-only`, `pinned.validate --mode ci`, and `policy.digest --verify` SHALL pass against the immutable pre-bootstrap base (evidence: REVIEW-CODE-2026-12-15-55 full-base policy controls)
- [x] AC-3: WHEN an unreviewed probe commit mutates a frozen workflow, THE correctness gate and policy digest verification SHALL fail closed (evidence: REVIEW-CODE-2026-12-15-55 negative frozen-workflow control)
- [x] AC-4: THE bootstrap SHALL leave every existing `forge.yaml` policy key unchanged and SHALL NOT set `project.owner` (evidence: REVIEW-CODE-2026-12-15-55 full-range forge.yaml byte comparison)
- [x] AC-5: THE CODEOWNERS surface SHALL name `@syrokomskyi` for the Forge policy surface and the authority-bearing install/dependency closure (evidence: REVIEW-CODE-2026-12-15-55 CODEOWNERS inspection)
- [x] AC-6: THE missing upstream Forge topology capability SHALL be recorded as an open atomic outbox entry before the governed implementation lands (evidence: `docs/outbox/OB-0006.yaml`, state open)
- [x] AC-7: WHEN a root `.pnpmfile.cjs` throws during install, THE pinned pnpm configuration SHALL prevent the hook from executing (evidence: REVIEW-CODE-2026-12-15-55 isolated pnpmfile probes)
