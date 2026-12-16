# Documentation Standard — Brandless Core

Status: draft
Version: 0.1.0
Applies to: any software product repository, regardless of stack, language, or brand
Lineage: extracted and generalized from `warpgogol-readme-standard` v0.3.3 (ADR-0003 lineage); all brand, stack, and product bindings removed into the profile layer

## 1. Purpose

This specification defines the normative README and human-facing documentation standard for software products. Its purpose is to make product documentation accurate, repeatable, evidence-backed, and useful to developer-consumers while leaving all brand, stack, and generator bindings to a declarative profile layer defined in `profile-format.md`.

The standard treats the README as an engineering interface. It is not a personal project page, a marketing landing page, or a substitute for generated API documentation.

This core document is brandless and stackless by design. It MUST NOT name any organization, brand asset, package registry, generator tool, or CI platform. Such bindings exist only in profiles.

## 2. Normative language

The key words **MUST**, **MUST NOT**, **SHOULD**, **SHOULD NOT**, and **MAY** are normative:

- **MUST** — required for compliance.
- **MUST NOT** — prohibited for compliance.
- **SHOULD** — expected unless a documented product-specific reason exists.
- **SHOULD NOT** — discouraged unless a documented product-specific reason exists.
- **MAY** — optional.

## 3. Scope

This standard covers the human-facing documentation surface:

- `README.md`
- `CONTRIBUTING.md`
- `SECURITY.md`
- `STYLEGUIDE.md`
- `CODE_OF_CONDUCT.md`
- `example/README.md` where an example exists

The standard does not cover repository or process configuration files such as `CODEOWNERS`, linter configuration, pull-request templates, editor settings, or CI implementation details beyond the verification claims made in documentation.

## 4. Zone classification

Every normative element of this core belongs to one of three zone classes defined normatively in `profile-format.md`:

- **Forbidden core** — never overridable by any profile. Marked `[core]` inline.
- **Required parameter** — must be bound by the profile; an unbound parameter is non-compliance, never a default. Marked `[param]`.
- **Overridable decision** — a profile may replace the core decision only with a documented rationale in its own decision record. Marked `[overridable]`.

Unmarked normative statements are forbidden core.

## 5. Generation authority

1. Where a documentation generator exists for the product's stack, product README files governed by this standard **MUST** be generated template-first from that generator's inputs. `[overridable]`
2. Hand-editing generated documentation content **MUST NOT** be the normal maintenance path.
3. Product-specific content **MUST** live in product-specific generator inputs, not in manual post-generation edits.
4. This specification is the normative authority. Generator templates are its machine-applied projection. If the specification and the templates disagree, the templates **MUST** be corrected rather than treating the generated output as authoritative.
5. Where no generator exists for the stack, section 5.1 does not activate; the remaining sections apply unchanged. A profile **MUST** declare whether a generator is bound. `[param: generator]`

## 6. Required README order

A compliant README uses this order:

1. Brand imprint zone `[param: imprint — may be empty]`
2. Opening statement and important constraint
3. API fingerprint
4. Core badges and text links
5. Quick start
   1. For coding agents
   2. Deterministic setup
6. Capability map
7. Usage
8. Contracts and limitations
9. Verification
10. Contributing
11. Acknowledgements
12. License and attribution
13. Generator provenance zone `[param: provenance — may be empty when no generator is bound]`
14. Closing signature zone `[param: signature — may be empty]`

Sections that genuinely do not apply to a product may be omitted only when the omission does not hide a material limitation. The capability-map heading is domain-appropriate per product; its position in the document order is fixed.

## 7. First screen

### 7.1 No package-name H1

The README **MUST NOT** begin with an H1 repeating the package or product name. Hosting platforms already expose the product name in their own interface.

### 7.2 Brand imprint zone

The imprint zone, when bound by the profile, **MUST** be a single restrained line. It **MUST NOT** be a logo, badge, cover, banner, or compete visually with the opening statement. The exact composition is a required parameter of the profile. `[param: imprint]`

### 7.3 Opening statement

The opening statement **MUST** describe real implemented capabilities. It **MUST NOT** use unsupported superlatives such as `ultimate`, `best`, or `any direction`, and it **MUST NOT** advertise removed or unimplemented capabilities.

If a material constraint exists (platform restriction, runtime requirement, experimental status), it **MUST** appear immediately after the opening statement in one short sentence.

The plain-text package metadata description, where the stack has one, **MUST** match the capability statement in substance.

### 7.4 API fingerprint

