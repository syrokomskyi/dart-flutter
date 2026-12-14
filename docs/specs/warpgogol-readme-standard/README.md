# Warpgogol README Standard

Status: accepted  
Version: 0.3.3  
Applies to: Dart and Flutter packages in the Warpgogol product fleet  
Reference implementation: `flutter_image_converter`  
Decision record: ADR-0003

## 1. Purpose

This specification defines the normative README and human-facing documentation standard for Warpgogol Dart/Flutter packages. Its purpose is to make package documentation accurate, repeatable, evidence-backed, and useful to developer-consumers while preserving a restrained Warpgogol Open Engineering identity.

The standard treats the README as an engineering interface. It is not a personal project page, a marketing landing page, or a substitute for generated API documentation.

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
- `example/README.md`

The current migration does **not** cover repository or process configuration files such as `CODEOWNERS`, markdownlint configuration, pull-request templates, editor settings, or CI implementation details beyond the verification claims made in documentation.

The v0.3 implementation initially used `flutter_image_converter` as the reference product. Version 0.3.3 extends the implementation to the Dart and Flutter products that had product-specific Fresher overlays in `dart_flutter_fresher` at rollout time. Products outside that Fresher overlay inventory remain outside the mechanical rollout until they receive overlays or equivalent generated inputs.

## 4. Generation authority

1. Product README files governed by this standard **MUST** be generated Fresher-template-first from `dart_flutter_fresher` templates.
2. Hand-editing generated README content in a product repository **MUST NOT** be the normal maintenance path.
3. Package-specific content **MUST** live in package-specific Fresher inputs or fragments, not in manual post-generation edits.
4. This specification is the normative authority. Fresher templates are its machine-applied projection.
5. If the specification and templates disagree, the templates **MUST** be corrected rather than treating the generated output as authoritative.
6. The first implementation **MUST NOT** change Fresher core to support this standard.

## 5. Required README order

A compliant v0.3 README uses this order:

1. Engineering imprint
2. Opening statement and important constraint
3. API fingerprint
4. Core badges and text links
5. Quick start
   1. For coding agents
   2. Deterministic setup
6. Capability or conversion map
7. Usage
8. Contracts and limitations
9. Verification
10. Contributing
11. Acknowledgements
12. License and attribution
13. Fresher provenance marker
14. Closing signature

For `flutter_image_converter`, the capability-map heading is `Conversion map`. Other products may use a domain-appropriate heading, but the position in the document order is fixed.

Sections that genuinely do not apply to a product may be omitted only when the omission does not hide a material limitation. `Contracts and limitations` replaces the narrower v0.2 `Platform notes and limitations` heading because byte contracts, resource ownership, error behavior, and performance boundaries are not platform notes.

As of v0.3.3, products mechanically maintained through `dart_flutter_fresher` use the v0.3 composition. New products entering that maintenance system **MUST** adopt the composition through Fresher inputs rather than manual README edits; products outside the Fresher overlay inventory remain outside the mechanical rollout.

## 6. First screen

### 6.1 No package-name H1

The README **MUST NOT** begin with an H1 repeating the package name. Both GitHub and pub.dev already expose the package name in their own interface.

### 6.2 Engineering imprint

The canonical linked-text portion is `warpgogol®`, where `warpgogol®` is the link text and `https://warpgogol.com` is the link target. The linked text portion **MUST** use this exact Markdown form:

```markdown
[warpgogol®](https://warpgogol.com)
```

In v0.3.1, the Engineering Mark replaces the middle dot as the separator before `open engineering`. For the `flutter_image_converter` reference implementation, the opening and closing imprint line **MUST** use this exact composite form:

```markdown
[warpgogol®](https://warpgogol.com) ![](https://raw.githubusercontent.com/syrokomskyi/flutter_image_converter/master/images/warpgogol-mark.png) open engineering
```

When used, the mark:

- must be a repository-owned PNG;
- must use the Warpgogol marker orange `#f36000`;
- must be 10×10 px in the `flutter_image_converter` reference implementation;
- must remain a small inline separator, not a logo, badge, cover, banner, or prefix symbol;
- should use empty Markdown alt text because it is decorative beside the textual brand;
- must be referenced through an absolute `raw.githubusercontent.com` URL in generated package README files so pub.dev can render it.

