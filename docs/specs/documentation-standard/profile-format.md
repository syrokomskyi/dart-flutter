# Documentation Profile Format

Status: draft
Version: 0.1.0
Part of: documentation-standard specification
Schema id: `forge/docs-profile@1` (proposed)

## 1. Purpose

This document defines the declarative profile format through which a business or product customizes the brandless documentation core standard. The profile is the only legitimate customization channel. The composed projection — core plus applied profiles — is never hand-edited.

The format is designed to be agent-understandable: an agent reading a profile must be able to determine, without external context, which documentation rules apply, which parameters are bound or declared-empty, and which core decisions have been overridden with what rationale.

## 2. Zone classes

Every normative element of the core standard carries one of three zone classes:

### 2.1 Forbidden core

Elements marked `[core]` (or unmarked normative statements) are never overridable. A profile that attempts to override forbidden core is non-conformant, and the composition **MUST** fail loudly rather than silently ignoring the override.

### 2.2 Required parameters

Elements marked `[param: name]` must be bound by the profile. A parameter may be:

- **bound** — carries a concrete value;
- **declared-empty** — explicitly marked empty by operator decision (valid only for parameters documented as "may be empty");
- **unbound** — absent from the profile.

An unbound required parameter is non-compliance. Composition **MUST** report unbound required parameters, and verification **MUST** emit an agent-actionable instruction for each. Composition **MUST NOT** invent defaults for unbound parameters.

### 2.3 Overridable decisions

Elements marked `[overridable]` may be replaced by the profile, but only with a documented rationale. The override is a decision record, not a silent value: it carries the core element it replaces, the replacement, and the operator-facing rationale. Overrides without rationale are non-conformant.

## 3. Profile file

A profile is a single YAML file. Proposed schema:

```yaml
schema: forge/docs-profile@1
id: <kebab-case profile id>
spec:
  id: documentation-standard
  coreVersion: <semver of the core this profile was written against>
parameters:
  imprint: <string | { empty: true } | absent>
  repository-url: <string | absent>
  attribution: <string | absent>
  signature: <string | { empty: true } | absent>
  provenance: <string | { empty: true } | absent>
  generator: <string naming the bound generator | { none: true }>
  badge-version: <badge markdown/template | absent>
  badge-ci: <badge markdown/template | absent>
  badge-quality: <badge markdown/template | { empty: true } | absent>
  diagram-render-format: <format identifier | absent>
overrides:
  - element: <core section anchor, e.g. "core-standard.md#14.1">
    replacement: <what replaces the core decision>
    rationale: <operator-facing justification, min one sentence>
checkCommands:
  - id: <kebab-case>
    run: <shell command executed from the business or product root>
    expect: <how success is determined — exit code, output pattern>
    appliesTo: <roster | product list>
provenance:
  authoredBy: <agent or human id>
  authoredAt: <date>
  copiedFrom: <optional reference profile when seeded by copying>
```

The parameter vocabulary is not limited to the keys above — the core standard may grow parameters, and stack profiles may declare stack-specific keys (for example a pub.dev quality badge binding for the Dart ecosystem). Unknown keys are preserved across reprojection but **MUST** be surfaced in validation output so typos do not pass silently.

## 4. Composition semantics

1. Composition takes the core standard at a pinned version plus an ordered list of profiles and produces the composed projection.
2. Later profiles in the list win on conflicting parameter bindings. Overrides do not cascade-remove: an override in an earlier profile remains unless a later profile explicitly retracts it with its own rationale.
3. The composition **MUST** record provenance: core version, profile ids and versions or content hashes, applied overrides, and unbound required parameters.
4. The composed projection is a generated artifact. It is committed to the consuming repository, travels with it, and is never hand-edited. Integrity metadata makes hand edits detectable.
5. On core upgrade, composition re-applies the profiles to the new core. Three conflict classes surface to the operator rather than resolving silently:
   - the new core changed an element the profile overrides;
   - the new core introduced a required parameter the profile does not bind;
   - the new core retracted or reclassified an element the profile depends on.

## 5. Conformance rules

A profile is conformant when:

- every override targets an overridable element and carries rationale;
- no override targets forbidden core;
- parameters documented as "may be empty" are either bound or explicitly declared-empty;
- check commands are syntactically complete (id, run, expect).

A composition is conformant when, additionally, every required parameter is bound or validly declared-empty.

## 6. Silent fill and lazy completion

At business creation, composition fills every machine-derivable parameter silently — canonical repository URL from the git remote, detected stack, package manager, CI platform from existing workflow files. Everything else remains unbound (not defaulted). Verification then drives lazy completion: each unbound required parameter produces an agent-actionable instruction. Customization is thereby an on-demand agent workflow at any moment in the business lifecycle, never an onboarding interrogation.

## 7. Illustrative instance

`examples/dart-flutter-profile.yaml` in this specification package is a non-normative illustrative instance showing how a stack profile binds the badge system, the generator, and the verification check commands for a Dart/Flutter business. It is illustrative only: consumers author their own profiles, and no part of it is core content.
