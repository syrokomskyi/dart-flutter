---
reviewId: REVIEW-CODE-2026-12-15-29
date: 2026-12-15
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: warning
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/uni_color_model/lib/src/palette.dart
      line: 36
    claim: >-
      `UniPalette.file` corrupts the alpha of every color it loads. It explicitly detects four-channel rows and prepends `0xff` for three-channel rows, but then converts that ARGB list through `argbInt8ToRgbInt8`, deliberately discarding alpha. The resulting 24-bit RGB integer is passed to `iterableInt`, whose parser interprets input as ARGB; because the high alpha byte is now zero, even opaque RGB file entries become fully transparent (`channel0 == 0`). Four-channel entries lose their original alpha as well. Rows with neither three nor four channels are not rejected deliberately and can instead misdecode or fail with incidental range errors.
    fix: >-
      Preserve the packed ARGB value (or construct ARGB colors directly) when loading three- and four-channel rows, validate row length and byte ranges before conversion, and pin opaque default alpha plus explicit alpha preservation with file-backed regressions.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/uni_color_model/lib/src/converters/int_8_string_int_hex.dart
      line: 18
    claim: >-
      String hex conversion is internally inconsistent and does not implement the format contract documented in the README. The integer parser removes `#` but does not normalize whitespace or shorthand forms; object/list converters do not remove `#` at all and instead read raw character positions, so a valid-looking `#rrggbb` string is shifted and misparsed. `isArgbInt8HexColor`/`isRgbInt8HexColor` strip `#` only for the length check but parse the original string, causing decorated valid values to report false. The README simultaneously promises optional `#`, spaces between channels, case-insensitivity, and shorthand forms such as `#abc` and `#a`.
    fix: >-
      Introduce one normalization/validation path for int8 hex strings, use it consistently in validators, integer/object/list converters, support the documented optional hash, whitespace, case-insensitive input, and shorthand expansion, and reject malformed input deliberately.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/uni_color_model/lib/src/extensions/string.dart
      line: 7
    claim: >-
      Positional string channel extraction returns the sentinel `-1` when a channel is absent. That sentinel is outside the declared byte range, is indistinguishable from a caller mistake only if checked manually, and silently becomes `255` when masked by the bit-packers. The extractors also operate on undecorated raw string positions even though neighboring APIs accept or document `#`/whitespace forms, making behavior depend on presentation rather than parsed color content.
    fix: >-
      Make channel extraction parse the normalized hex representation and throw a deliberate format/range error when the requested byte is absent; remove the `-1` sentinel contract and update tests that currently pin it.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/uni_color_model/lib/src/models/color.dart
      line: 75
    claim: >-
      `UniColor` value equality and hashing are broken. Equality compares `channelDepths` and `channelRanges` with list identity rather than list contents, so two colors constructed separately with numerically identical metadata can be unequal. Conversely `hashCode` creates a fresh temporary list and returns that list's identity hash, so the same object can produce different hash codes across calls; equal objects have no reliable equal-hash guarantee. This makes the type unsafe in sets, maps, sorting caches, and equality-based tests despite being modeled as an immutable value object.
    fix: >-
      Use deep equality/hash support for list- and map-valued fields (the package already depends on `collection`), construct a stable hash with `Object.hash`/`Object.hashAll`, align equality and hash inputs exactly, and pin deep equality plus hash stability regressions.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/uni_color_model/lib/src/models/color.dart
      line: 63
    claim: >-
      Name semantics are self-contradictory. For an unnamed color, `name` is empty but `names` synthesizes `{defaultLanguage: ''}`, so `hasName` is true even though no usable name exists. If `_name` and `_names` are both supplied, the singular and plural views can disagree rather than forming one effective multilingual map. Equality checks only the singular effective `name` while hashing includes the plural `names` object, further weakening the value-object contract.
    fix: >-
      Define one effective names map (with explicit default-language name taking precedence), make `hasName` reflect at least one non-empty localized name, align equality/hash semantics with that map, and implement value equality/deep hashing for `Names` itself.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: observation
    status: open
    location:
      path: products/uni_color_model/lib/src/extensions/double.dart
      line: 12
    claim: >-
      `double.int8ChannelHexColor` formats one 8-bit channel with `hex(6)`, producing a six-digit color triplet-shaped string for a single channel (for example white becomes `0000ff` rather than `ff`). A channel representation should be fixed to two hex digits; the current width silently invites invalid concatenated colors.
    fix: >-
      Format the single channel with two digits and pin representative zero/full-scale values.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/uni_color_model/lib/src/extensions/uni_color.dart
      line: 3
    claim: >-
      `lib/src/extensions/uni_color.dart` is almost entirely commented-out redesign residue (hundreds of lines referencing obsolete `$1`/`$2` tuple accessors), while `lib/src/converters/double.dart` contains an empty extension. Both files are exported through the barrel, so agents must read dead or vacuous API surface to infer the real typed-color contract. The current 0.2.2 release explicitly rolled forward to the typed-color API, leaving this residue without an owner or executable contract.
    fix: >-
      Remove the dead redesign residue and vacuous converter part from the barrel (or implement a real contract if one is still intended). Do not keep speculative pseudo-code in the published source tree.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/uni_color_model/README.md
      line: 41
    claim: >-
      The README teaches APIs that do not exist and presents aspirational converter rows as supported facts. The first usage example calls `0x1805db.rgbInt8Color`, but the actual getter is `rgbInt8ToRgbInt8Color`; the converter examples invoke getters with parentheses and reference nonexistent `rgbInt8ToRgbInt16Color`/`rgbInt8ToRgbInt16` APIs. Broad matrices claim complete CMYK/HSL/HSV/XYZ, type, depth, and structure support even though the executable implementation is centered on RGB/ARGB int8 plus a generic container. This makes the package's public contract untestable and misleads downstream users.
    fix: >-
      Rewrite the usage and converter documentation around executable APIs, clearly separate implemented behavior from future design notes, remove nonexistent examples or mark them as unimplemented proposals, and narrow support claims to what tests actually pin.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/uni_color_model/.github/workflows/dart-ci.yml
      line: 4
    claim: >-
      CI is not aligned with the active branch or the strict local gate. The release lineage lives on `develop` (`master` is an ancestor of `develop`), yet push/pull_request triggers cover only `master`; fixes on the active branch can merge without CI. The workflow also runs plain `dart analyze`, while the local quality gate requires `--fatal-infos --fatal-warnings`, allowing small warnings to pass remotely that the sweep is supposed to eliminate.
    fix: >-
      Trigger CI for the active maintenance branches (at minimum `master` and `develop`) and use the same strict analyzer command locally and in CI; keep format and serial tests aligned with product verification.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: open
    location:
      path: products/uni_color_model/pubspec.lock
      line: 1
    claim: >-
      The checked-in resolution is stale: `dart pub outdated` reports direct dependency `wfile` locked at 0.5.5 while compatible 0.5.6 is resolvable within the declared `^0.5.4` constraint. Keeping the lock behind the compatible line leaves verification unreproducible against the best current dependency patch line.
    fix: >-
      Refresh the lockfile with `dart pub upgrade`, verify no downgrade or deletion occurs, and rerun the full verification suite.
