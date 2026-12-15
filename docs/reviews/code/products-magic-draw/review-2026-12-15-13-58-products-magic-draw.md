---
reviewId: REVIEW-CODE-2026-12-15-49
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
- id: OBS-H-1
  kind: finding
  axis: H
  severity: critical
  status: resolved
  location:
    path: products/magic_draw/lib/src/share/classes/sphere.dart
    line: 19
  claim: 'Central sphere rendering cannot work for package consumers: `Sphere` loads `assets/images/spheres/${data.color}.webp`
    without `package: ''magic_draw''`, while `products/magic_draw` has no `assets/` directory and its
    pubspec declares no package assets. The only `blue.webp` lives in `example/assets/`; therefore the
    example accidentally works through app-local assets, but a real consumer receives neither the asset
    nor a package-scoped lookup.'
  fix: 'Bundle the sphere image in `products/magic_draw/assets/images/spheres/`, declare it in the root
    pubspec `flutter.assets`, and load it with `package: ''magic_draw''`. Add executable evidence that
    the package asset is available and keep the example on the package-provided asset path.'
  resolution: 'Исправлено в `a37a82f fix: package sphere image asset`: `blue.webp` добавлен в `assets/images/spheres/`,
    объявлен в root `flutter.assets`, а `Image.asset` использует `package: ''magic_draw''`. Новый `test/sphere_asset_test.dart`
    сначала падал с `Unable to load asset`, после исправления проходит.'
- id: OBS-A-1
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/magic_draw/lib/src/mana/pool.dart
    line: 7
  claim: '`ManaPool` state semantics are internally inconsistent: the first assert and `size ?? data!.length`
    imply a data-only constructor, but the next assert makes `size` mandatory; `resized()` cannot shrink
    even when trailing cells are null; `refilled()` sizes against the old `data.length` instead of `newData.length`;
    `data` is externally mutable despite use as BLoC state; and `props` contains the `filledCells` method
    tear-off rather than the pool contents, so Equatable cannot represent value semantics.'
  fix: 'Make `ManaPool` an immutable value object: validate either source consistently, copy input into
    an unmodifiable list, make resize/refill semantics match their names, derive equality from `data`,
    and change fill/drain handlers to copy before mutation instead of mutating the current state object.'
  resolution: 'Исправлено в `98ef716 fix: restore mana pool value semantics`: pool стал immutable value
    object с coherent constructor/copy/resize/refill/equality semantics. Расширенные `test/mana_pool_test.dart`
    сначала показали 5 failures, после исправления проходят.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/magic_draw/lib/src/aim/widgets/content.dart
    line: 25
  claim: '`tapEffectBuilder` is nullable in `AimState`, but `AimContent` unconditionally invokes `state.tapEffectBuilder!`
    after a tap. A consumer that taps before installing the optional builder receives a null-check runtime
    crash rather than a missing/no-op visual effect.'
  fix: Define the empty-builder behavior explicitly and implement it without a null assertion. The minimal
    correct behavior is to ignore aim visual effects while no builder is installed, without affecting
    path/mana handling.
  resolution: 'Исправлено в `21e69f9 fix: ignore tap effects without a builder`: tap event без builder
    стал explicit no-op. Regression test в `test/aim_bloc_test.dart` зафиксирован.'
- id: OBS-G-1
  kind: finding
  axis: G
  severity: warning
  status: resolved
  location:
    path: products/magic_draw/lib/src/aim/state.dart
    line: 13
  claim: Every tap permanently appends to `tapEffectPositions`, `tapEffectWidgets`, and `pathData`; no
    removal event or lifecycle bound exists even though the rendered effects are short fade/move animations.
    Interactive repeated use therefore grows BLoC state and the widget tree without bound.
  fix: Introduce lifecycle-bound removal for completed tap and path effects. The removal duration must
    be explicit/configurable for consumer-built aim effects and must not block the sequential event transformer;
    timers must not add events after bloc close.
  resolution: 'Исправлено в `703866a fix: expire aim and path effects`: `SetTapEffectAimEvent` получил
    explicit configurable duration с default 1200 ms; aim/path completion events удаляются через close-safe
    delayed lifecycle; path lifetime соответствует move+fade durations; rapid taps materialize first pending
    position once per frame. Widget regression tests подтверждают single/rapid expiry и path expiry.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: warning
  status: resolved
  location:
    path: products/magic_draw/pubspec.yaml
    line: 31
  claim: '`material_ui: any` and `cupertino_ui: any` are unresolved migration placeholders. `dart pub
    publish --dry-run` reports 2 warnings and suggests the current locked compatible constraints `material_ui
    ^1.13.0` and `cupertino_ui ^1.1.8`.'
  fix: Replace both `any` constraints with the publish-validated current constraints, apply the same current
    `material_ui` constraint in the example, refresh locks, and verify publish dry-run to zero warnings.
  resolution: 'Исправлено в `0c4db29 build: constrain design widget dependencies`: root constraints стали
    `material_ui: ^1.13.0` и `cupertino_ui: ^1.1.8`, example использует `material_ui: ^1.13.0`; publish
    dry-run теперь имеет 0 warnings.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/magic_draw/lib/src/magic_draw/page.dart
    line: 5
  claim: Constructing a widget mutates process-global `EquatableConfig.stringify`, and `randomIntRange`
    documents `[min; max)` while implementing inclusive max. Both are small agent-facing contract mismatches
    that make local behavior harder to reason about.
  fix: Remove the global Equatable side effect from widget construction and correct the random-range documentation
    or implementation so the contract is exact.
  resolution: 'Исправлено в `4a6487b fix: align magic draw construction contracts`: global mutation удалена,
    а implementation приведена к documented exclusive upper bound. `test/magic_draw_contract_test.dart`
    сначала воспроизвёл оба failures, после исправления проходит.'
diffRange: products/magic_draw:8a1839c200a69c62a075a0c076b5fca28d699aad...HEAD
candidateSha: 4a6487b49f534b0b49ad47b1ad30bf4d974483cc
filesReviewed:
- products/magic_draw/lib/src/share/classes/sphere.dart
- products/magic_draw/lib/src/mana/pool.dart
- products/magic_draw/lib/src/aim/widgets/content.dart
- products/magic_draw/lib/src/aim/state.dart
- products/magic_draw/pubspec.yaml
- products/magic_draw/lib/src/magic_draw/page.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/magic_draw/lib/src/share/classes/sphere.dart
- products/magic_draw/lib/src/mana/pool.dart
- products/magic_draw/lib/src/aim/widgets/content.dart
- products/magic_draw/lib/src/aim/state.dart
- products/magic_draw/pubspec.yaml
- products/magic_draw/lib/src/magic_draw/page.dart
---

# Corrected Verification Review: products/magic_draw

This is a create-only schema correction for `review-2026-12-14-21-36-products-magic-draw-fix-verification.md` (`REVIEW-CODE-2026-12-14-17`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `4a6487b`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-21-09-products-magic-draw.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-21-09-products-magic-draw.md` (`REVIEW-CODE-2026-12-14-16`)
- Legacy verification: `review-2026-12-14-21-36-products-magic-draw-fix-verification.md` (`REVIEW-CODE-2026-12-14-17`)
- Corrected review: `REVIEW-CODE-2026-12-15-49`
- Candidate SHA: `4a6487b49f534b0b49ad47b1ad30bf4d974483cc`
