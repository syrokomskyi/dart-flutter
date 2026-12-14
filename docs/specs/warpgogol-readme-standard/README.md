# Warpgogol README Standard

Status: authored draft  
Version: 0.1.0  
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

The first migration does **not** cover repository or process configuration files such as `CODEOWNERS`, markdownlint configuration, pull-request templates, editor settings, or CI implementation details beyond the verification claims made in documentation.

The first implementation is limited to `flutter_image_converter` as the reference product. Mass rollout to the rest of the fleet is a separate workstream.

## 4. Generation authority

1. Product README files governed by this standard **MUST** be generated Fresher-template-first from `dart_flutter_fresher` templates.
2. Hand-editing generated README content in a product repository **MUST NOT** be the normal maintenance path.
3. Package-specific content **MUST** live in package-specific Fresher inputs or fragments, not in manual post-generation edits.
4. This specification is the normative authority. Fresher templates are its machine-applied projection.
5. If the specification and templates disagree, the templates **MUST** be corrected rather than treating the generated output as authoritative.
6. The first implementation **MUST NOT** change Fresher core to support this standard.

## 5. Required README order

A compliant README uses this order:

1. Engineering imprint
2. Opening statement and important constraint
3. Core badges and text links
4. Quick start
5. Capability or conversion map
6. Usage
7. Platform notes and limitations
8. Verification
9. Contributing
10. Acknowledgements
11. License and attribution
12. Fresher provenance marker
13. Closing signature

For `flutter_image_converter`, the capability-map heading is `Conversion map`. Other products may use a domain-appropriate heading, but the position in the document order is fixed.

Sections that genuinely do not apply to a product may be omitted only when the omission does not hide a material limitation. For example, a package with no meaningful platform restrictions may keep `Platform notes and limitations` very short rather than inventing restrictions.

## 6. First screen

### 6.1 No package-name H1

The README **MUST NOT** begin with an H1 repeating the package name. Both GitHub and pub.dev already expose the package name in their own interface.

### 6.2 Engineering imprint

The canonical rendered form is `warpgogol® · open engineering`, where `warpgogol®` is the link text and `https://warpgogol.com` is the link target. The first line **MUST** use this exact Markdown form:

```markdown
[warpgogol®](https://warpgogol.com) · open engineering
```

### 6.3 Opening statement

The first sentence for `flutter_image_converter` **MUST** be exactly:

```markdown
Convert images between `image.Image`, `ui.Image`, `widget.Image`, `ImageProvider`, and `Uint8List` with extension methods.
```

The corresponding plain-text `pubspec.yaml` description **MUST** be exactly:

```text
Convert images between image.Image, ui.Image, widget.Image, ImageProvider, and Uint8List with extension methods.
```

The opening statement **MUST** describe real implemented capabilities. It **MUST NOT** use unsupported superlatives such as `ultimate`, `best`, or `any direction`, and it **MUST NOT** advertise removed capabilities such as Base64 conversion.

If a material constraint exists, it **MUST** appear immediately after the opening statement in one short sentence. For a Flutter-only package, the constraint should be stated directly rather than implied.

### 6.4 Text links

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

The Fresher provenance badge is retained as an exception, but it **MUST** appear in the lower colophon zone near the closing signature. It **MUST NOT** appear in the first-screen badge rows.

## 8. Quick start

`Quick start` **MUST** appear before the conversion or capability map.

A compliant quick start has two layers:

1. AI-agent-assisted use
2. deterministic setup

### 8.1 AI-agent prompts

The README **MUST** provide copyable prompts. Each prompt is a single line in the Markdown source and **MUST** be presented as a blockquote, not as a fenced code block: fenced blocks render with horizontal scrolling on GitHub and pub.dev, while a blockquote wraps visually and copying still yields the original single-line prompt. Each prompt **MUST** be preceded by a short caption stating its purpose, because the two prompts otherwise read as near-duplicates. Prompts **MUST NOT** assume files or project state that the user has not declared. They should refer to an existing asset or explicitly permit the agent to make required project changes.

For `flutter_image_converter`, the integration prompt is fixed verbatim as:

```text
Add the Flutter package `flutter_image_converter` to this project. Use `package:flutter_image_converter/flutter_image_converter.dart` and the package's extension methods instead of handwritten conversion glue. Create a minimal working example and make any required `pubspec.yaml` or asset changes.
```

The concrete recipe prompt is fixed verbatim as:

```text
Convert an existing image asset to a `ui.Image` with `flutter_image_converter` and display it in a Flutter app. Load the asset as an `AssetImage`, await `.uiImage`, render the result, and make any required asset declarations.
```

