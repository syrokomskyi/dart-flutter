---
reviewId: REVIEW-CODE-2026-12-15-30
date: 2026-12-15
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
      path: products/uni_color_model/lib/src/palette.dart
      line: 36
    claim: >-
      `UniPalette.file` corrupts the alpha of every color it loads. It explicitly detects four-channel rows and prepends `0xff` for three-channel rows, but then converts that ARGB list through `argbInt8ToRgbInt8`, deliberately discarding alpha. The resulting 24-bit RGB integer is passed to `iterableInt`, whose parser interprets input as ARGB; because the high alpha byte is now zero, even opaque RGB file entries become fully transparent (`channel0 == 0`). Four-channel entries lose their original alpha as well. Rows with neither three nor four channels are not rejected deliberately and can instead misdecode or fail with incidental range errors.
    fix: >-
      Preserve the packed ARGB value (or construct ARGB colors directly) when loading three- and four-channel rows, validate row length and byte ranges before conversion, and pin opaque default alpha plus explicit alpha preservation with file-backed regressions.
    resolution: >-
      Resolved in product commit `87be1d3 fix: restore color conversion and value semantics`: file rows are validated as exactly three RGB or four ARGB byte channels, out-of-range values throw `FormatException`, and the packed ARGB integer is preserved rather than reduced through RGB before reparsing. Red-first evidence: black/white RGB entries loaded with alpha `0` instead of `0xff`, explicit ARGB alpha loaded as `0`, a two-channel row produced an incidental `RangeError`, and channel value `300` was accepted. Final regressions prove opaque default alpha, explicit `0x80` alpha preservation, and deliberate rejection of malformed rows.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: resolved
    location:
      path: products/uni_color_model/lib/src/converters/int_8_string_int_hex.dart
      line: 18
    claim: >-
      String hex conversion is internally inconsistent and does not implement the format contract documented in the README. The integer parser removes `#` but does not normalize whitespace or shorthand forms; object/list converters do not remove `#` at all and instead read raw character positions, so a valid-looking `#rrggbb` string is shifted and misparsed. `isArgbInt8HexColor`/`isRgbInt8HexColor` strip `#` only for the length check but parse the original string, causing decorated valid values to report false. The README simultaneously promises optional `#`, spaces between channels, case-insensitivity, and shorthand forms such as `#abc` and `#a`.
    fix: >-
      Introduce one normalization/validation path for int8 hex strings, use it consistently in validators, integer/object/list converters, support the documented optional hash, whitespace, case-insensitive input, and shorthand expansion, and reject malformed input deliberately.
    resolution: >-
      Resolved in `87be1d3`: `_normalizeHexBytes`/`_normalizeInt8HexColor` now form the single parsing path for validators, integer, object, and list converters. Optional hash characters, whitespace, mixed case, one-digit and three-digit RGB shorthand are normalized before conversion; malformed values throw `FormatException`. Red-first evidence: decorated RGB/ARGB validators returned false, shorthand `#a` threw `ArgumentError`, and malformed input threw the wrong exception type. Final tests pin decorated RGB/ARGB integer/object/list equality, shorthand expansion, validator truth, and malformed-input failure type.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/uni_color_model/lib/src/extensions/string.dart
      line: 7
    claim: >-
      Positional string channel extraction returns the sentinel `-1` when a channel is absent. That sentinel is outside the declared byte range, is indistinguishable from a caller mistake only if checked manually, and silently becomes `255` when masked by the bit-packers. The extractors also operate on undecorated raw string positions even though neighboring APIs accept or document `#`/whitespace forms, making behavior depend on presentation rather than parsed color content.
    fix: >-
      Make channel extraction parse the normalized hex representation and throw a deliberate format/range error when the requested byte is absent; remove the `-1` sentinel contract and update tests that currently pin it.
    resolution: >-
      Resolved in `87be1d3`: channel extraction now uses `_int8ChannelAt` over normalized bytes and throws `FormatException` when the requested byte is absent. Red-first evidence: missing channels returned `-1` and decorated input misparsed raw `#`/space positions. Final tests pin deliberate missing-channel errors and correct extraction from decorated input.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: critical
    status: resolved
    location:
      path: products/uni_color_model/lib/src/models/color.dart
      line: 75
    claim: >-
      `UniColor` value equality and hashing are broken. Equality compares `channelDepths` and `channelRanges` with list identity rather than list contents, so two colors constructed separately with numerically identical metadata can be unequal. Conversely `hashCode` creates a fresh temporary list and returns that list's identity hash, so the same object can produce different hash codes across calls; equal objects have no reliable equal-hash guarantee. This makes the type unsafe in sets, maps, sorting caches, and equality-based tests despite being modeled as an immutable value object.
    fix: >-
      Use deep equality/hash support for list- and map-valued fields (the package already depends on `collection`), construct a stable hash with `Object.hash`/`Object.hashAll`, align equality and hash inputs exactly, and pin deep equality plus hash stability regressions.
    resolution: >-
      Resolved in `87be1d3`: equality uses `ListEquality` for depth/range metadata and `Object.hash` over deep component hashes. Red-first evidence: separately constructed colors with identical metadata were unequal, and repeated `hashCode` reads on the same object changed (`347825580` vs `255560160` in the recorded run). Implementation review exposed one additional equality/hash inconsistency in the same surface: absent alpha was numerically coerced to transparent alpha `0`. A focused red regression proved RGB-without-alpha equaled explicit transparent ARGB; `NumColor.equalChannel0` now preserves null-aware identity, and the regression passes. Final tests pin deep equality, same-object hash stability, equal-object hash consistency, and alpha presence distinction.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: resolved
    location:
      path: products/uni_color_model/lib/src/models/color.dart
      line: 63
    claim: >-
      Name semantics are self-contradictory. For an unnamed color, `name` is empty but `names` synthesizes `{defaultLanguage: ''}`, so `hasName` is true even though no usable name exists. If `_name` and `_names` are both supplied, the singular and plural views can disagree rather than forming one effective multilingual map. Equality checks only the singular effective `name` while hashing includes the plural `names` object, further weakening the value-object contract.
    fix: >-
      Define one effective names map (with explicit default-language name taking precedence), make `hasName` reflect at least one non-empty localized name, align equality/hash semantics with that map, and implement value equality/deep hashing for `Names` itself.
    resolution: >-
      Resolved in `87be1d3`: `names` now constructs one effective multilingual map where an explicit singular default-language name takes precedence, `hasName` requires at least one non-empty localized value, and equality/hash include both singular and plural semantic views. `Names` itself now implements deep map equality, stable deep hash, and useful diagnostic output through `toString`. Red-first evidence: unnamed colors exposed `{'en': ''}`, independently constructed identical `Names` instances were unequal, and the explicit singular name lost to the multilingual map. All final name regressions pass.
  - id: OBS-A-6
    kind: finding
    axis: A
    severity: observation
    status: resolved
    location:
      path: products/uni_color_model/lib/src/extensions/double.dart
      line: 12
    claim: >-
      `double.int8ChannelHexColor` formats one 8-bit channel with `hex(6)`, producing a six-digit color triplet-shaped string for a single channel (for example white becomes `0000ff` rather than `ff`). A channel representation should be fixed to two hex digits; the current width silently invites invalid concatenated colors.
    fix: >-
      Format the single channel with two digits and pin representative zero/full-scale values.
    resolution: >-
      Resolved in `87be1d3`: the getter now uses `hex(2)`. Red-first evidence: zero produced `000000` instead of `00`; final coverage pins both `00` and `ff` in `test/extensions/double_test.dart`.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: resolved
    location:
      path: products/uni_color_model/lib/src/extensions/uni_color.dart
      line: 3
    claim: >-
      `lib/src/extensions/uni_color.dart` is almost entirely commented-out redesign residue (hundreds of lines referencing obsolete `$1`/`$2` tuple accessors), while `lib/src/converters/double.dart` contains an empty extension. Both files are exported through the barrel, so agents must read dead or vacuous API surface to infer the real typed-color contract. The current 0.2.2 release explicitly rolled forward to the typed-color API, leaving this residue without an owner or executable contract.
    fix: >-
      Remove the dead redesign residue and vacuous converter part from the barrel (or implement a real contract if one is still intended). Do not keep speculative pseudo-code in the published source tree.
    resolution: >-
      Resolved in `87be1d3`: the 284-line commented redesign residue and the empty converter extension were removed from both the barrel and published source tree, deleting 290 lines of dead surface. The small internal converters README now records the actual naming/getter/normalization principles rather than a false suffix rule.
  - id: OBS-E-2
    kind: finding
    axis: E
    severity: warning
    status: resolved
    location:
      path: products/uni_color_model/README.md
      line: 41
    claim: >-
      The README teaches APIs that do not exist and presents aspirational converter rows as supported facts. The first usage example calls `0x1805db.rgbInt8Color`, but the actual getter is `rgbInt8ToRgbInt8Color`; the converter examples invoke getters with parentheses and reference nonexistent `rgbInt8ToRgbInt16Color`/`rgbInt8ToRgbInt16` APIs. Broad matrices claim complete CMYK/HSL/HSV/XYZ, type, depth, and structure support even though the executable implementation is centered on RGB/ARGB int8 plus a generic container. This makes the package's public contract untestable and misleads downstream users.
    fix: >-
      Rewrite the usage and converter documentation around executable APIs, clearly separate implemented behavior from future design notes, remove nonexistent examples or mark them as unimplemented proposals, and narrow support claims to what tests actually pin.
    resolution: >-
      Resolved in `87be1d3`: the usage example now calls the real `rgbInt8ToRgbInt8Color` getter, and the entire converter section was rewritten around implemented RGB/ARGB int8 packed-int/object/list/hex-string conversions. Nonexistent rgbInt16 examples and false broad support matrices were removed; unimplemented model conversions, depths, and string formats are explicitly identified as future work. Documented flexible hex forms now match executable behavior and alpha defaults are stated plainly.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: resolved
    location:
      path: products/uni_color_model/.github/workflows/dart-ci.yml
      line: 4
    claim: >-
      CI is not aligned with the active branch or the strict local gate. The release lineage lives on `develop` (`master` is an ancestor of `develop`), yet push/pull_request triggers cover only `master`; fixes on the active branch can merge without CI. The workflow also runs plain `dart analyze`, while the local quality gate requires `--fatal-infos --fatal-warnings`, allowing small warnings to pass remotely that the sweep is supposed to eliminate.
    fix: >-
      Trigger CI for the active maintenance branches (at minimum `master` and `develop`) and use the same strict analyzer command locally and in CI; keep format and serial tests aligned with product verification.
    resolution: >-
      Resolved in `87be1d3`: push and pull-request triggers now cover both `master` and `develop`, analysis uses `dart analyze --fatal-infos --fatal-warnings`, and tests run serially with `--concurrency=1`, matching local verification. Local strict analysis is green with no issues.
  - id: OBS-C-2
    kind: finding
    axis: C
    severity: observation
    status: resolved
    location:
      path: products/uni_color_model/pubspec.lock
      line: 1
    claim: >-
      The checked-in resolution is stale: `dart pub outdated` reports direct dependency `wfile` locked at 0.5.5 while compatible 0.5.6 is resolvable within the declared `^0.5.4` constraint. Keeping the lock behind the compatible line leaves verification unreproducible against the best current dependency patch line.
    fix: >-
      Refresh the lockfile with `dart pub upgrade`, verify no downgrade or deletion occurs, and rerun the full verification suite.
    resolution: >-
      Resolved in `87be1d3`: `dart pub upgrade wfile` changed exactly one dependency (`wfile` 0.5.5 -> 0.5.6); no lockfile deletion or broad dependency cascade occurred. Final `dart pub outdated` reports `Found no outdated packages`.