The mark **MUST NOT** alter the linked text, link target, capitalization, or registered sign. The middle dot **MUST NOT** be used in the v0.3.1 opening and closing imprint lines. Products that have not explicitly adopted the v0.3 composition may retain the legacy textual imprint during migration, but that legacy form is not v0.3.1-compliant.

### 6.3 Opening statement

For `flutter_image_converter`, the product tagline is:

```markdown
One image. Multiple representations.
```

The capability statement for `flutter_image_converter` **MUST** be exactly:

```markdown
Convert images between `image.Image`, `ui.Image`, `widget.Image`, `ImageProvider`, and `Uint8List` with extension methods.
```

The corresponding plain-text `pubspec.yaml` description **MUST** be exactly:

```text
Convert images between image.Image, ui.Image, widget.Image, ImageProvider, and Uint8List with extension methods.
```

The opening statement **MUST** describe real implemented capabilities. It **MUST NOT** use unsupported superlatives such as `ultimate`, `best`, or `any direction`, and it **MUST NOT** advertise removed capabilities such as Base64 conversion.

If a material constraint exists, it **MUST** appear immediately after the opening statement in one short sentence. For a Flutter-only package, the constraint should be stated directly rather than implied.

### 6.4 API fingerprint

A v0.3 README **MUST** include an API fingerprint: a small number of lines of real package API that show the essence of the tool before the badge rows. For `flutter_image_converter`, the fingerprint is required and uses this canonical form:

```dart
final provider = AssetImage('assets/example.webp');

final uiImage = await provider.uiImage;
final pngBytes = await provider.pngUint8List;
final widgetImage = provider.widgetImageSync;
```

The fingerprint is an orientation artifact, not a substitute for the deterministic quick start. It **MUST** use real public API members, **MUST NOT** invent convenience behavior, and **SHOULD** fit in three to five meaningful lines. It does not need to be a complete runnable program; the deterministic quick start carries the reproducibility obligation.

### 6.5 Text links

The first screen **SHOULD** include compact text links to the package page, API reference, repository, and license. These links are navigational aids and must not become a second badge row.

For the first `flutter_image_converter` iteration, the canonical repository URL is:

```text
https://github.com/syrokomskyi/flutter_image_converter
```

The older `signmotion` repository path **MUST NOT** be canonized in generated documentation. GitHub organization migration is outside this iteration.

## 7. Badge system v1

### 7.1 Core badges

The first badge row **MUST** contain only these live evidence-bearing badges:

1. pub version
2. CI status
3. pub points

### 7.2 Compatibility row

When appropriate for the product, a second compact compatibility row **MAY** contain:

- SDK constraint
- Dart platforms or Flutter platforms

### 7.3 Prohibited badges

The following badges **MUST NOT** appear in the first screen and are excluded from the standard badge system:

- code size
- open issues
- open pull requests
- publisher identity
- static license badges
- CodeFactor or other unaudited external quality scores
- decorative badges

Coverage badges are not part of v1. They may be reconsidered only when coverage is actually measured and enforced in CI.

### 7.4 Fresher provenance exception

Fresher provenance remains visible because it honestly marks generated documentation and cross-promotes the maintenance tool, but it is infrastructure metadata rather than first-screen consumer evidence. It **MUST** appear only in the lower colophon zone near the closing signature and **MUST NOT** appear in the first-screen badge rows.

The v0.3 canonical form is restrained text rather than a large badge:

```markdown
Maintained using [fresher](https://github.com/syrokomskyi/fresher).
```

## 8. Quick start

`Quick start` **MUST** appear before the conversion or capability map.

A compliant quick start has two layers:

1. For coding agents
2. deterministic setup

### 8.1 AI-agent prompts

The README **MUST** provide copyable prompts under a `For coding agents` heading inside `Quick start`, before deterministic setup. Each prompt **MUST** be preceded by a short caption stating its purpose. Prompts **MUST** be fenced `text` blocks so supporting platforms expose their normal code-copy affordance. A prompt may be multi-line when that improves clarity.

A compliant prompt contains both the task and acceptance criteria. At minimum, integration prompts should require the agent to inspect the installed package version and public API, preserve existing behavior, handle relevant failures and resource ownership, add or update a minimal working example and relevant tests, run static analysis and tests, and report the package version, changed files, and verification results.

