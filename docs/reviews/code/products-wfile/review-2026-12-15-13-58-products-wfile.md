---
reviewId: REVIEW-CODE-2026-12-15-31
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
    path: products/wfile/lib/src/mixins/can_work_with_file.dart
    line: 171
  claim: '`writeAsXml(xml, pathToFile, pretty)` ignores `pathToFile`: it delegates to `writeAsText(xml.toXmlString(...))`
    without forwarding the destination. The documented write API therefore writes to the root path instead
    of the requested file, and for the common rooted-directory usage it fails with a directory-write filesystem
    error.'
  fix: Forward `pathToFile` to `writeAsText` and add regression evidence that writing XML below a root
    creates the requested file with the expected XML content.
  resolution: 'Исправлено в `3be90de fix: restore wfile path and write contracts`: destination forwarded
    to `writeAsText`. Regression test initially failed with `PathAccessException` on the root directory
    and now verifies the nested output file and XML content.'
- id: OBS-A-2
  kind: finding
  axis: A
  severity: critical
  status: resolved
  location:
    path: products/wfile/lib/src/mixins/can_work_with_file.dart
    line: 28
  claim: Root-led paths are corrupted during construction. `_sanitizePath` splits the normalized string
    with `pathToList` and rebuilds it through `joinAll`; the leading empty segment of `/tmp/data` is dropped,
    so `WFile('/tmp/data').npath` observably becomes `tmp/data`. This violates the package's platform-independent
    path-handling contract and makes absolute POSIX/root-relative paths target a relative location.
  fix: Preserve rooted/absolute paths while still normalizing mixed separators. Add regression evidence
    for a root-led path and keep existing Windows/relative/list constructor behavior green.
  resolution: 'Исправлено в `3be90de`: constructor input is sanitized directly and string paths use `ph.normalize`
    without splitting away the leading root. Regression test initially saw `tmp/wfile-root` instead of
    `/tmp/wfile-root` and now passes.'
- id: OBS-A-3
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/wfile/lib/src/brokers/filesystem/xml.dart
    line: 9
  claim: '`XmlFilesystemBroker.newLine` defaults to the literal string `''/r/n''` rather than CRLF `''\r\n''`.
    Pretty XML output therefore embeds slash characters instead of the intended newline sequence.'
  fix: Correct the default newline constant and add regression evidence that pretty broker output uses
    real newline characters rather than the literal `/r/n` text.
  resolution: 'Исправлено в `3be90de`: default changed to `''\r\n''`. Regression test initially observed
    `<root>/r/n  <child/>/r/n</root>` and now verifies real CRLF output.'
- id: OBS-A-4
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/wfile/lib/src/mixins/can_work_with_file.dart
    line: 187
  claim: '`copy` unconditionally calls `delete()` on the destination before copying. If the destination
    path is an existing directory, `delete()` removes that directory recursively, including unrelated
    content, before `File.copySync` can fail. Copying a file must not destroy a directory tree merely
    because the destination argument was wrong.'
  fix: 'Make destination handling non-destructive for directories: reject an existing directory destination
    and preserve its contents; keep overwrite behavior for an existing destination file. Add regression
    evidence with a sentinel file inside the destination directory.'
  resolution: 'Исправлено в `3be90de`: existing directory destinations throw `FileSystemException` before
    deletion; existing destination files are still overwritten. Regression test confirms that a sentinel
    file inside the directory survives.'
- id: OBS-A-5
  kind: finding
  axis: A
  severity: warning
  status: resolved
  location:
    path: products/wfile/lib/src/mixins/type_file_resolver.dart
    line: 33
  claim: 'The fallback MIME heuristic contradicts its printable-character contract: tab characters and
    valid non-ASCII UTF-8 text are classified as binary because only LF/CR are allowed and every byte
    above `0x7f` is rejected. In addition, a missing file reaches `readAsBytes(...)!` and throws a null-check
    error even when `exceptionWhenFileNotExists` is false.'
  fix: Make fallback detection validate/decode UTF-8 text, allow ordinary whitespace such as tab while
    rejecting control bytes, and define missing-file behavior consistently with the non-throwing read
    accessors (empty/undetermined MIME rather than a null-check crash). Add regression evidence for tabbed
    text, non-ASCII UTF-8, binary bytes, and missing files.
  resolution: 'Исправлено в `3be90de`: fallback validates UTF-8, allows ordinary tab/LF/CR whitespace,
    rejects control runes, and returns empty undetermined MIME for missing files. Regression tests cover
    tabbed text, non-ASCII UTF-8, binary bytes, and missing files.'
- id: OBS-E-1
  kind: finding
  axis: E
  severity: observation
  status: resolved
  location:
    path: products/wfile/lib/src/mixins/can_work_with_file.dart
    line: 21
  claim: 'The `exceptionWhenFileNotExists` documentation is inverted: it says "If `true` returns `null`",
    while the implementation throws when true and returns null/defaults when false.'
  fix: Correct the API documentation without changing behavior.
  resolution: 'Исправлено в `3be90de`: documentation now states that true throws and false returns null/defaults.'
diffRange: products/wfile:3784850a4a4d23f796debd010ab98ac5d18b2b8e...HEAD
candidateSha: 3be90deb7c5936b81daefc84bee1bc1f39acab93
filesReviewed:
- products/wfile/lib/src/mixins/can_work_with_file.dart
- products/wfile/lib/src/brokers/filesystem/xml.dart
- products/wfile/lib/src/mixins/type_file_resolver.dart
contractSemantics: reviewed
contractImpactSurfaces:
- products/wfile/lib/src/mixins/can_work_with_file.dart
- products/wfile/lib/src/brokers/filesystem/xml.dart
- products/wfile/lib/src/mixins/type_file_resolver.dart
---

# Corrected Verification Review: products/wfile

This is a create-only schema correction for `review-2026-12-14-22-01-products-wfile-fix-verification.md` (`REVIEW-CODE-2026-12-14-19`). The immutable original report is preserved unchanged. The substantive verification result is also preserved: every recorded finding is closed at verification-time product HEAD `3be90de`.

The correction performs only machine-vocabulary and structure normalization:

- legacy `blockLevel: observation` is represented as canonical `blockLevel: pass` because the verification has zero open observations;
- legacy observation `status: fixed` is represented as canonical `status: resolved`;
- original imperative corrective instructions are restored from `review-2026-12-14-21-49-products-wfile.md` where the legacy verification had reused `fix` as resolution prose;
- verification prose is preserved in the canonical `resolution` field.

## Evidence lineage

- Original audit: `review-2026-12-14-21-49-products-wfile.md` (`REVIEW-CODE-2026-12-14-18`)
- Legacy verification: `review-2026-12-14-22-01-products-wfile-fix-verification.md` (`REVIEW-CODE-2026-12-14-19`)
- Corrected review: `REVIEW-CODE-2026-12-15-31`
- Candidate SHA: `3be90deb7c5936b81daefc84bee1bc1f39acab93`