diffRange: products/uni_color_model:02c28816280a0127328ed7222deedb38ac55ddc8
candidateSha: 02c28816280a0127328ed7222deedb38ac55ddc8
filesReviewed:
  - products/uni_color_model/pubspec.yaml
  - products/uni_color_model/pubspec.lock
  - products/uni_color_model/analysis_options.yaml
  - products/uni_color_model/README.md
  - products/uni_color_model/CHANGELOG.md
  - products/uni_color_model/.github/workflows/dart-ci.yml
  - products/uni_color_model/lib/uni_color_model.dart
  - products/uni_color_model/lib/src
  - products/uni_color_model/test
  - products/uni_color_model/example/main.dart
  - products/uni_color_model/example/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/uni_color_model/README.md
  - products/uni_color_model/lib/uni_color_model.dart
  - products/uni_color_model/lib/src/models/color.dart
  - products/uni_color_model/lib/src/names.dart
  - products/uni_color_model/lib/src/palette.dart
  - products/uni_color_model/lib/src/converters/int_8_string_int_hex.dart
  - products/uni_color_model/lib/src/extensions/string.dart
  - products/uni_color_model/test
---

# Code review: products/uni_color_model

## Verdict: Needs revision (blockLevel: warning)

The mechanical floor is deceptively green: `dart pub get`, strict format, strict analyzer, 69/69 tests, dartdoc, and publish dry-run all pass, and publish reports zero warnings. Semantic review nevertheless finds critical correctness defects in palette alpha handling, string hex parsing, and value-object equality/hash behavior, plus documentation and CI drift.

## Mechanical floor

- `dart pub get` — green; reports compatible `wfile` 0.5.6 while lock has 0.5.5.
- `dart format --output=none --set-exit-if-changed .` — green, 34 files/0 changed.
- `dart analyze --fatal-infos --fatal-warnings` — green, no issues.
- `dart test --concurrency=1` — green, 69/69.
- `dart doc --dry-run` — green, 0 warnings/errors.
- `dart pub publish --dry-run` — exit 0, `Package has 0 warnings`.

## Review notes

Axis A dominates because the package is a value/conversion library: small bit-level mistakes silently change colors. The existing tests exercise the happy path but pin some undesirable behavior (notably `-1` channel sentinels) and omit alpha preservation, decorated/shorthand hex input, deep equality, and hash stability. Axis E documentation is not a minor polish issue here because the README is the primary downstream contract and currently points users at nonexistent APIs.
