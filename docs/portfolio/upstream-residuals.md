# Portfolio upstream residuals

Date: 2026-12-18  
Decision record: ADR-0008, `docs/adrs/archive/implemented/adr-0008-define-fleet-portfolio-boundaries.md`

This document records externally visible portfolio boundaries and upstream work. It was first written during the autonomous local implementation round to separate actions that required explicit authority. After that authority was granted on 2026-12-18, the narrow `publish_tools` contribution and the first narrow `tiled_dart` upstream patch were executed. Strategic package-identity decisions remain open and must not be folded into mechanical release closure.

## Summary

| Product                                                    | Local boundary                                                                 | Current external state                                                                                                                                      |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tiled_dart`                                               | Experimental upstream-contribution workspace; not the controlled fleet parser. | First narrow upstream patch was merged upstream as PR #104. Remaining parser-contract gaps are evidence-backed split candidates, not a wholesale fork push. |
| `dart_tiledmap`                                            | Controlled pure-Dart Tiled parser product.                                     | `1.2.0` published and release-proven; continue normal controlled-product maintenance.                                                                       |
| `stacked_card_carousel`                                    | Non-published upstream fork and evaluation workspace.                          | Still requires an explicit strategic choice: update upstream PR #5 or pursue an owned hard fork.                                                            |
| `publish_tools`                                            | Upstream-contribution fork; no wholesale modernization push.                   | Narrow Homebrew deletion patch submitted as upstream PR #2. Residual is maintainer review and follow-through.                                               |
| `dart_company_lints`                                       | Deprecated legacy controlled package for existing consumers.                   | Still requires a separate end-of-life decision: keep listed as deprecated, unlist, or formally discontinue with migration guidance.                         |
| `ai_gen`, `base_server`, `dart_helpers`, `flutter_helpers` | Internal packages; not controlled publications.                                | Productize only after concrete external demand and a product-specific candidate decision.                                                                   |
| `flutter_grpc_demo`                                        | Non-published full-stack demo.                                                 | Optionally use as an integration showcase after its ownership and verification expectations are explicitly accepted.                                        |
| `dart_flutter_fresher`                                     | Fleet maintenance infrastructure.                                              | None; it is internal infrastructure by design.                                                                                                              |

## `tiled_dart`

Detailed evidence: `docs/portfolio/tiled-upstream-reevaluation.md`

- Upstream evaluated: `flame-engine/tiled.dart` `main` at `d40b1fb0960af9b8c0b151a4495ecae935481473`.
- Local evidence branch: `parse_multilinetext_fix` at `7363d078d15df86ecca0372d9fe5e5838ba6ccd8`.
- The original multiline-text fix and the empty-image-layer behavior are already represented upstream.
- The unmodified upstream suite passes 168/168 tests; the adapted local contract harness exposed 15 failing expectations out of 18 against that baseline.
- Some expectations are architectural feature gaps rather than narrow bugs, so wholesale patch transplantation remains inappropriate.

Executed narrow contribution:

- Issue: <https://github.com/flame-engine/tiled.dart/issues/103>
- PR: <https://github.com/flame-engine/tiled.dart/pull/104>
- Fork branch: `syrokomskyi/tiled.dart` `fix/text-attribute-casing` at `27ba475f72936e95284288945b5c896a55923d40`
- Scope: parse the lowercase text-object fields used by both TMX and JSON (`fontfamily`, `pixelsize`, `halign`, `valign`).
- Verification before submission: `dart analyze` clean, focused tests 2/2, full upstream tests 170/170.
- Hosted PR checks after submission: No AI Attribution, title validation, dartdoc, analyze, format, and test all succeeded.
- Merged upstream by `spydon` at 2026-12-18T10:14:03Z as merge commit `0f48d89c3c5f776c4365596f2b557c85f608971d`; upstream `main` now equals that commit and issue #103 is closed.

Remaining residual: schedule the separate maintainer-facing follow-up workstream. With PR #104 merged, split the remaining evidence into separate maintainer-facing issues/PRs in this order:

1. object/group correctness (`Group.type`, recursive `objectById`, `ObjectGroup.defaultColorHex`);
2. Wang parsing (`List<int>` casting, direct TMX `<wangtile>` children, legacy hexadecimal wangids), with unified modern `colors` treated as a separate API-design discussion;
3. tileset geometry/defaults (generated rectangles, margin/spacing, `<terraintypes>`, default grid orientation);
4. unencoded TMX tile-child layer/chunk data;
5. typed parse-failure contract after an explicit API decision.

The upstream repository disallows AI attribution in commits and PR descriptions. The upstream commit and PR intentionally omit the fleet's normal generated-by attribution; the control-plane re-evaluation document is the provenance record.

## `stacked_card_carousel`

- Upstream: `grihlo/stacked_card_carousel`, `master` at `603307b` (`doc: update changelog`).
- Upstream publication remains old relative to current Dart/Flutter SDKs.
- Upstream PR #5 (`Inverted direction, Upgraded SDK & dependencies`) is open since 2024-02-13. Its head is `syrokomskyi:inverted_direction` at `d807253`, not the current local `master`.
- The local fork is strictly 16 commits ahead of upstream master. Later local work includes PageController lifecycle management, real widget smoke tests, dependency modernization, and a web example scaffold.

Residual action: choose one of two explicit strategic paths:

1. upstream-first renewal — rebase or cherry-pick the lifecycle/test/example fixes onto the `inverted_direction` PR branch and update PR #5; or
2. owned hard fork — choose a new package identity, migration story, maintenance policy, and publication version before publishing anything.

Neither path was executed because this is a distinct externally visible package-identity and maintainer-relations decision, not a mechanical release residual.

## `publish_tools`

- Upstream: `faithoflifedev/publish_tools`, `main` at `5cf8a0f28b8e2666798445db752ea6ccb0d7114f` (`feat: rename skill to publish-tools-commit-message`).
- Local fork `syrokomskyi/publish_tools` mixes fleet-specific modernization with narrow behavioral fixes. Wholesale upstreaming is not appropriate.

Executed narrow contribution:

- PR: <https://github.com/faithoflifedev/publish_tools/pull/2>
- Fork branch: `syrokomskyi/publish_tools` `fix/homebrew-delete-failure` at `3487b831d8d04f7271ed6b121c7dbd9ac4a11c8b`
- Scope: when GitHub Homebrew repository deletion returns `false`, throw the constructed `GrinderException` instead of silently dropping it; regression coverage covers false and true deletion outcomes.
- Verification before submission: `dart pub get` successful, `dart analyze` clean, `dart test` 2/2.
- Hosted state after submission: PR open and mergeable; GitGuardian Security Checks succeeded.

Remaining residual: monitor PR #2, respond to maintainer feedback, and let the maintainer decide merge timing. Do not upstream the rest of the fork wholesale.

The earlier preparation artifact remains `docs/portfolio/publish_tools-homebrew-delete-failure.patch` for audit comparison.

## `dart_company_lints`

- Current state: controlled published package, legacy lifecycle, fork ownership, Fresher maintenance.
- The README already deprecates the package and tells new projects to copy rules or use maintained lint packages directly.
- No new feature investment is justified.

Residual action: make a separate end-of-life decision. Options are to keep the package listed as deprecated, unlist it while keeping versions available, or formally discontinue it with a migration endpoint. This decision affects existing consumers and pub.dev presentation, so it was not folded into release automation.

## Internal and demo products

- `ai_gen`: internal experimental package; real AI backends remain extension points. Productization requires implemented backends, demand evidence, and a controlled-publication review.
- `base_server`: internal experimental server building blocks. Productization requires a stable service contract and consumer evidence.
- `dart_helpers` / `flutter_helpers`: internal helper umbrellas. Productization requires decomposition or narrowing; publishing the current umbrellas is not a professional controlled-product boundary.
- `flutter_grpc_demo`: non-published demo. It can become the integration showcase for suite composition, but only after a deliberate demo ownership and verification decision.
- `dart_flutter_fresher`: infrastructure. It is not a publication candidate.

Residual action: none required for publication hygiene. Reclassify a product to `candidate` only through a future product-specific decision.

## Hosted CI boundary

No GitHub Actions jobs were added to internal, demo, or fork products in this round. That is intentional under the fleet's local-first verification direction. If a product is later promoted to controlled publication or hard-fork ownership, its verification surface must be decided as part of that promotion rather than inherited silently from this portfolio cleanup.