A compliant README **MUST** include an API fingerprint: a small number of lines of real product API that show the essence of the tool before the badge rows. The fingerprint is an orientation artifact, not a substitute for the deterministic quick start. It **MUST** use real public API members, **MUST NOT** invent convenience behavior, and **SHOULD** fit in three to five meaningful lines. It does not need to be a complete runnable program; the deterministic quick start carries the reproducibility obligation.

### 7.5 Text links

The first screen **SHOULD** include compact text links to the package or product page, API reference, repository, and license. These links are navigational aids and must not become a second badge row.

The canonical repository URL is a required parameter. Obsolete repository paths **MUST NOT** be canonized in generated documentation. `[param: repository-url]`

## 8. Badge system

### 8.1 Core badges

The first badge row **MUST** contain only live evidence-bearing badges, bound by the profile to the stack's registry and CI system:

1. registry version `[param: badge-version]`
2. CI status `[param: badge-ci]`
3. registry quality or score badge, where the registry provides one `[param: badge-quality — may be empty]`

### 8.2 Compatibility row

When appropriate for the product, a second compact compatibility row **MAY** contain SDK or runtime constraints and platform compatibility metadata.

### 8.3 Prohibited badges

The following badges **MUST NOT** appear in the first screen and are excluded from the standard badge system:

- code size
- open issues
- open pull requests
- publisher identity
- static license badges
- unaudited external quality scores
- decorative badges

Coverage badges **MUST NOT** appear unless coverage is actually measured and enforced in CI.

### 8.4 Provenance exception

Generator provenance, when bound, is infrastructure metadata rather than first-screen consumer evidence. It **MUST** appear only in the lower colophon zone near the closing signature and **MUST NOT** appear in the first-screen badge rows. The canonical form is restrained text, not a badge. `[param: provenance]`

## 9. Quick start

`Quick start` **MUST** appear before the capability map.

A compliant quick start has two layers in this order:

1. For coding agents
2. Deterministic setup

### 9.1 AI-agent prompts

The README **MUST** provide copyable prompts under a `For coding agents` heading inside `Quick start`, before deterministic setup. Each prompt **MUST** be preceded by a short caption stating its purpose. Prompts **MUST** be fenced `text` blocks so supporting platforms expose their normal code-copy affordance. A prompt may be multi-line when that improves clarity.

A compliant prompt contains both the task and acceptance criteria. At minimum, integration prompts should require the agent to inspect the installed package version and public API, preserve existing behavior, handle relevant failures and resource ownership, add or update a minimal working example and relevant tests, run static analysis and tests, and report the package version, changed files, and verification results.

The prompt text **MUST NOT** assume undeclared files or project state. It should refer to an existing asset or explicitly permit the agent to make required project changes.

Every product **MUST** follow the two-prompt pattern: one integration prompt and one concrete recipe prompt. The integration prompt is generic in shape; the concrete recipe prompt is product-specific and **MUST** be authored or generated individually for each product — a verbatim reuse of another product's recipe is non-compliant. Prompt contents are product inputs, not profile parameters.

### 9.2 Deterministic setup

The quick start **MUST** retain deterministic commands as a fallback and as a machine-readable anchor, including installation, imports, and a minimal working use of the product API. It appears after the agent prompts.

The minimal use **MUST** be reproducible without undeclared project state. If a file asset cannot be assumed, the example must use embedded bytes, generated fixture data, or another self-contained input.

## 10. Capability map and layered reference

The central visual, when one exists, is a capability or conversion map. Decorative covers and demo screenshots **MUST NOT** be used in the README. `[overridable — a profile may permit product-specific visual evidence with rationale]`

A diagram has two artifacts when the publishing platforms require it:

1. an editable vector source stored in the repository;
2. a portable raster render referenced by the README through an absolute URL.

The vector source is the editable origin. Platform-specific rendering limitations of the target publishing platforms determine the portable format; the binding is a profile parameter. `[param: diagram-render-format]` Diagram-only formats that are not portable across the target platforms **MUST NOT** be the only source of the diagram.

The diagram is an orientation aid only. Capability documentation uses two authoritative text levels:

1. a compact summary matrix in the README;
2. a full member-level reference in `docs/`.

The README matrix **MUST NOT** be presented as the complete member-level API reference. The full reference **MUST** represent the real API surface, including absent or unsupported directions stated as absent rather than implied.

Generated API documentation remains the authority for exact type signatures. The README, the full reference, the diagram, and any shipped agent skill **MUST NOT** contradict one another.

## 11. Verification

This standard does not define an automatic verification record inside the README.

The following are prohibited:

- automatically generated verification tables embedded in immutable product README files;
- publication dates duplicated inside README files.

Trust is created through live badges, honest claims, working CI, and links to the underlying checks.

