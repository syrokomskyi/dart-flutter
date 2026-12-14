---
reviewId: REVIEW-CODE-2026-12-14-22
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: hard-block
verdict: rejected
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/animation_tools/lib/spine/spine_animation_tools.dart
      line: 101
    claim: >-
      `copy` recursively deletes its destination before copying and has no overlap guard. Passing the source directory itself, a child of the source, or a parent of the source can therefore delete the original animation or recurse into the copy destination. The CLI even normalizes an empty `--copy` value back to `sourcePath`, making the destructive path reachable from the documented front end.
    fix: >-
      Reject overlapping source/destination paths before deleting anything, using canonical path equality/containment checks, and add regression evidence that the source survives an attempted same-path copy.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/animation_tools/lib/spine/spine_animation_tools.dart
      line: 526
    claim: >-
      `scale` decodes the WebP texture but writes `encodePng(scaled)` bytes back into the `.webp` file. The result is a PNG payload with a WebP filename, contradicting the documented strict WebP texture contract even though byte-sniffing decoders can accidentally read it.
    fix: >-
      Encode the scaled image as WebP with the current `image` package API and add regression evidence that the output file is a valid WebP bitstream, not merely decodable PNG bytes.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/animation_tools/lib/spine/spine_animation_tools.dart
      line: 425
    claim: >-
      `moveAnimation` and `removeAnimation` validate only whether the animations map is non-empty, not whether the requested key exists. A missing `nameFrom` is reported as found and `SpineSkeletonJson.moveAnimation` can create a null-valued target entry; remove falsely reports success for a missing key.
    fix: >-
      Validate key presence with `containsKey`, make the low-level move operation non-corrupting for missing keys, and add regression evidence that a missing source animation does not create the target key.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/animation_tools/lib/spine/spine_texture_atlas.dart
      line: 76
    claim: >-
      Atlas numeric parsing uses `\d+` for values and replacement. Negative integer coordinates/offsets, which are valid integer atlas values, lose their sign when read or scaled.
    fix: >-
      Support signed integers in extraction and replacement while preserving the documented integer-only limitation, and add regression evidence for negative `xy`/`offset` values.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/animation_tools/lib/spine/spine_animation_tools.dart
      line: 446
    claim: >-
      The move success log says the animation moved to `$nameFrom` instead of `$nameTo`, so CLI/library output misreports the mutation that just happened.
    fix: >-
      Correct the logged target name.
diffRange: products/animation_tools:2f9a813c1f6e175a2ccb77f8aef12506d3c392f5...HEAD
candidateSha: 4a09112dd04a719c8cf378cccdcdd2f61ebfbc3d
filesReviewed:
  - products/animation_tools/pubspec.yaml
  - products/animation_tools/README.md
  - products/animation_tools/bin/main.dart
  - products/animation_tools/example/main.dart
  - products/animation_tools/lib/animation_tools.dart
  - products/animation_tools/lib/extensions/num_extension.dart
  - products/animation_tools/lib/spine/spine_animation_tools.dart
  - products/animation_tools/lib/spine/spine_skeleton_json.dart
  - products/animation_tools/lib/spine/spine_texture_atlas.dart
  - products/animation_tools/test/spine_copy_test.dart
  - products/animation_tools/test/spine_move_animation_test.dart
  - products/animation_tools/test/spine_remove_animation_test.dart
  - products/animation_tools/test/spine_scale_test.dart
  - products/animation_tools/test/spine_texture_atlas_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/animation_tools/pubspec.yaml
  - products/animation_tools/README.md
  - products/animation_tools/bin/main.dart
  - products/animation_tools/lib/spine/spine_animation_tools.dart
  - products/animation_tools/lib/spine/spine_skeleton_json.dart
  - products/animation_tools/lib/spine/spine_texture_atlas.dart
---

# Code review: products/animation_tools full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical gates зелёные и publish dry-run имеет 0 warnings, но semantic pass нашёл data-loss path в `copy` и format violation в central `scale` operation.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 14 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+10: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- `git status --short` перед review — пусто.

## Ось A — структурная корректность

OBS-A-1..OBS-A-4. Copy overwrite behavior itself может быть intentional для independent destination, но overlapping paths обязаны быть rejected до deletion. WebP extension contract explicit в README.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

`image` 4.13 already exposes `encodeWebP`; PNG-in-WebP является migration defect, не dependency limitation.

## Ось D — forward-only compliance

Stale commented Flutter compression block не является active parallel implementation; основные fixes должны быть canonical, без fallback format mismatch.

## Ось E — ясность для агентов

OBS-E-1. `\warning Today recognize only with integer numbers` остаётся accurate для decimals после исправления signed integers.

## Ось F — прагматизм

Fixes локальны и не требуют redesign CLI. Full Spine mesh/vertex scaling semantics intentionally не записаны как finding: existing fixture/README допускают narrower interpretation of skeleton geometry, а доменная uncertainty требует отдельного design pass.

## Ось G — слепые зоны

Missing-animation negative cases, overlapping copy paths, texture bitstream format и signed atlas coordinates не покрыты existing tests.

## Ось H — вывод о переломе

OBS-A-1 и OBS-A-2 hard-block acceptance: один defect может уничтожить source data, другой создаёт incorrectly typed central artifact.

## Соответствие спецификации

README promises copy/scale/remove/rename over coherent Spine file sets with strict WebP texture. Current implementation violates WebP and makes destructive copy path possible.

## Вопросы автору

Нет блокирующих вопросов для recorded findings. Отдельный open design question — какие именно Spine skeleton numeric arrays/fields должны scale beyond `x/y/width/height`; он intentionally не размывает current fix scope.
