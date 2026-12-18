---
id: ADR-0010
title: "Adopt provenance-audited generated assets in thematic images"
# Lifecycle:
#   proposed → reviewing → accepted → implemented
#   any → superseded (requires supersededBy)
#   any → rejected
status: implemented
scope: package
decider: architecture
createdAt: 2026-12-18
updatedAt: 2026-12-18
implementedAt: 2026-12-18
closedAt:
supersedes: []
supersededBy:
related:
  - ADR-0009
# Set by the deciding human together with the status change.
# Draft scaffolds must keep this empty; do not prefill a default identity.
# Format: human:<handle>
reviewers:
  - human:syrokomskyi
---

# ADR-0010: Adopt provenance-audited generated assets in thematic images

## Context

Before the 2026-12-18 investment program, `products/thematic_images` bundled its offline image dataset as `lib/src/images/local_images_data.dart`: approximately 43 MB and 3.86 million lines of generated decimal byte literals. The package described the images as openly licensed, but there was no per-image source, creator, license, attribution, or integrity manifest. That made the legal claim unverifiable, made ordinary source tooling expensive, and hid a dataset problem inside an apparently simple package API.

The fleet exploration `docs/explorations/fleet-product-investment-options.md` identified this as the clearest architectural/legal modernization candidate. The operator then ordered all five exploration directions implemented autonomously on 2026-12-18. Reconstructing provenance for the original images was impossible from repository evidence because the original per-image sources were absent. A data-preserving migration would therefore have kept an unverifiable licensing claim rather than resolving it.

## Decision

`thematic_images` bundles a deterministic, procedurally generated, provenance-audited CC0 image dataset instead of the former unverifiable third-party image corpus. The dataset contract is thematic visual variety, not pixel-stable reproduction of any historical bundled image.

- `tool/generate_local_assets.py` is the authoritative generator; it uses deterministic seeds plus no third-party image inputs.
- Every bundled asset has manifest entries for identity, keywords, dimensions, byte count, SHA-256, creator, license, license URL, attribution requirement, source, plus provenance text.
- `LocalImageAsset` is the public metadata/data record; the optional `assets` parameter on `LocalImages` is the supported dataset-adapter seam for application-owned datasets.
- Binary WebP assets remain in the repository as inspectable provenance artifacts while the generated Dart representation supplies the runtime offline dataset.

## Justification

The honest alternatives were: keep the existing corpus unchanged, spend effort attempting provenance archaeology, remove offline generation, or replace the corpus with assets whose provenance is created in-repository. Keeping the corpus preserved an unverifiable license claim and a 43 MB generated blob. Provenance archaeology could not recover evidence that was never present. Removing offline generation would reduce risk but delete a documented package feature. Procedural replacement was the only option that preserved offline behavior while making provenance mechanically auditable.

The exact pixels of the old random image corpus are not part of the semantic contract: callers request a thematic image by optional keywords and dimensions, then receive generated image data. Nevertheless, replacing the corpus is a visible behavioral change. The decision therefore states the non-pixel-stability contract explicitly rather than treating the migration as invisible refactoring.

Embedding base64 payloads in Dart remains deliberate. Splitting the dataset into a separate package or requiring asset-manifest runtime wiring would make the pure Dart package harder to consume. At the post-migration scale — 16 assets, about 170 KB of WebP bytes, about 262 KB of generated Dart — the simplicity of the embedded representation is proportionate. The separate binary files exist for auditability, regeneration comparison, plus human inspection rather than as the required runtime loading mechanism.

## Consequences

- Positive: the offline dataset has explicit license and provenance evidence; binary integrity is hash-checked; the generated Dart source shrinks from roughly 43 MB to roughly 262 KB; dataset replacement no longer requires changing `LocalImages` internals.
- Positive: deterministic generation makes future regeneration reviewable, and procedural inputs avoid embedding third-party artwork whose licensing cannot be proven.
- Negative: bundled images are synthetic compositions rather than photographic or artist-created scenes; consumers who preferred the old visual style receive different imagery.
- Negative: maintaining the generator, binary assets, manifest, generated Dart, plus public metadata creates a multi-artifact synchronization burden.
- Technical debt: keyword coverage is still small; richer scene composition, semantic search, optional external datasets, plus any future dataset-package split are deliberately out of scope. PubDev publication of local forward version 1.2.0 is a separate release decision not authorized by this ADR.

## Evolution

Revisit this decision if consumers need photographic realism, if the bundled dataset grows enough that embedded base64 harms package installation or build performance, if keyword semantics become part of a stronger compatibility contract, or if a credible curated corpus with complete provenance becomes available. Any future non-CC0 or attribution-requiring asset must make the attribution obligation mechanically visible in tests before adoption.

Post-hoc implementation evidence: `products/thematic_images` commit `f2f4cad` (`feat: audit and compact local image assets`) implementing version 1.2.0; generated artifacts under `products/thematic_images/assets/local-images/`; generator `products/thematic_images/tool/generate_local_assets.py`; public adapter/API changes under `products/thematic_images/lib/`; tests in `products/thematic_images/test/local_image_assets_test.dart`.

## Acceptance criteria

- [x] AC-1: THE asset generator SHALL use deterministic seeds for reproducible asset generation (evidence: deterministicSeedBase 7300 in products/thematic_images/assets/local-images/manifest.json; generator: products/thematic_images/tool/generate_local_assets.py)
- [x] AC-2: THE asset generator SHALL use no third-party image inputs (evidence: inputPolicy in products/thematic_images/assets/local-images/manifest.json states that all pixels are procedural compositions; generator: products/thematic_images/tool/generate_local_assets.py)
- [x] AC-3: EVERY bundled asset manifest entry SHALL carry source, creator, license, license URL, attribution requirement, dimensions, byte count, plus SHA-256 metadata (evidence: 16 entries in products/thematic_images/assets/local-images/manifest.json; test: products/thematic_images/test/local_image_assets_test.dart)
- [x] AC-4: EVERY embedded runtime payload SHALL match both its manifest SHA-256 plus its binary WebP asset bytes (evidence: test: products/thematic_images/test/local_image_assets_test.dart; `dart test` in products/thematic_images passed 18 tests on 2026-12-18)
- [x] AC-5: THE `LocalImages` public API SHALL accept a caller-supplied non-empty asset dataset through the `assets` parameter (evidence: files: products/thematic_images/lib/src/images/local_images.dart, products/thematic_images/test/local_image_assets_test.dart)
- [x] AC-6: THE generated runtime Dart representation SHALL remain compact relative to the former approximately 43 MB blob (evidence: products/thematic_images/lib/src/images/local_images_data.dart is approximately 262 KB after commit f2f4cad)
- [x] AC-7: THE package verification SHALL pass after dataset replacement (evidence: `dart test` in products/thematic_images passed 18 tests on 2026-12-18; deep coverage lane measured 87.23%; deep Wasm lane compiled the curated thematic_images probe)