A compliant README **SHOULD** contain a short `Verification` section describing what CI actually does. The section **MUST NOT** claim that checks pass unless CI is actually configured to run them. It **MUST NOT** claim platform-specific behavior that has not been tested. It **MUST** describe the workflow that actually exists rather than copying another product's text.

When material to consumer trust, the section **SHOULD** state the negative verification boundary — what CI does not test.

## 12. Agent-facing surface

Where the product ships an agent-facing surface (a package skill, MCP tools, agent-targeted documentation), that surface **MUST** be held to the same accuracy standard as the README. It **MUST NOT** become an independent source of truth for API shape; it should point to the member-level reference or generated API documentation for exact API surface and carry operational rules: input selection, contracts, error handling, resource ownership, performance boundaries, and verification commands.

## 13. Supporting human-facing documents

### 13.1 `CONTRIBUTING.md`

`CONTRIBUTING.md` **MUST** be a concise operational entry point: how to report issues, how to propose changes, how to run local validation, and where the style guide applies. It **MUST NOT** consist primarily of generic open-source community filler.

### 13.2 `SECURITY.md`

`SECURITY.md` **MUST** state the supported maintenance posture and the preferred vulnerability-reporting path. It **MUST NOT** promise response times or support levels that the maintainer has not committed to.

### 13.3 `STYLEGUIDE.md`

`STYLEGUIDE.md` **MUST** identify the governing style baseline for the stack and any product-specific deviations. It **SHOULD** prefer references to maintained style sources over duplicating large amounts of generic style guidance.

### 13.4 `CODE_OF_CONDUCT.md`

`CODE_OF_CONDUCT.md` **MUST** state behavioral expectations and the enforcement contact path in direct language. It **MUST NOT** be treated as a branding document.

### 13.5 `example/README.md`

Where an example exists, `example/README.md` **MUST** state what the example demonstrates, its prerequisites, and the exact command needed to run it. It **SHOULD** be short enough that a consumer can verify the example without reading the main README first.

## 14. Editorial rules

1. Use no emoji in the README or supporting human-facing documents. `[overridable]`
2. Use a concise engineering register.
3. Write for the developer-consumer first.
4. Do not ask readers to star the repository.
5. Do not invite readers to send articles or use the README as a personal publishing channel.
6. Do not include personal maintenance caveats or statements that undermine confidence without adding operational information.
7. Do not include generic open-source guide links when a short local instruction is more useful.
8. Move roadmap or TODO material to issues or a dedicated roadmap location rather than embedding it in the README.
9. Acknowledgements may remain, but they must be short, specific, and attributable.
10. Do not claim coverage, support, performance, or compatibility that is not backed by code, tests, CI, or documentation.

## 15. Attribution and signature zones

Attribution **MUST** separate original authorship from current maintenance honestly. License and historical accuracy **MUST** be preserved. The exact attribution text is a required parameter. `[param: attribution]`

The closing signature zone, when bound, is fixed verbatim by the profile and **MUST NOT** be localized, expanded, decorated with emoji, or replaced by larger brand assets. `[param: signature — may be empty]`

## 16. Compliance checklist

A compliant README implementation satisfies all of the following:

- [ ] It does not open with a package-name H1.
- [ ] The imprint zone matches the bound profile composition exactly, or is absent when unbound-and-empty by explicit profile decision.
- [ ] The opening statement is accurate and does not advertise removed capabilities.
- [ ] An API fingerprint is present.
- [ ] The first badge row is limited to the profile-bound evidence badges.
- [ ] Prohibited vanity and decorative badges are absent.
- [ ] Quick start appears before the capability map.
- [ ] `For coding agents` appears inside quick start before deterministic setup.
- [ ] Copyable AI-agent prompts use fenced `text` blocks, purpose captions, and acceptance criteria.
- [ ] Deterministic setup commands remain present and the minimal example is reproducible without undeclared project state.
- [ ] The README compact matrix links to the full member-level reference where one exists.
- [ ] When the product uses a visual diagram, the diagram has an editable vector source and a portable render.
- [ ] Contracts and limitations disclose material byte, error, resource, performance, and platform boundaries.
- [ ] Verification claims match the actual CI configuration and do not hide material negative boundaries.
- [ ] Attribution separates original authorship from current maintenance.
- [ ] The generator provenance marker, when bound, appears only in the lower colophon zone.
- [ ] The closing signature zone matches the profile verbatim, or is absent when unbound.
- [ ] No emoji are used, unless the profile has an overriding decision with rationale.

## 17. Evolution

This core evolves through the owning specification's versioned change process. Changes to the forbidden core require explicit human acceptance because they are cross-product identity and compatibility inputs. Profiles evolve independently within the conformance rules of `profile-format.md`.
