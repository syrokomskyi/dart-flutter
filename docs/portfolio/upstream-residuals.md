# Portfolio upstream residuals

Date: 2026-12-18  
Decision record: ADR-0008, `docs/adrs/archive/implemented/adr-0008-define-fleet-portfolio-boundaries.md`

This document records the external portfolio actions that were deliberately **not** performed during the autonomous local implementation round. They involve public package identity, upstream maintainer decisions, or externally visible pull-request state and therefore remain explicit residuals rather than silent side effects.

## Summary

| Product                                                    | Local boundary                                                                 | External residual                                                                                                         |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `tiled_dart`                                               | Experimental upstream-contribution workspace; not the controlled fleet parser. | Re-evaluate remaining local parser-contract evidence against current upstream before proposing anything upstream.         |
| `dart_tiledmap`                                            | Controlled pure-Dart Tiled parser product.                                     | None in this portfolio round; continue normal controlled-product maintenance.                                             |
| `stacked_card_carousel`                                    | Non-published upstream fork and evaluation workspace.                          | Decide whether to update upstream PR #5 with later lifecycle/test/example work or pursue an owned hard fork.              |
| `publish_tools`                                            | Upstream-contribution fork; no wholesale modernization push.                   | Submit the narrow Homebrew deletion patch or an equivalent upstream PR after maintainer-oriented review.                  |
| `dart_company_lints`                                       | Deprecated legacy controlled package for existing consumers.                   | Make a separate end-of-life decision: keep listed as deprecated, unlist, or formally discontinue with migration guidance. |
| `ai_gen`, `base_server`, `dart_helpers`, `flutter_helpers` | Internal packages; not controlled publications.                                | Productize only after concrete external demand and a product-specific candidate decision.                                 |
| `flutter_grpc_demo`                                        | Non-published full-stack demo.                                                 | Optionally use as an integration showcase after its ownership and verification expectations are explicitly accepted.      |
| `dart_flutter_fresher`                                     | Fleet maintenance infrastructure.                                              | None; it is internal infrastructure by design.                                                                            |

## Evidence snapshot

### `tiled_dart`

- Upstream: `flame-engine/tiled.dart`, `main` at `d40b1fb` (`ci: Disallow AI attribution in commits and PR descriptions (#102)`).
- Local branch: `parse_multilinetext_fix`, 15 commits ahead and 19 commits behind upstream `main` on 2026-12-18.
- The original multiline-text fix is already represented upstream (`7878381 fix: Fixed parsing of multiline text from Obje...`).
- Current upstream includes substantial parser work after the local fork point, including external tileset/template resolution and JSON parsing fixes.
- The local fork still carries fleet modernization and parsing-contract test evidence, but applying the old patch directly to current upstream does not apply cleanly and may no longer be the correct semantic contribution.

Residual action: before any upstream contribution, port the behavioral expectations in `packages/tiled/test/format_contract_regression_test.dart` into a current-upstream test harness and identify which expectations still fail. Do not spend controlled-product effort here unless a real upstream defect remains; controlled Tiled parser investment belongs in `dart_tiledmap`.

### `stacked_card_carousel`

- Upstream: `grihlo/stacked_card_carousel`, `master` at `603307b` (`doc: update changelog`).
- Upstream publication remains old relative to current Dart/Flutter SDKs.
- Upstream PR #5 (`Inverted direction, Upgraded SDK & dependencies`) is open since 2024-02-13. Its head is `syrokomskyi:inverted_direction` at `d807253`, not the current local `master`.
- The local fork is strictly 16 commits ahead of upstream master. Later local work includes PageController lifecycle management, real widget smoke tests, dependency modernization, and a web example scaffold.

Residual action: choose one of two explicit paths:

1. upstream-first renewal — rebase or cherry-pick the lifecycle/test/example fixes onto the `inverted_direction` PR branch and update PR #5; or
2. owned hard fork — choose a new package identity, migration story, maintenance policy, and publication version before publishing anything.

Neither path was executed in this round because both create externally visible package or pull-request state.

### `publish_tools`

- Upstream: `faithoflifedev/publish_tools`, `main` at `5cf8a0f` (`feat: rename skill to publish-tools-commit-message`).
- Local fork: 11 commits ahead and 17 commits behind upstream `main` on 2026-12-18.
- The fork mixes fleet-specific modernization with narrow behavioral fixes. Wholesale upstreaming is not appropriate.

Prepared extraction artifact:

- `docs/portfolio/publish_tools-homebrew-delete-failure.patch`
- Upstream base used for preparation: `5cf8a0f28b8e2666798445db752ea6ccb0d7114f`
- Behavioral scope: when GitHub Homebrew repository deletion returns `false`, throw a `GrinderException` instead of constructing it without throwing; add regression tests for false and true deletion outcomes.
- Local verification during preparation: the patch passed `git apply --check` against a pristine clone of upstream `5cf8a0f`; after applying it there, `dart pub get` succeeded and `dart test` passed both regression tests.

Residual action: review the patch as an upstream maintainer would, then open an upstream pull request or issue with the patch. No external PR was opened in this round.

### `dart_company_lints`

- Current state: controlled published package, legacy lifecycle, fork ownership, Fresher maintenance.
- The README already deprecates the package and tells new projects to copy rules or use maintained lint packages directly.
- No new feature investment is justified.

Residual action: make a separate end-of-life decision. Options are to keep the package listed as deprecated, unlist it while keeping versions available, or formally discontinue it with a migration endpoint. This decision affects existing consumers and pub.dev presentation, so it was not folded into the local implementation round.

### Internal and demo products

- `ai_gen`: internal experimental package; real AI backends remain extension points. Productization requires implemented backends, demand evidence, and a controlled-publication review.
- `base_server`: internal experimental server building blocks. Productization requires a stable service contract and consumer evidence.
- `dart_helpers` / `flutter_helpers`: internal helper umbrellas. Productization requires decomposition or narrowing; publishing the current umbrellas is not a professional controlled-product boundary.
- `flutter_grpc_demo`: non-published demo. It can become the integration showcase for suite composition, but only after a deliberate demo ownership and verification decision.
- `dart_flutter_fresher`: infrastructure. It is not a publication candidate.

Residual action: none required for publication hygiene. Reclassify a product to `candidate` only through a future product-specific decision.

## Hosted CI boundary

No GitHub Actions jobs were added to internal, demo, or fork products in this round. That is intentional under the fleet's local-first verification direction. If a product is later promoted to controlled publication or hard-fork ownership, its verification surface must be decided as part of that promotion rather than inherited silently from this portfolio cleanup.
