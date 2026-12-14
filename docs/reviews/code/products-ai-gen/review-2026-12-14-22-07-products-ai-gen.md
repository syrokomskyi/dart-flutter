---
reviewId: REVIEW-CODE-2026-12-14-20
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: soft-block
verdict: needs-revision
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/ai_gen/lib/src/gens/name_and_id_place.dart
      line: 10
    claim: >-
      The concrete generators are non-functional by default: `fake` defaults to false in `AiGen`, while the installed `NameAndIdPlaceRealProvider` and `ImagePlaceRealProvider` only throw `UnimplementedError`. A consumer using the shortest constructor form receives a runtime throw instead of the generator output promised by the package description.
    fix: >-
      Make the implemented fake generation path the explicit default for the built-in concrete generators, or otherwise prevent accidental selection of the unimplemented real backend. Document the explicit `fake: false` backend status and add executable evidence that the default concrete generator returns data.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: warning
    status: open
    location:
      path: products/ai_gen/README.md
      line: 12
    claim: >-
      The documented usage is still `TODO`, and `example/main.dart` is an empty `main` with the package import commented out. The package therefore has no working consumer-facing example despite the project documentation standard and the README claim that the library is easy to use.
    fix: >-
      Replace the README placeholder with a minimal working fake-generator example, implement `example/main.dart` with the same supported API, and verify it with `dart example/main.dart` from the package root.
diffRange: products/ai_gen:4c52fa61efc54fc6128304293b6dedc265afdc01...HEAD
candidateSha: df3c77c56ddca0c5d5f5e7b4b698b05c2f1683eb
filesReviewed:
  - products/ai_gen/pubspec.yaml
  - products/ai_gen/README.md
  - products/ai_gen/CHANGELOG.md
  - products/ai_gen/lib/ai_gen.dart
  - products/ai_gen/lib/src/ai_gen.dart
  - products/ai_gen/lib/src/provider.dart
  - products/ai_gen/lib/src/gens/image_place.dart
  - products/ai_gen/lib/src/gens/name_and_id_place.dart
  - products/ai_gen/lib/src/helpers/gen_hid.dart
  - products/ai_gen/lib/src/helpers/random.dart
  - products/ai_gen/test/name_and_id_place_test.dart
  - products/ai_gen/example/main.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/ai_gen/pubspec.yaml
  - products/ai_gen/README.md
  - products/ai_gen/lib/src/gens/image_place.dart
  - products/ai_gen/lib/src/gens/name_and_id_place.dart
  - products/ai_gen/example/main.dart
---

# Code review: products/ai_gen full-tree pass

## Вердикт: Needs revision (blockLevel: soft-block)

Mechanical gates зелёные, но built-in generator constructors выбирают unimplemented real backend по умолчанию, а consumer-facing usage documentation остаётся placeholder.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 9 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+1: All tests passed!`, exit 0.
- Publish dry-run неприменим: `publish_to: none`.
- `git status --short` перед review — пусто.

## Ось A — структурная корректность

OBS-A-1. `NothingProvider` fallback не используется для concrete generators, потому что constructors всегда устанавливают realProvider; результат default construction — `UnimplementedError`.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Path dependencies на sibling products допустимы здесь, потому что package internal (`publish_to: none`). Они не являются publish defect в этой конфигурации.

## Ось D — forward-only compliance

Не найдено compatibility layers. Исправление должно сделать implemented path canonical, а не маскировать unimplemented backend silent nulls.

## Ось E — ясность для агентов

OBS-E-1. Commented-out assertions в base constructor являются noise, но не записаны отдельным finding: active fallback semantics допускает custom providers, и concrete defect уже покрыт OBS-A-1.

## Ось F — прагматизм

Minimal correct fix — default to existing fake backend и честно документировать real backend as unimplemented extension point. Реализация настоящего AI backend выходит за пределы hygiene pass и не должна быть подделана.

## Ось G — слепые зоны

Нет executable coverage default constructor behavior или example. Image generation вообще не покрыта тестами, но конкретный incorrect output не подтверждён.

## Ось H — вывод о переломе

Hard fracture не доказан: package internal, а fake mode работает. Тем не менее default behavior и documentation требуют исправления перед acceptance.

## Соответствие спецификации

README не выполняет documentation standard: usage/output sections placeholders. Package description implies generation, но default concrete constructors его не дают.

## Вопросы автору

Нет блокирующих вопросов. Real AI integration не будет подделываться; fix ограничивается honest defaulting и documentation.
