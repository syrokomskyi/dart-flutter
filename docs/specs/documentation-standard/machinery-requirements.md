# Documentation Standard Machinery — Requirements

Status: draft
Version: 0.1.0
Part of: documentation-standard specification
Audience: the agent implementing the upstream capability in Forge

## 1. Purpose

This document fixes the normative requirements for the Forge machinery that seeds, composes, projects, and verifies the documentation standard in consumer repositories. It is written as a cold handoff: every requirement is self-contained and assumes no knowledge of the authoring session.

The design constraint that shapes everything below: **the content must be consumable today without the machinery**. A business folder can already vendor this specification package and apply it manually. The machinery automates what is already manually possible — it never becomes a prerequisite for the standard's usefulness.

## 2. Terminology

- **Core** — the brandless core standard (`core-standard.md`), versioned.
- **Profile** — a declarative YAML file conforming to `profile-format.md`.
- **Composition** — the application of an ordered profile list onto a pinned core version.
- **Projection** — the composed, vendored, committed result materialized inside a consumer repository.
- **Business** — a forge business control plane repository with managed products under `products/`.
- **Standalone project** — a forge project that is not a business control plane.

## 3. Distribution model

1. The core is embedded in the Forge package itself as a versioned asset. The Forge package is the distribution channel; consumers never interact with a separate package or registry for the standard.
2. Distribution to consumer repositories is by **vendored projection committed to git** — not by package references. The specification content must travel with the business repository so that agents working in any clone read it locally.
3. npm-based spec distribution (`specPackages[]`) is explicitly NOT the channel for this standard. Nothing in the consumer's dependency set should be required for the documentation standard to be present and readable.

## 4. Seed requirements

4.1. Seeding activates at **business creation** (`business.create` or its successors). Standalone project creation (`project.create`) does **not** seed the documentation standard.

4.2. Seeding is silent and default. There is no onboarding question about whether the operator wants a documentation standard — the question is jargon. Opt-out is an explicit configuration flag in the project's forge configuration, exercised by the rare consumer who needs it, never a blocking prompt.

4.3. The seeded artifact is the composed projection in `docs/specs/<spec-id>/` of the business repository: the core content plus the initial profile, with integrity metadata and composition provenance recorded.

4.4. The initial profile is created with **silent fill**: every machine-derivable parameter is filled (canonical repository URL from the git remote, detected stack, package manager, CI platform from workflow files). Everything else remains unbound — never defaulted.

4.5. Retrofit at upgrade: when an existing business upgrades into a Forge version that carries this capability, the seed materializes at that upgrade — unless detection finds an existing documentation specification presence. Detection **MUST** cover: a vendored spec with the same id in `docs/specs/`, a declared spec-package entry for the same id, or a non-empty profile declaration. On detection, the upgrader **MUST NOT** overwrite or duplicate. Instead it marks the existing artifact as an adoption candidate and surfaces an adoption offer to the operator. Authored consumer artifacts are never silently clobbered.

## 5. Profile and composition requirements

5.1. The profile model implements the three zone classes of `profile-format.md`: forbidden core, required parameters, overridable decisions with mandatory rationale.

5.2. Composition validates conformance: overrides targeting forbidden core fail loudly; overrides without rationale fail loudly; unbound required parameters are reported — never silently defaulted.

5.3. Recomposition at upgrade re-applies the business's profiles onto the new core version. The three conflict classes defined in `profile-format.md` §4.5 surface to the operator as an explicit resolution step; silent resolution in either direction is prohibited.

5.4. The projection carries machine-checkable integrity metadata so that hand edits of the composed artifact are detectable by verification.

## 6. Verification requirements

6.1. Forge provides a deterministic verification command family for documentation, operating from the business control-plane root across the full product roster, with a single-product scope option.

6.2. Layer-1 generic checks (no stack knowledge required):

- **existence** — every roster product carries `README.md` and the applicable supporting documents (`CONTRIBUTING.md`, `SECURITY.md`, `STYLEGUIDE.md`, `CODE_OF_CONDUCT.md`, `example/README.md` where an example exists);
- **structure** — each README contains the required sections in the normative order of the composed projection;
- **prohibited content** — no emoji (unless overridden with rationale), no prohibited badges, no marketing superlatives in the opening statement, no immutable verification tables;
- **verbatim bindings** — profile-bound fixed inputs (imprint, attribution, signature, provenance) match exactly;
- **parameter completeness** — every required parameter of the profile is bound or validly declared-empty;
- **projection freshness** — the vendored projection in `docs/specs/` matches the composition of the pinned core plus the current profiles; hand edits are detected and reported.

6.3. Layer-2 profile-declared checks: the verification runner executes the profile's `checkCommands` entries and interprets their results per their declared `expect` clauses. Generation-drift detection (whether generated documentation matches generator inputs) is a layer-2 concern — the generic runner must never need stack knowledge; the profile supplies it.

6.4. CI-claim cross-checking (comparing verification-section claims against actual CI workflow configuration) is explicitly out of scope for the first version.

6.5. **Agent-actionable output — the central requirement.** Every finding is emitted in a form an agent can act on immediately, without human interpretation:

- machine-readable JSON output carrying: finding id, severity, product, file, the governing spec section or profile key, and a concrete remediation instruction;
- human-readable text rendering of the same findings;
- remediation instructions are specific enough to execute: not "README structure violation" but "README.md is missing required section 'Quick start' before 'Conversion map' per docs/specs/documentation-standard/core-standard.md §6 — insert the section or bind the profile parameter that legitimately omits it".

6.6. The agent-instruction output convention is a general Forge command convention, not a documentation-specific feature: commands that detect operator-fixable or agent-fixable conditions emit executable remediation guidance as a first-class output channel.

## 7. Non-requirements

The first version explicitly does not:

- cover standalone (non-business) projects;
- distribute any brand or stack content inside Forge;
- provide CI-claim cross-checking;
- require any generator to exist — generation is activated by profile binding, not by the machinery;
- publish anything to npm beyond the Forge package itself.

## 8. Adoption path

Businesses with pre-existing authored documentation specifications migrate through adoption: the existing specification's content is decomposed into core-conformant decisions, a local profile capturing the deltas, and the composed projection replacing the authored copy. The migrating business keeps its specification identity (id continuity) so that existing compliance references remain valid. The migration is operator-accepted, never silent.
