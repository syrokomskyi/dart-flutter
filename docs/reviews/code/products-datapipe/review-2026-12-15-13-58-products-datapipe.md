---
reviewId: REVIEW-CODE-2026-12-15-39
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
    path: products/datapipe/lib/src/pumps/list_int_to_file.dart
    line: 14
  claim: '`ListIntToFilePump` writes `writeAsString(''$a'')`, то есть строковое представление исходного
    `Pipe`/List, а не сами байты. Это прямо противоречит README capability contract `List<int> -> File`:
    “Writes bytes to the target file”, и делает binary round-trip `File -> List<int> -> File` повреждающим.
    Реализация идёт неизменной от первоначального коммита `89627930`; существующие tests покрывают `File
    -> List<int>` и Base64, но не проверяют byte-for-byte round-trip.'
  fix: Сначала добавить failing round-trip test, который сравнивает bytes входного файла и выходного файла;
    затем заменить запись на binary-safe `writeAsBytesSync(a.data)` без изменения public API.
  resolution: 'Исправлено в `34ca4d7 fix: write byte lists as binary files`: pump теперь использует `writeAsBytesSync(a.data)`,
    а regression test сравнивает bytes входного и выходного файла.'
- id: OBS-G-1
  kind: finding
  axis: G
  severity: warning
  status: resolved
  location:
    path: products/datapipe/test/helpers/utils.dart
    line: 6
  claim: Tests пишут generated output в repository-local `./_output`; при этом первая строка файла сохраняет
    закомментированный temp-dir вариант. `_output` игнорируется git, но `dart format --output=none --set-exit-if-changed
    .` всё равно сканирует эти generated Dart files, поэтому локальный strict format gate после тестов
    падает на untracked generated artifacts, которых нет в clean CI checkout. Это verification blind spot
    и загрязнение рабочего дерева.
  fix: Перевести test output на per-suite temporary directory через `Directory.systemTemp.createTempSync()`
    в test helper; не удалять существующие untracked artifacts без необходимости, а clean-gate evidence
    снимать на checkout без `_output`.
  resolution: 'Исправлено в `34ca4d7 fix: write byte lists as binary files`: `createTestOutputPath()`
    создаёт per-suite system-temp directory и регистрирует `tearDownAll` cleanup с bounded retry для transient
    Windows file locks.'
- id: OBS-C-1
  kind: finding
  axis: C
  severity: warning
  status: resolved
  location:
    path: products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
    line: 4
  claim: 'Strict formatter gate на tracked source файлах не проходит: `dart format --output=show` отличается
    для `lib/src/pumps/list_int_to_base64_string.dart` и `lib/src/pumps/directory_to_dart_const_tags_bytes.dart`
    (line wrapping class declarations). Это не analyzer error, но это прямое нарушение собственного CI
    gate `dart format --output=none --set-exit-if-changed .`.'
  fix: Применить `dart format` к двум tracked source files и зафиксировать только эти formatting changes;
    generated `_output` не считать product source и не включать в commit.
  resolution: 'Исправлено в `5c864de style: format datapipe pump sources`; formatting-only diff ограничен
    `directory_to_dart_const_tags_bytes.dart` и `list_int_to_base64_string.dart`.'
diffRange: products/datapipe:a38067bbe039486b8c23dc9b50f57c8c911a2e92...HEAD
candidateSha: 5c864de419a1b82bcd7e61f3c7966a56a93f7ef7
filesReviewed:
- products/datapipe/lib/src/pumps/list_int_to_file.dart
- products/datapipe/test/helpers/utils.dart
- products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/datapipe/lib/src/pumps/list_int_to_file.dart
- products/datapipe/test/helpers/utils.dart
- products/datapipe/lib/src/pumps/list_int_to_base64_string.dart
---

# Corrected Verification Review: products/datapipe

This is a create-only schema correction for `review-2026-12-14-19-46-products-datapipe-fix-verification.md` (`REVIEW-CODE-2026-12-14-07`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `5c864de`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-19-28-products-datapipe.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-19-28-products-datapipe.md` (`REVIEW-CODE-2026-12-14-06`)
- Legacy verification: `review-2026-12-14-19-46-products-datapipe-fix-verification.md` (`REVIEW-CODE-2026-12-14-07`)
- Corrected review: `REVIEW-CODE-2026-12-15-39`
- Candidate SHA: `5c864de419a1b82bcd7e61f3c7966a56a93f7ef7`
