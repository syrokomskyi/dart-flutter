---
reviewId: REVIEW-CODE-2026-12-14-16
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
  - id: OBS-H-1
    kind: finding
    axis: H
    severity: critical
    status: open
    location:
      path: products/magic_draw/lib/src/share/classes/sphere.dart
      line: 19
    claim: >-
      Central sphere rendering cannot work for package consumers: `Sphere` loads `assets/images/spheres/${data.color}.webp` without `package: 'magic_draw'`, while `products/magic_draw` has no `assets/` directory and its pubspec declares no package assets. The only `blue.webp` lives in `example/assets/`; therefore the example accidentally works through app-local assets, but a real consumer receives neither the asset nor a package-scoped lookup.
    fix: >-
      Bundle the sphere image in `products/magic_draw/assets/images/spheres/`, declare it in the root pubspec `flutter.assets`, and load it with `package: 'magic_draw'`. Add executable evidence that the package asset is available and keep the example on the package-provided asset path.
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/magic_draw/lib/src/mana/pool.dart
      line: 7
    claim: >-
      `ManaPool` state semantics are internally inconsistent: the first assert and `size ?? data!.length` imply a data-only constructor, but the next assert makes `size` mandatory; `resized()` cannot shrink even when trailing cells are null; `refilled()` sizes against the old `data.length` instead of `newData.length`; `data` is externally mutable despite use as BLoC state; and `props` contains the `filledCells` method tear-off rather than the pool contents, so Equatable cannot represent value semantics.
    fix: >-
      Make `ManaPool` an immutable value object: validate either source consistently, copy input into an unmodifiable list, make resize/refill semantics match their names, derive equality from `data`, and change fill/drain handlers to copy before mutation instead of mutating the current state object.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/magic_draw/lib/src/aim/widgets/content.dart
      line: 25
    claim: >-
      `tapEffectBuilder` is nullable in `AimState`, but `AimContent` unconditionally invokes `state.tapEffectBuilder!` after a tap. A consumer that taps before installing the optional builder receives a null-check runtime crash rather than a missing/no-op visual effect.
    fix: >-
      Define the empty-builder behavior explicitly and implement it without a null assertion. The minimal correct behavior is to ignore aim visual effects while no builder is installed, without affecting path/mana handling.
  - id: OBS-G-1
    kind: finding
    axis: G
    severity: warning
    status: open
    location:
      path: products/magic_draw/lib/src/aim/state.dart
      line: 13
    claim: >-
      Every tap permanently appends to `tapEffectPositions`, `tapEffectWidgets`, and `pathData`; no removal event or lifecycle bound exists even though the rendered effects are short fade/move animations. Interactive repeated use therefore grows BLoC state and the widget tree without bound.
    fix: >-
      Introduce lifecycle-bound removal for completed tap and path effects. The removal duration must be explicit/configurable for consumer-built aim effects and must not block the sequential event transformer; timers must not add events after bloc close.
  - id: OBS-C-1
    kind: finding
    axis: C
    severity: warning
    status: open
    location:
      path: products/magic_draw/pubspec.yaml
      line: 31
    claim: >-
      `material_ui: any` and `cupertino_ui: any` are unresolved migration placeholders. `dart pub publish --dry-run` reports 2 warnings and suggests the current locked compatible constraints `material_ui ^1.13.0` and `cupertino_ui ^1.1.8`.
    fix: >-
      Replace both `any` constraints with the publish-validated current constraints, apply the same current `material_ui` constraint in the example, refresh locks, and verify publish dry-run to zero warnings.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/magic_draw/lib/src/magic_draw/page.dart
      line: 5
    claim: >-
      Constructing a widget mutates process-global `EquatableConfig.stringify`, and `randomIntRange` documents `[min; max)` while implementing inclusive max. Both are small agent-facing contract mismatches that make local behavior harder to reason about.
    fix: >-
      Remove the global Equatable side effect from widget construction and correct the random-range documentation or implementation so the contract is exact.
diffRange: products/magic_draw:8a1839c200a69c62a075a0c076b5fca28d699aad...HEAD
candidateSha: 7689a816c1d1ad9cf82d3125aed053255b3e2448
filesReviewed:
  - products/magic_draw/lib/magic_draw.dart
  - products/magic_draw/lib/src/aim/bloc.dart
  - products/magic_draw/lib/src/aim/state.dart
  - products/magic_draw/lib/src/aim/widgets/content.dart
  - products/magic_draw/lib/src/magic_draw/page.dart
  - products/magic_draw/lib/src/magic_draw/widgets/gesture_layer.dart
  - products/magic_draw/lib/src/mana/bloc.dart
  - products/magic_draw/lib/src/mana/pool.dart
  - products/magic_draw/lib/src/path/bloc.dart
  - products/magic_draw/lib/src/path/state.dart
  - products/magic_draw/lib/src/share/classes/sphere.dart
  - products/magic_draw/lib/src/share/extensions/random.dart
  - products/magic_draw/example/lib/main.dart
  - products/magic_draw/pubspec.yaml
  - products/magic_draw/example/pubspec.yaml
  - products/magic_draw/README.md
contractSemantics: reviewed
contractImpactSurfaces:
  - products/magic_draw/pubspec.yaml
  - products/magic_draw/example/pubspec.yaml
  - products/magic_draw/README.md
  - products/magic_draw/lib/src/share/classes/sphere.dart
  - products/magic_draw/lib/src/mana/pool.dart
  - products/magic_draw/lib/src/aim/state.dart
  - products/magic_draw/lib/src/path/state.dart
---

# Code review: products/magic_draw full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical analysis/format/tests чисты, но central advertised sphere rendering не может работать у real package consumer из-за missing packaged asset. Дополнительно найдены нарушения value-state semantics, null crash path, unbounded interactive state и publish warnings.

## Механический уровень

`flutter analyze --fatal-infos --fatal-warnings` root/example — no issues; `dart format` — pass; root tests — `+3` pass. `dart pub publish --dry-run` — 2 warnings из-за unconstrained `material_ui`/`cupertino_ui`.

## Ось A — структурная корректность

OBS-A-1 и OBS-A-2. BLoC event handlers также прямо мутируют `state.pool.data` перед emit, что нарушает expected immutable-state discipline даже если UI обычно перерисовывается.

## Ось B — соответствие DNA

No invariants file — invariant alignment skipped.

## Ось C — соответствие экосистеме

OBS-C-1. Example повторяет `material_ui: any`, хотя является non-publishable; это всё равно учит неправильный dependency pattern.

## Ось D — forward-only compliance

Asset workaround через app-local example assets является accidental parallel path; packaged asset должен быть canonical source.

## Ось E — ясность для агентов

OBS-E-1. Закомментированный exploratory line в `gesture_layer.dart` не записан отдельным finding, потому что рядом есть active TODO и он не создаёт executable ambiguity; основной lifecycle вопрос покрыт OBS-G-1.

## Ось F — прагматизм

Не найдено justification для global Equatable mutation. Остальные dependencies используются текущим Flutter 3.50 split-widget implementation.

## Ось G — слепые зоны

OBS-G-1. Также отсутствуют widget/integration tests реального tap path; текущие tests покрывают только `ManaPool` helpers.

## Ось H — вывод о переломе

OBS-H-1 — hard blocker: central visual primitive вне example не имеет своего image asset.

## Соответствие спецификации

README показывает floating/fading spheres как central capability. Asset packaging contradiction делает этот capability missing у consumers; spec compliance неполное.

## Вопросы автору

1. Какой exact lifecycle contract у consumer-built tap effects: должна ли package владеть default duration и требовать duration для custom builder, или нужен другой completion signal?
