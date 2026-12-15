---
reviewId: REVIEW-CODE-2026-12-15-38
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
    path: products/dart_helpers/lib/src/classes/anchor1d.dart
    line: 2
  claim: '`Anchor1D` and `Anchor2D` are value types but do not implement equality. Runtime probe shows
    `Anchor1D(0) == Anchor1D.left` and `Anchor1D(0).byLeft` are both false; `Anchor2D(0, 0).byLeft` is
    also false. Values parsed through `buildAnchor*` therefore fail the predicates they should satisfy.'
  fix: Implement consistent value equality/hashCode/toString semantics for both anchor types and add regression
    evidence for freshly constructed and parsed values.
  resolution: 'Исправлено в `cb164c3 fix: restore helper value and conversion contracts`: `Anchor1D` and
    `Anchor2D` now implement value equality/hashCode. Regression tests initially failed for fresh const/non-const
    values and parsed anchors; they now verify equality, hash agreement, and `byLeft` behavior.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/dart_helpers/lib/src/extensions/random.dart
    line: 61
  claim: '`randomInt` can never return a positive value despite documenting a signed 32-bit range: it
    samples only `[0, 2^31)` and subtracts `2^31`, yielding `[-2^31, 0)`. Separately, `randomIntRange`
    documents `[min; max)` but uses `max - min + 1`, making `max` reachable.'
  fix: Sample the full unsigned 32-bit space before centering `randomInt`, make range generation honor
    the exclusive upper bound, validate invalid ranges, and add boundary-oriented regression evidence.
  resolution: 'Исправлено в `cb164c3`: `randomInt` samples the full unsigned 32-bit space before centering;
    range generation uses exclusive width and rejects empty/reversed ranges. Boundary tests initially
    observed no positive values and observed upper-bound leakage; after the fix 200 samples stay in range
    with positive and negative coverage, `randomIntRange(0, 1)` stays zero, and invalid ranges throw.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/dart_helpers/lib/src/extensions/color_string.dart
    line: 13
  claim: 'Color string validation checks only length after removing `#`: `''zzzzzz''.isColor` is true,
    while `toColorInt` then throws instead of returning the documented default. `colorIntToRgbString`
    also serializes full ARGB integers as eight hex digits instead of the RGB low 24 bits.'
  fix: Validate hexadecimal digits, use non-throwing parse behavior consistent with `defaultColorInt`,
    mask RGB serialization to 24 bits, and add regression evidence.
  resolution: 'Исправлено в `cb164c3`: validation requires hex digits after a single leading `#`, invalid
    input returns `defaultColorInt`, RGB serialization masks to low 24 bits. While fixing byte conversion,
    the inverse RGBA-to-ARGB bit rotation was also corrected and round-trip pinned. Regression tests cover
    invalid/valid strings, alpha omission, and conversion round trips.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/dart_helpers/lib/src/extensions/color_byte_data.dart
    line: 30
  claim: Three-byte pixel reads call `getUint32`, reading a fourth byte and throwing `IndexError` at the
    end of a 3-byte buffer. Writes accept `bytesPerColor` but always write four bytes, corrupting adjacent
    pixels for 1/2/3-byte layouts.
  fix: Implement width-aware reads/writes for supported byte widths and add regression evidence at buffer
    boundaries.
  resolution: 'Исправлено в `cb164c3`: writes serialize only the supported leading RGBA bytes, reads reconstruct
    missing channels with opaque alpha, and unsupported widths throw. Regression evidence proves 3-byte
    writes preserve the adjacent byte and reads recover RGB channels without index errors.'
- id: OBS-A-5
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/dart_helpers/lib/src/converters/vector_json_converter.dart
    line: 13
  claim: Nullable vector converters declare `JsonConverter<Vector2?, List<num>?>` but encode null as an
    empty list rather than JSON null, changing the represented value shape even though null is in the
    converter's output type.
  fix: Preserve null as null in both nullable converters and cover round trips.
  resolution: 'Исправлено в `cb164c3`: both nullable converters now return null for null. Regression tests
    cover null and nullable round-trip shape.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/dart_helpers/lib/src/constants/string.dart
    line: 7
  claim: '`newLine` returns classic-Mac `\r` on modern macOS, where the platform line terminator is `\n`
    like other Unix systems.'
  fix: Return `\n` on macOS and simplify the platform fallback.
  resolution: 'Исправлено в `cb164c3`: Windows selects `\r\n`; all other modern platforms select `\n`.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: observation
  status: resolved
  location:
    path: products/dart_helpers/pubspec.yaml
    line: 17
  claim: 'Direct dependency `dartx: any` is an unbounded constraint even for this internal library, making
    resolution non-reviewable against future incompatible releases.'
  fix: Pin the currently verified major line with a normal caret/compatible range.
  resolution: 'Исправлено в `cb164c3`: dependency is bounded as `^1.2.0` after resolution verification.
    Repository/homepage metadata was also corrected from `signmotion/dart_helpers` to the actual `syrokomskyi/dart_helpers`
    remote.'
diffRange: products/dart_helpers:6c9b6a26ef6756697c46472d17158ca30c32c5e0...HEAD
candidateSha: cb164c3ecb39dbea80f9fd3bb713d0bf70e388a3
filesReviewed:
- products/dart_helpers/lib/src/classes/anchor1d.dart
- products/dart_helpers/lib/src/extensions/random.dart
- products/dart_helpers/lib/src/extensions/color_string.dart
- products/dart_helpers/lib/src/extensions/color_byte_data.dart
- products/dart_helpers/lib/src/converters/vector_json_converter.dart
- products/dart_helpers/lib/src/constants/string.dart
- products/dart_helpers/pubspec.yaml
contractSemantics: reviewed
contractImpactSurfaces:
- products/dart_helpers/lib/src/classes/anchor1d.dart
- products/dart_helpers/lib/src/extensions/random.dart
- products/dart_helpers/lib/src/extensions/color_string.dart
- products/dart_helpers/lib/src/extensions/color_byte_data.dart
- products/dart_helpers/lib/src/converters/vector_json_converter.dart
- products/dart_helpers/lib/src/constants/string.dart
- products/dart_helpers/pubspec.yaml
---

# Corrected Verification Review: products/dart_helpers

This is a create-only schema correction for `review-2026-12-14-23-16-products-dart-helpers-fix-verification.md` (`REVIEW-CODE-2026-12-14-31`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `cb164c3`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-23-05-products-dart-helpers.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-23-05-products-dart-helpers.md` (`REVIEW-CODE-2026-12-14-30`)
- Legacy verification: `review-2026-12-14-23-16-products-dart-helpers-fix-verification.md` (`REVIEW-CODE-2026-12-14-31`)
- Corrected review: `REVIEW-CODE-2026-12-15-38`
- Candidate SHA: `cb164c3ecb39dbea80f9fd3bb713d0bf70e388a3`