The prompt text **MUST NOT** assume undeclared files or project state. It should refer to an existing asset or explicitly permit the agent to make required project changes.

For `flutter_image_converter`, the integration prompt is fixed verbatim as:

```text
Add `flutter_image_converter` to this Flutter project.

Inspect the installed package version and public API. Replace equivalent handwritten image conversions where appropriate while preserving existing behavior. Handle conversion failures and image resource ownership. Add a minimal working example and relevant tests.

Run static analysis and tests. Report the package version, changed files, and verification results.
```

The concrete recipe prompt is fixed verbatim as:

```text
Convert an existing image asset to a `ui.Image` with `flutter_image_converter` and display it in a Flutter app.

Load the asset as an `AssetImage`, await `.uiImage`, render the result, and declare the asset in `pubspec.yaml`. Handle loading failures and image resource ownership. Add or update a minimal runnable example, then run static analysis and tests. Report the changed files and verification results.
```

These prompts are fixed inputs for the reference implementation. Other packages **MUST** follow the same two-prompt pattern: one integration prompt and one concrete recipe prompt. The integration prompt is generic; the concrete recipe prompt is package-specific and **MUST** be authored or generated individually for each package — a verbatim reuse of another package's recipe is non-compliant.

### 8.2 Deterministic setup

The quick start **MUST** retain deterministic commands as a fallback and as a machine-readable anchor, including package installation, imports, and a minimal working use of the package API. It appears after the agent prompts.

The minimal use **MUST** be reproducible without undeclared project state. If a file asset cannot be assumed, the example must use embedded bytes, generated fixture data, or another self-contained input. For `flutter_image_converter`, the canonical smoke input is the embedded one-pixel PNG byte string used in the README quick start. A following real-asset example is encouraged, but it does not replace the self-contained smoke path.

## 9. Conversion map and layered conversion reference

For `flutter_image_converter`, the central visual is a conversion map. Decorative covers and demo screenshots **MUST NOT** be used in the README.

The conversion map has two artifacts:

1. an editable SVG source stored in the repository;
2. a WebP render referenced by the README through an absolute URL.

The SVG source is the editable origin. The WebP render is the portable display artifact because pub.dev does not reliably render SVG or `<picture>` elements. Mermaid **MUST NOT** be used as the only source of the diagram because it is not portable across GitHub and pub.dev.

If the diagram carries a Warpgogol brand line, it **MUST** use the same signature composition as the opening and closing imprint lines: the `warpgogol®` brand text comes first, the Engineering Mark replaces the middle dot as the separator, and the lowercase `open engineering` suffix follows it. Inside an editable SVG source, the separator **MUST** be a native vector rectangle rather than an embedded raster image, sized proportionally to the caption text. In the `flutter_image_converter` reference diagram, the caption uses 11px text and a 7×7 px `#f36000` rectangle.

The diagram is an orientation aid only. Conversion documentation uses two authoritative text levels:

1. a compact direction-level matrix in the README;
2. a full member-level conversion reference in `docs/conversions.md`.

The compact README matrix describes conversion directions with `A` for an asynchronous member, `S` for a synchronous member, and `—` for identity or no conversion member. It may collapse distinct byte representations into an `encoded bytes` column when that column is explicitly defined. It **MUST NOT** be presented as the complete member-level API reference.

The full conversion reference **MUST** represent the real API surface, including:

- `Uint8List` conversions;
- `List<int>` conversions where they differ from `Uint8List`;
- synchronous variants such as `imageImageSync`, `widgetImageSync`, `imageProviderSync`, and `pngUint8ListSync` where they exist;
- asynchronous variants where they exist;
- raw-byte and encoded-byte distinctions;
- unsupported or absent directions stated as absent rather than implied.

Generated API documentation remains the authority for exact type signatures. The README, conversion reference, diagram, and package skill **MUST NOT** contradict one another.

## 10. Verification

This standard does not define an automatic verification record inside the README.

The following are prohibited in this standard:

- automatically generated verification tables embedded in immutable package README files;
- Fresher core extensions for dynamic verification variables;
- publication dates duplicated inside README files.

Trust is created through live badges, honest claims, working CI, and links to the underlying checks.

