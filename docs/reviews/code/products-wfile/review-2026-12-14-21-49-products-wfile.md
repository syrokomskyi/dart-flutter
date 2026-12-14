---
reviewId: REVIEW-CODE-2026-12-14-18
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
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 171
    claim: >-
      `writeAsXml(xml, pathToFile, pretty)` ignores `pathToFile`: it delegates to `writeAsText(xml.toXmlString(...))` without forwarding the destination. The documented write API therefore writes to the root path instead of the requested file, and for the common rooted-directory usage it fails with a directory-write filesystem error.
    fix: >-
      Forward `pathToFile` to `writeAsText` and add regression evidence that writing XML below a root creates the requested file with the expected XML content.
  - id: OBS-A-2
    kind: finding
    axis: A
    severity: critical
    status: open
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 28
    claim: >-
      Root-led paths are corrupted during construction. `_sanitizePath` splits the normalized string with `pathToList` and rebuilds it through `joinAll`; the leading empty segment of `/tmp/data` is dropped, so `WFile('/tmp/data').npath` observably becomes `tmp/data`. This violates the package's platform-independent path-handling contract and makes absolute POSIX/root-relative paths target a relative location.
    fix: >-
      Preserve rooted/absolute paths while still normalizing mixed separators. Add regression evidence for a root-led path and keep existing Windows/relative/list constructor behavior green.
  - id: OBS-A-3
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/wfile/lib/src/brokers/filesystem/xml.dart
      line: 9
    claim: >-
      `XmlFilesystemBroker.newLine` defaults to the literal string `'/r/n'` rather than CRLF `'\r\n'`. Pretty XML output therefore embeds slash characters instead of the intended newline sequence.
    fix: >-
      Correct the default newline constant and add regression evidence that pretty broker output uses real newline characters rather than the literal `/r/n` text.
  - id: OBS-A-4
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 187
    claim: >-
      `copy` unconditionally calls `delete()` on the destination before copying. If the destination path is an existing directory, `delete()` removes that directory recursively, including unrelated content, before `File.copySync` can fail. Copying a file must not destroy a directory tree merely because the destination argument was wrong.
    fix: >-
      Make destination handling non-destructive for directories: reject an existing directory destination and preserve its contents; keep overwrite behavior for an existing destination file. Add regression evidence with a sentinel file inside the destination directory.
  - id: OBS-A-5
    kind: finding
    axis: A
    severity: warning
    status: open
    location:
      path: products/wfile/lib/src/mixins/type_file_resolver.dart
      line: 33
    claim: >-
      The fallback MIME heuristic contradicts its printable-character contract: tab characters and valid non-ASCII UTF-8 text are classified as binary because only LF/CR are allowed and every byte above `0x7f` is rejected. In addition, a missing file reaches `readAsBytes(...)!` and throws a null-check error even when `exceptionWhenFileNotExists` is false.
    fix: >-
      Make fallback detection validate/decode UTF-8 text, allow ordinary whitespace such as tab while rejecting control bytes, and define missing-file behavior consistently with the non-throwing read accessors (empty/undetermined MIME rather than a null-check crash). Add regression evidence for tabbed text, non-ASCII UTF-8, binary bytes, and missing files.
  - id: OBS-E-1
    kind: finding
    axis: E
    severity: observation
    status: open
    location:
      path: products/wfile/lib/src/mixins/can_work_with_file.dart
      line: 21
    claim: >-
      The `exceptionWhenFileNotExists` documentation is inverted: it says "If `true` returns `null`", while the implementation throws when true and returns null/defaults when false.
    fix: >-
      Correct the API documentation without changing behavior.
