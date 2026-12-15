---
reviewId: REVIEW-CODE-2026-12-15-33
date: '2026-12-15'
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: pass
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
- id: OBS-A-1
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/animation_tools/lib/spine/spine_animation_tools.dart
    line: 101
  claim: '`copy` recursively deletes its destination before copying and has no overlap guard. Passing
    the source directory itself, a child of the source, or a parent of the source can therefore delete
    the original animation or recurse into the copy destination. The CLI even normalizes an empty `--copy`
    value back to `sourcePath`, making the destructive path reachable from the documented front end.'
  fix: Reject overlapping source/destination paths before deleting anything, using canonical path equality/containment
    checks, and add regression evidence that the source survives an attempted same-path copy.
  resolution: 'Исправлено в `9d69da1 fix: preserve spine assets and animation operations`: canonicalized
    source/destination paths are checked with equality and containment in both directions before any deletion.
    Regression test initially showed the same-path copy did not throw and deleted the copied fixture;
    it now expects `ArgumentError` and confirms `owl.json` survives.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/animation_tools/lib/spine/spine_animation_tools.dart
    line: 358
  claim: '`scale` decodes the WebP texture but writes `encodePng(scaled)` bytes back into the `.webp`
    file. The result is a PNG payload with a WebP filename, contradicting the documented strict WebP texture
    contract even though byte-sniffing decoders can accidentally read it.'
  fix: Encode the scaled image as WebP with the current `image` package API and add regression evidence
    that the output file is a valid WebP bitstream, not merely decodable PNG bytes.
  resolution: 'Исправлено в `9d69da1`: scaling uses `encodeWebP`. Regression evidence initially failed
    `WebPDecoder().isValidFile(bytes)`; after the fix the bytes are valid WebP and are not valid PNG.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/animation_tools/lib/spine/spine_animation_tools.dart
    line: 260
  claim: '`moveAnimation` and `removeAnimation` validate only whether the animations map is non-empty,
    not whether the requested key exists. A missing `nameFrom` is reported as found and `SpineSkeletonJson.moveAnimation`
    can create a null-valued target entry; remove falsely reports success for a missing key.'
  fix: Validate key presence with `containsKey`, make the low-level move operation non-corrupting for
    missing keys, and add regression evidence that a missing source animation does not create the target
    key.
  resolution: 'Исправлено в `9d69da1`: high-level move/remove use `containsKey`, and `SpineSkeletonJson.moveAnimation`
    is a no-op for a missing source key. Regression tests initially observed a created `target` key; they
    now verify high-level and low-level missing moves leave `target` absent and preserve existing animations.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/animation_tools/lib/spine/spine_texture_atlas.dart
    line: 85
  claim: Atlas numeric parsing uses `\d+` for values and replacement. Negative integer coordinates/offsets,
    which are valid integer atlas values, lose their sign when read or scaled.
  fix: Support signed integers in extraction and replacement while preserving the documented integer-only
    limitation, and add regression evidence for negative `xy`/`offset` values.
  resolution: 'Исправлено в `9d69da1`: extraction and replacement regexps accept signed integers. Regression
    evidence initially parsed `xy: -2, -690` as positive x/y; after the fix both values remain negative
    and scaling by 1 preserves the source line.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/animation_tools/lib/spine/spine_animation_tools.dart
    line: 282
  claim: The move success log says the animation moved to `$nameFrom` instead of `$nameTo`, so CLI/library
    output misreports the mutation that just happened.
  fix: Correct the logged target name.
  resolution: 'Исправлено в `9d69da1`: the success message logs `$nameTo`; test output now shows `Animation
    idle_offset moved to idle`.'
diffRange: products/animation_tools:2f9a813c1f6e175a2ccb77f8aef12506d3c392f5...HEAD
candidateSha: 9d69da1eb5cdf7fe2475f21e2d0e3d53e5bd98f9
filesReviewed:
- products/animation_tools/lib/spine/spine_animation_tools.dart
- products/animation_tools/lib/spine/spine_texture_atlas.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/animation_tools/lib/spine/spine_animation_tools.dart
- products/animation_tools/lib/spine/spine_texture_atlas.dart
---

# Corrected Verification Review: products/animation_tools

This is a create-only schema correction for `review-2026-12-14-22-28-products-animation-tools-fix-verification.md` (`REVIEW-CODE-2026-12-14-23`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `9d69da1`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-22-18-products-animation-tools.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-22-18-products-animation-tools.md` (`REVIEW-CODE-2026-12-14-22`)
- Legacy verification: `review-2026-12-14-22-28-products-animation-tools-fix-verification.md` (`REVIEW-CODE-2026-12-14-23`)
- Corrected review: `REVIEW-CODE-2026-12-15-33`
- Candidate SHA: `9d69da1eb5cdf7fe2475f21e2d0e3d53e5bd98f9`