A compliant README **SHOULD** contain a short `Verification` section describing what CI actually does. For the reference implementation, the intended factual content is limited to:

- formatting checks;
- static analysis;
- unit tests;
- `skills_lint` validation;
- Flutter stable;
- Ubuntu, macOS, and Windows runners.

The section **MUST NOT** claim that these checks pass unless CI is actually configured to run them. It **MUST NOT** claim platform-specific behavior that has not been tested.

For fleet products, the verification text **MUST** describe the workflow that actually exists rather than copying the reference implementation. The current generated baseline is Dart stable on Ubuntu for pure Dart packages and Flutter stable across Ubuntu, macOS, and Windows for Flutter packages. Product-specific workflow differences override those baselines.

When material to consumer trust, the section **SHOULD** also state the negative verification boundary. For the current `flutter_image_converter` implementation, the README explicitly states that CI does not run Android, iOS, or web runtime tests, does not measure coverage, and does not test the lower Dart SDK bound or a minimum Flutter version. Live workflow runs are the evidence source; immutable timestamps and durations are not copied into the README.

## 11. Package-shipped AI skill

The reference package **MUST** ship a package-scoped AI skill under `skills/` following the Dart package skill mechanism.

The skill directory name **MUST** be prefixed with the package name. The skill **MUST** be validated with `skills_lint` in CI. The skill is part of the package's agent-facing surface and must therefore be held to the same accuracy standard as the README.

The README prompts and the shipped skill have different roles:

- README prompts are copyable quick-start entry points.
- The shipped skill is the durable package-provided agent capability.

The skill **MUST NOT** become an independent source of truth for API shape. It should point to the member-level conversion reference or generated API documentation for exact API surface and should carry operational rules: input selection, byte contracts, error handling, resource ownership, performance boundaries, and verification commands.

## 12. Supporting human-facing documents

### 12.1 `CONTRIBUTING.md`

`CONTRIBUTING.md` **MUST** be a concise operational entry point: how to report issues, how to propose changes, how to run local validation, and where the style guide applies. It **MUST NOT** consist primarily of generic open-source community filler.

### 12.2 `SECURITY.md`

`SECURITY.md` **MUST** state the supported maintenance posture and the preferred vulnerability-reporting path. It **MUST NOT** promise response times or support levels that Warpgogol has not committed to.

### 12.3 `STYLEGUIDE.md`

`STYLEGUIDE.md` **MUST** identify the governing Dart/Flutter style baseline and any product-specific deviations. It **SHOULD** prefer references to maintained style sources over duplicating large amounts of generic style guidance.

### 12.4 `CODE_OF_CONDUCT.md`

`CODE_OF_CONDUCT.md` **MUST** state behavioral expectations and the enforcement contact path in direct language. It **MUST NOT** be treated as a branding document.

### 12.5 `example/README.md`

`example/README.md` **MUST** state what the example demonstrates, its prerequisites, and the exact command needed to run it. It **SHOULD** be short enough that a consumer can verify the example without reading the main package README first.

## 13. Editorial rules

1. Use no emoji in the README or supporting human-facing template documents.
2. Use a concise engineering register.
3. Write for the developer-consumer first.
4. Do not ask readers to star the repository.
5. Do not invite readers to send articles or use the README as a personal publishing channel.
6. Do not include personal maintenance caveats or statements that undermine confidence without adding operational information.
7. Do not include generic open-source guide links when a short local instruction is more useful.
8. Move roadmap or TODO material to issues or a dedicated roadmap location rather than embedding it in the README.
9. Acknowledgements may remain, but they must be short, specific, and attributable.
10. Do not claim coverage, support, performance, or compatibility that is not backed by code, tests, CI, or documentation.

## 14. Fixed attribution and signature

For `flutter_image_converter`, attribution **MUST** use exactly:

```text
Originally created by Andrii Syrokomskyi.
Maintained by Warpgogol as part of Warpgogol Open Engineering.
```

The closing signature is permanent for this standard. For the `flutter_image_converter` reference implementation it **MUST** use exactly:

```markdown
**Small tools. Serious engineering.**

Read the source. Run the tests. Decide for yourself.

[warpgogol®](https://warpgogol.com) ![](https://raw.githubusercontent.com/syrokomskyi/flutter_image_converter/master/images/warpgogol-mark.png) open engineering
```

