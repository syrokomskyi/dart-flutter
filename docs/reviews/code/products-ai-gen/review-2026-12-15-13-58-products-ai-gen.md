---
reviewId: REVIEW-CODE-2026-12-15-32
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
  severity: warning
  status: resolved
  location:
    path: products/ai_gen/lib/src/gens/name_and_id_place.dart
    line: 10
  claim: 'The concrete generators are non-functional by default: `fake` defaults to false in `AiGen`,
    while the installed `NameAndIdPlaceRealProvider` and `ImagePlaceRealProvider` only throw `UnimplementedError`.
    A consumer using the shortest constructor form receives a runtime throw instead of the generator output
    promised by the package description.'
  fix: 'Make the implemented fake generation path the explicit default for the built-in concrete generators,
    or otherwise prevent accidental selection of the unimplemented real backend. Document the explicit
    `fake: false` backend status and add executable evidence that the default concrete generator returns
    data.'
  resolution: 'Исправлено в `1e2c2b2 fix: make ai gen defaults and usage honest`: `NameAndIdPlaceAiGen`
    и `ImagePlaceAiGen` now default `fake` to true. Explicit real mode still throws, but with explanatory
    messages. Regression test initially reproduced `UnimplementedError` for default construction and now
    confirms non-null generated data.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: warning
  status: resolved
  location:
    path: products/ai_gen/README.md
    line: 12
  claim: The documented usage is still `TODO`, and `example/main.dart` is an empty `main` with the package
    import commented out. The package therefore has no working consumer-facing example despite the project
    documentation standard and the README claim that the library is easy to use.
  fix: Replace the README placeholder with a minimal working fake-generator example, implement `example/main.dart`
    with the same supported API, and verify it with `dart example/main.dart` from the package root.
  resolution: 'Исправлено в `1e2c2b2`: README contains a working fake-generator example, documents the
    unimplemented real-backend status, and `example/main.dart` prints a generated place. `dart example/main.dart`
    completed successfully with generated output.'
diffRange: products/ai_gen:4c52fa61efc54fc6128304293b6dedc265afdc01...HEAD
candidateSha: 1e2c2b2e36535f1826d341c11f5c8a7f17ede798
filesReviewed:
- products/ai_gen/lib/src/gens/name_and_id_place.dart
- products/ai_gen/README.md
contractSemantics: reviewed
contractImpactSurfaces:
- products/ai_gen/lib/src/gens/name_and_id_place.dart
- products/ai_gen/README.md
---

# Corrected Verification Review: products/ai_gen

This is a create-only schema correction for `review-2026-12-14-22-12-products-ai-gen-fix-verification.md` (`REVIEW-CODE-2026-12-14-21`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `1e2c2b2`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-22-07-products-ai-gen.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-22-07-products-ai-gen.md` (`REVIEW-CODE-2026-12-14-20`)
- Legacy verification: `review-2026-12-14-22-12-products-ai-gen-fix-verification.md` (`REVIEW-CODE-2026-12-14-21`)
- Corrected review: `REVIEW-CODE-2026-12-15-32`
- Candidate SHA: `1e2c2b2e36535f1826d341c11f5c8a7f17ede798`