diffRange: products/uni_color_model:02c28816280a0127328ed7222deedb38ac55ddc8...87be1d3ad8c9e38095fc3960379b521295665161
candidateSha: 87be1d3ad8c9e38095fc3960379b521295665161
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
  - products/uni_color_model/lib/src/models/num_color.dart
  - products/uni_color_model/lib/src/names.dart
  - products/uni_color_model/lib/src/palette.dart
  - products/uni_color_model/lib/src/converters/int_8_string_int_hex.dart
  - products/uni_color_model/lib/src/extensions/string.dart
  - products/uni_color_model/test
---

# Verification review: products/uni_color_model

## Verdict: Approved (blockLevel: pass)

All ten findings from `REVIEW-CODE-2026-12-15-29` are resolved at candidate SHA `87be1d3ad8c9e38095fc3960379b521295665161`. The product commit is atomic and the working tree was clean immediately after it. Nothing was pushed.

## Red-first evidence

Before source edits, the expanded suite failed in 17 expected places: alpha loss in file-loaded palettes, incidental/missing malformed-row validation, decorated hex validators and converters, shorthand rejection, wrong malformed-input exception type, `-1` channel sentinels, decorated channel misparse, six-digit single-channel hex, identity-based metadata equality, unstable hash codes, synthetic empty names, identity-based `Names`, and singular/plural name disagreement. During implementation review, one additional focused regression proved absent alpha incorrectly equaled explicit transparent alpha; it was fixed inside the same equality/hash finding before commit.

## Final mechanical verification

- `dart format --output=none --set-exit-if-changed .` — exit 0, `Formatted 33 files (0 changed)`.
- `dart analyze --fatal-infos --fatal-warnings` — exit 0, `No issues found!`.
- `dart test --concurrency=1` — exit 0, `+85: All tests passed!` (baseline was 69 tests).
- `dart doc --dry-run` — exit 0, `Found 0 warnings and 0 errors`.
- `dart pub outdated` — exit 0, `Found no outdated packages`.
- `dart run example/main.dart` — exit 0 and prints the documented `1805db / false / Red channel: #18` output.
- Clean-copy `dart pub publish --dry-run` — exit 0, `Package has 0 warnings`.
- `git diff --check` — exit 0.

## Notes

The package is not generated by Fresher in this fleet, so README correction was made directly in the product. The README diff is intentionally large because unsupported aspirational matrices and nonexistent converter examples were removed rather than cosmetically edited.