The Engineering Mark described in §6.2 is the separator before `open engineering`, not an optional prefix. Other products adopting v0.3.1 use the same composition with their own canonical absolute mark URL. The closing signature **MUST NOT** otherwise be localized, expanded, decorated with emoji, or replaced by a larger logo.

## 15. Current implementation scope boundary

The v0.3 `flutter_image_converter` reference implementation includes:

- reference README generation through `dart_flutter_fresher` templates;
- composition-scoped template inputs;
- opening tagline and API fingerprint;
- a self-contained deterministic quick start;
- fenced agent prompts with acceptance criteria;
- conversion-map SVG source and WebP render;
- a compact direction-level README matrix plus the full `docs/conversions.md` member-level reference;
- explicit byte, static-dispatch, performance, error, timeout/cancellation, and resource-ownership contracts;
- the inline Warpgogol Engineering Mark;
- plain-text Fresher provenance;
- package-shipped AI skill under `skills/`;
- `skills_lint` validation in CI;
- correction of inaccurate `pubspec.yaml` metadata;
- CI on Flutter stable across Ubuntu, macOS, and Windows;
- migration of the human-facing template documents listed in section 3.

The v0.3.3 fleet rollout includes:

- generalized v0.3 composition for the Dart and Flutter products that had product-specific Fresher overlays at rollout time;
- product-specific API fingerprints, recipe prompts, capability statements, contracts, import blocks, and deterministic quick-start examples;
- the repository-owned Engineering Mark in each rolled-out product;
- per-product generated README commits;
- no Fresher core change.

The v0.3 implementation still excludes:

- publishing new versions to pub.dev;
- mechanical rollout to products outside the Fresher overlay inventory;
- image lifecycle or resource-management code fixes;
- reproduction tests for the externally reported image lifecycle defects;
- verification of minimum Dart or Flutter versions;
- GitHub repository or organization migration;
- GitHub About, CHANGELOG, and pub.dev metadata synchronization beyond the existing accurate `pubspec.yaml` description;
- Fresher core changes;
- automatic verification records;
- package renames;
- import-path changes.

## 16. Compliance checklist

A v0.3 README implementation is compliant only when all of the following are true:

- [ ] It does not open with a package-name H1.
- [ ] The first line carries the required engineering imprint, with the Engineering Mark replacing the middle dot as the separator.
- [ ] The opening statement is accurate and does not advertise removed capabilities.
- [ ] An API fingerprint is present.
- [ ] Core badges are limited to pub version, CI status, and pub points.
- [ ] Prohibited vanity and decorative badges are absent.
- [ ] Quick start appears before the capability or conversion map.
- [ ] `For coding agents` appears inside quick start before deterministic setup.
- [ ] Copyable AI-agent prompts use fenced `text` blocks, purpose captions, and acceptance criteria.
- [ ] Deterministic setup commands remain present and the minimal example is reproducible without undeclared project state.
- [ ] For conversion packages, the README compact matrix is direction-level and links to the full member-level reference where one exists.
- [ ] When the product uses a visual diagram, the diagram has an editable SVG source and a portable WebP render.
- [ ] Any brand line inside the visual diagram uses the Engineering Mark separator rather than the middle dot.
- [ ] Contracts and limitations disclose material byte, error, resource, performance, and platform boundaries.
- [ ] Verification claims match the actual CI configuration and do not hide material negative boundaries.
- [ ] The package skill is present and validated when the package ships one.
- [ ] Attribution uses the fixed original-author/current-maintainer form.
- [ ] The Fresher provenance marker appears only in the lower colophon zone.
- [ ] The closing signature composition is verbatim, including the Engineering Mark separator.
- [ ] No emoji are used.

## 17. Evolution

This specification may evolve when:

- fleet implementations expose missing generality in the standard;
- Warpgogol adopts a verification-evidence registry;
- coverage measurement becomes enforced fleet-wide;
- GitHub repository migration changes canonical links;
- the standard is extended beyond small Dart/Flutter packages;
- Fresher core gains a principled mechanism for dynamic generated variables.

Changes to fixed verbatim strings require explicit human acceptance because they are cross-product identity and compatibility inputs.