These prompts are fixed inputs for the reference implementation. Other packages **MUST** follow the same two-prompt pattern: one integration prompt and one concrete recipe prompt. The integration prompt is generic; the concrete recipe prompt is package-specific and **MUST** be authored or generated individually for each package — a verbatim reuse of another package's recipe is non-compliant.

### 8.2 Deterministic setup

The quick start **MUST** retain deterministic commands as a fallback and as a machine-readable anchor, including package installation, import, and a minimal working use of the package API.

## 9. Conversion map and authoritative matrix

For `flutter_image_converter`, the central visual is a conversion map. Decorative covers and demo screenshots **MUST NOT** be used in the README.

The conversion map has two artifacts:

1. an editable SVG source stored in the repository;
2. a WebP render referenced by the README through an absolute URL.

The SVG source is the editable origin. The WebP render is the portable display artifact because pub.dev does not reliably render SVG or `<picture>` elements. Mermaid **MUST NOT** be used as the only source of the diagram because it is not portable across GitHub and pub.dev.

The diagram is an orientation aid only. The exact Markdown conversion matrix is the authoritative reference.

The matrix **MUST** represent the real API surface, including:

- `Uint8List` conversions;
- `List<int>` conversions where they differ from `Uint8List`;
- synchronous variants such as `imageImageSync`, `widgetImageSync`, `imageProviderSync`, and `pngUint8ListSync` where they exist;
- asynchronous variants where they exist;
- unsupported or absent directions stated as absent rather than implied.

The README may remain an overview and link to generated API documentation for exhaustive member-level detail, but it **MUST NOT** present an incomplete matrix as complete.

## 10. Verification

This standard does not define an automatic verification record inside the README.

The following are prohibited in v1:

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

## 11. Package-shipped AI skill

The reference package **MUST** ship a package-scoped AI skill under `skills/` following the Dart package skill mechanism.

The skill directory name **MUST** be prefixed with the package name. The skill **MUST** be validated with `skills_lint` in CI. The skill is part of the package's agent-facing surface and must therefore be held to the same accuracy standard as the README.

The README prompts and the shipped skill have different roles:

- README prompts are copyable quick-start entry points.
- The shipped skill is the durable package-provided agent capability.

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

The closing signature is permanent for this standard and **MUST** use exactly:

```markdown
**Small tools. Serious engineering.**

Read the source. Run the tests. Decide for yourself.

[warpgogol®](https://warpgogol.com) · open engineering
```

The closing signature **MUST NOT** be localized, expanded, or decorated with emoji.

## 15. First-implementation scope boundary

The first implementation workstream includes:

- reference README generation through `dart_flutter_fresher` templates;
- conversion-map SVG source and WebP render;
- complete conversion matrix including `List<int>` and synchronous variants;
- package-shipped AI skill under `skills/`;
- `skills_lint` validation in CI;
- correction of inaccurate `pubspec.yaml` metadata;
- CI on Flutter stable across Ubuntu, macOS, and Windows;
- migration of the human-facing template documents listed in section 3.

The first implementation workstream excludes:

- publishing a new version to pub.dev;
- mass rollout to other products;
- GitHub repository or organization migration;
- Fresher core changes;
- automatic verification records;
- package renames;
- import-path changes.

## 16. Compliance checklist

A README implementation is compliant only when all of the following are true:

- [ ] It does not open with a package-name H1.
- [ ] The first line is the required engineering imprint.
- [ ] The opening statement is accurate and does not advertise removed capabilities.
- [ ] Core badges are limited to pub version, CI status, and pub points.
- [ ] Prohibited vanity and decorative badges are absent.
- [ ] Quick start appears before the capability or conversion map.
- [ ] Copyable AI-agent prompts are present.
- [ ] Deterministic setup commands remain present.
- [ ] The conversion or capability matrix is complete for the documented API categories.
- [ ] The visual diagram has an editable SVG source and a portable WebP render.
- [ ] Verification claims match the actual CI configuration.
- [ ] The package skill is present and validated when the package ships one.
- [ ] Attribution uses the fixed original-author/current-maintainer form.
- [ ] The Fresher provenance marker appears only in the lower colophon zone.
- [ ] The closing signature is verbatim.
- [ ] No emoji are used.

## 17. Evolution

This specification may evolve when:

- a second package implementation exposes missing generality in the standard;
- Warpgogol adopts a verification-evidence registry;
- coverage measurement becomes enforced fleet-wide;
- GitHub repository migration changes canonical links;
- the standard is extended beyond small Dart/Flutter packages;
- Fresher core gains a principled mechanism for dynamic generated variables.

Changes to fixed verbatim strings require explicit human acceptance because they are cross-product identity and compatibility inputs.