diffRange: products/wfile:3784850a4a4d23f796debd010ab98ac5d18b2b8e...HEAD
candidateSha: 119a497813677728e6fe861ca7d3851f391bd30b
filesReviewed:
  - products/wfile/pubspec.yaml
  - products/wfile/README.md
  - products/wfile/CHANGELOG.md
  - products/wfile/lib/wfile.dart
  - products/wfile/lib/src/wfile.dart
  - products/wfile/lib/src/mixins/can_work_with_file.dart
  - products/wfile/lib/src/mixins/type_file_resolver.dart
  - products/wfile/lib/src/mixins/read_file_as_bytes.dart
  - products/wfile/lib/src/mixins/read_file_as_image.dart
  - products/wfile/lib/src/mixins/read_file_as_json_list.dart
  - products/wfile/lib/src/mixins/read_file_as_json_map.dart
  - products/wfile/lib/src/mixins/read_file_as_text.dart
  - products/wfile/lib/src/mixins/read_file_as_xml.dart
  - products/wfile/lib/src/extensions/path.dart
  - products/wfile/lib/src/brokers/broker.dart
  - products/wfile/lib/src/brokers/filesystem/filesystem.dart
  - products/wfile/lib/src/brokers/filesystem/image.dart
  - products/wfile/lib/src/brokers/filesystem/text.dart
  - products/wfile/lib/src/brokers/filesystem/xml.dart
  - products/wfile/test/wfile_test.dart
  - products/wfile/test/filesystem_broker_test.dart
  - products/wfile/test/path_string_ext_test.dart
  - products/wfile/test/path_list_ext_test.dart
  - products/wfile/example/main.dart
contractSemantics: reviewed
contractImpactSurfaces:
  - products/wfile/pubspec.yaml
  - products/wfile/README.md
  - products/wfile/lib/src/mixins/can_work_with_file.dart
  - products/wfile/lib/src/mixins/type_file_resolver.dart
  - products/wfile/lib/src/brokers/filesystem/xml.dart
---

# Code review: products/wfile full-tree pass

## Вердикт: Rejected (blockLevel: hard-block)

Mechanical gates полностью зелёные, включая publish dry-run с 0 warnings, но semantic pass нашёл несколько contract-breaking defects в central file/path API. Самые серьёзные: `writeAsXml` не использует destination path, а rooted paths теряют leading root.

## Механический уровень

- `dart pub get` — success.
- `dart format --output=none --set-exit-if-changed .` — `Formatted 21 files (0 changed)`, exit 0.
- `dart analyze --fatal-infos --fatal-warnings` — `No issues found!`, exit 0.
- `dart test --concurrency=1` — `+60: All tests passed!`, exit 0.
- `dart pub publish --dry-run` — `Package has 0 warnings.`, exit 0.
- `git status --short` перед review — пусто.

## Ось A — структурная корректность

OBS-A-1..OBS-A-5. Path handling является central contract package; две path/write defects способны записывать не туда или молча смотреть не туда. Copy destination behavior дополнительно создаёт data-loss path на ошибочном аргументе.

## Ось B — соответствие DNA

Файл invariants отсутствует — invariant alignment skipped.

## Ось C — соответствие экосистеме

Dependencies актуальны (`image` 4.x, `xml` 7.x, `mime` 2.x); publish validation чист. Проблемы не в dependency fit, а в локальных contracts.

## Ось D — forward-only compliance

Не обнаружено backward-compatibility layers. Исправления должны сохранять existing supported relative/Windows path behavior, а не добавлять parallel APIs.

## Ось E — ясность для агентов

OBS-E-1. Публичный typo `counstructPath` заметен, но переименование/alias является API evolution и не записан как finding, потому что конкретный broken supported case отсутствует.

## Ось F — прагматизм

Package scope intentionally synchronous and small; this is documented and consistent. Найденные defects исправимы локально без новых dependencies.

## Ось G — слепые зоны

Write XML, rooted path normalization, XML broker pretty output, destination-directory copy behavior и MIME fallback не покрыты executable tests. Existing suite большая по count, но концентрирована на path exists/copy happy paths и image/type probes.

## Ось H — вывод о переломе

OBS-A-1 и OBS-A-2 являются hard blockers: central documented write/path behavior incorrect even though all mechanical gates зелёные.

## Соответствие спецификации

README explicitly promises platform-independent path handling and write methods that accept relative paths below a root. Current implementation violates both promises in the recorded cases.

## Вопросы автору

Нет блокирующих вопросов. Missing-file MIME behavior будет приведён к существующей non-throwing модели read accessors: undetermined empty MIME, если file absent и `exceptionWhenFileNotExists` false.
