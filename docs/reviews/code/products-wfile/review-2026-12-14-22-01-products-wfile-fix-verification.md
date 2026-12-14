---
reviewId: REVIEW-CODE-2026-12-14-19
date: 2026-12-14
reviewer:
  skill: fo-review
  isolation: inline
  model: SWE-2.1 Max
blockLevel: observation
verdict: approved
escalation: none
findingsSchema: forge/review-findings@1
observations:
  - id: OBS-A-1
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 171
    claim: >-
      `writeAsXml` ignored `pathToFile` and therefore could not write the documented destination file below a root.
    fix: >-
      Исправлено в `3be90de fix: restore wfile path and write contracts`: destination forwarded to `writeAsText`. Regression test initially failed with `PathAccessException` on the root directory and now verifies the nested output file and XML content.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: fixed
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 28
    claim: >-
      Root-led paths lost their leading separator: `WFile('/tmp/data').npath` became `tmp/data`.
    fix: >-
      Исправлено в `3be90de`: constructor input is sanitized directly and string paths use `ph.normalize` without splitting away the leading root. Regression test initially saw `tmp/wfile-root` instead of `/tmp/wfile-root` and now passes.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/wfile/lib/src/brokers/filesystem/xml.dart
      line: 9
    claim: >-
      `XmlFilesystemBroker.newLine` used the literal `'/r/n'` instead of CRLF.
    fix: >-
      Исправлено в `3be90de`: default changed to `'\r\n'`. Regression test initially observed `<root>/r/n  <child/>/r/n</root>` and now verifies real CRLF output.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 187
    claim: >-
      `copy` recursively deleted an existing destination directory before attempting the file copy.
    fix: >-
      Исправлено в `3be90de`: existing directory destinations throw `FileSystemException` before deletion; existing destination files are still overwritten. Regression test confirms that a sentinel file inside the directory survives.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: fixed
    location:
      path: products/wfile/lib/src/mixins/type_file_resolver.dart
      line: 33
    claim: >-
      MIME fallback misclassified tabbed/non-ASCII UTF-8 text as binary and threw a null-check error for missing files.
    fix: >-
      Исправлено в `3be90de`: fallback validates UTF-8, allows ordinary tab/LF/CR whitespace, rejects control runes, and returns empty undetermined MIME for missing files. Regression tests cover tabbed text, non-ASCII UTF-8, binary bytes, and missing files.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: fixed
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 21
    claim: >-
      `exceptionWhenFileNotExists` documentation inverted the actual behavior.
    fix: >-
      Исправлено в `3be90de`: documentation now states that true throws and false returns null/defaults.
diffRange: products/wfile:119a497813677728e6fe861ca7d3851f391bd30b...3be90deb7c5936b81daefc84bee1bc1f39acab93
candidateSha: 3be90deb7c5936b81daefc84bee1bc1f39acab93
filesReviewed:
  - products/wfile/CHANGELOG.md
  - products/wfile/lib/src/wfile.dart
  - products/wfile/lib/src/mixins/can_work_with_file.dart
  - products/wfile/lib/src/mixins/type_file_resolver.dart
  - products/wfile/lib/src/brokers/filesystem/xml.dart
  - products/wfile/test/wfile_test.dart
  - products/wfile/test/filesystem_broker_test.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/wfile/lib/src/wfile.dart
  - products/wfile/lib/src/mixins/can_work_with_file.dart
  - products/wfile/lib/src/mixins/type_file_resolver.dart
  - products/wfile/lib/src/brokers/filesystem/xml.dart
---

# Code review: products/wfile fix verification

## Вердикт: Approved (blockLevel: observation)

Все open findings из `REVIEW-CODE-2026-12-14-18` исправлены в product commit `3be90de`. На candidate SHA `3be90deb7c5936b81daefc84bee1bc1f39acab93` открытых findings не осталось.

## Механический уровень

Чистый post-fix результат:

- `dart format --output=none --set-exit-if-changed .` — `Formatted 21 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+66: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- `git diff --check` перед commit — exit 0.
- `git status --short` в `products/wfile` после commit — пусто.

Regression evidence была сначала красной по шести новым cases: root-led path stripping, ignored XML destination, recursive destination-directory deletion, tabbed/Unicode MIME misclassification, missing-file null crash и literal `/r/n` XML newline.

## Ось A — структурная корректность

Root construction now preserves rooted paths while retaining normalized mixed-separator behavior. XML writes use the requested path, copy no longer destroys destination directories, and MIME fallback follows the documented printable-text heuristic more honestly.

## Ось B — соответствие DNA

Файл invariants отсутствует — проверка пропущена по правилу рубрики.

## Ось C — соответствие экосистеме

Dependency surface не менялся; publish validation остаётся clean. `utf8` уже был частью library import surface, новых dependencies нет.

## Ось D — forward-only compliance

Исправлены canonical implementations без parallel APIs или compatibility shims. Existing relative/Windows/list constructor tests остаются зелёными.

## Ось E — ясность для агентов

Inverted API documentation исправлена. Regression tests теперь явно показывают intended path/write/copy/MIME contracts.

## Ось F — прагматизм

Diff минимален: seven files, mostly regression coverage; no dependency or architecture expansion.

## Ось G — слепые зоны

Previously blind write/path/copy/MIME behaviors теперь executable-covered. Folder copying remains explicitly unsupported and outside the documented capability map; it is not an open finding.

## Ось H — вывод о переломе

Оба hard-blocking central contract defects устранены. На candidate SHA все доступные gates зелёные.

## Соответствие спецификации

README-documented platform-independent paths and root-relative write methods now match implementation in the tested cases. User-visible fixes записаны в `CHANGELOG.md` под `Unreleased`.

## Documentation impact

| Surface | Needs update? | Reason |
| --- | --- | --- |
| AGENTS.md | No | Operating model и commands не изменились |
| README | No | Documented contracts сохранены; implementation теперь соответствует им |
| CHANGELOG | Yes — updated | User-visible defect fixes записаны под `Unreleased` |
| Compass XML | No | Dart source в текущем продукте не использует Compass headers |
| architecture-dna.md | No | Новый cross-product invariant не введён |
| Templates | No | Изменения локальны для `products/wfile` |
| Generated artifacts | No | Lockfile и dependency resolution не изменились |

## Вопросы автору

Нет блокирующих вопросов.
