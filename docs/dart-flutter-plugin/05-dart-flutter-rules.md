# 05 — Dart/Flutter Engineering Rules Corpus

The knowledge corpus to embed into the plugins' skills (02 §4, 03 §4).
Written for **agents** as much as for humans: each rule is stated as a
verifiable imperative, with the reason, because agents apply rules better
when the failure mode is named. Distilled from Effective Dart, pub.dev
requirements, the Flutter style guide, and the fleet findings in 04.

---

## Part A — Dart core rules (skill `dart-rules`)

### A1. Formatting — the formatter is the single source of truth

- `dart format` decides everything; never hand-format, never argue style.
  Line length is the formatter's business (80 columns default).
- CI runs `dart format --set-exit-if-changed .` — unformatted code fails CI.
- Agents: after editing any `.dart` file, run the formatter on it. No
  exceptions — "I'll match the surrounding style by hand" always drifts.

### A2. Naming (enforced by lints, restated because fleets break silently)

- Packages, directories, files, import prefixes: `snake_case`.
  `import 'package:uni_color_model/uni_color_model.dart'`.
- Types (classes, enums, mixins, extensions, typedefs): `PascalCase`.
- Members, variables, parameters, constants: `camelCase` — including
  constants (`const maxRetries`, NOT `MAX_RETRIES`).
- Abbreviations longer than two letters capitalize like words: `Http` not
  `HTTP` (`HttpRequest`, `xmlHttpRequest` is the legacy exception class —
  do not imitate it).
- Leading underscore = library-private. In a path-dep fleet, private means
  "free to change"; public means "you may break sibling products".

### A3. Types and null safety

- Never use `dynamic` where a real type exists; `Object?` for genuinely
  unknown values, then narrow.
- `late` is a debt instrument: acceptable for lifecycle-initialized fields
  (controllers, engine bindings), a smell anywhere else. Prefer
  constructor initialization or lazy getters.
- Avoid `!` (null assertion) in library code — it converts a type error
  into a runtime crash in someone else's product. Use pattern matching,
  `?.`, or explicit checks with meaningful throws.
- `sealed` class hierarchies + exhaustive `switch` are the Dart 3 idiom for
  closed domain types — the analyzer then proves exhaustiveness; use this
  instead of runtime else-throws.
- Records for small multi-value returns (fleet reality: APIs return records
  like `NameR` — `(title: ..., gender: ...)`), named fields over positional
  once there are two or more values.
- Return types: declare them always in public APIs. Inference is for
  locals.

### A4. Immutability and constructors

- `final` by default for fields and locals; mutate deliberately, not
  accidentally.
- `const` constructors wherever all fields are final and initializable —
  in Flutter this is a performance rule, not a style rule.
- Prefer immutable value types with `==`/`hashCode` (or use
  `package:equatable`/`freezed` where the project already does — do not
  introduce new codegen deps casually).
- Collections exposed from a class: return unmodifiable views or copies;
  never hand out your internal mutable list.

### A5. API design (the sibling-fleet discipline)

- Public API = everything not underscore-prefixed in `lib/` (minus `src/`).
  **Convention: `lib/src/` is private even though technically importable** —
  exporting is done deliberately through the library barrel file
  (`lib/<package>.dart`). Never import `package:x/src/...` across packages.
- Semver discipline: breaking a sibling through a path-dep is silent until
  the sibling is next analyzed. Before changing any public signature in a
  library, search the fleet for usages (`grep` across products) — the
  fleet-maintenance skill carries the exact workflow.
- Deprecate before deleting: `@Deprecated('use X')` with a migration note,
  remove in the next major.
- Functions over one-method classes; classes when there is state or a
  contract.
- Boolean parameters are a design smell — prefer enums (`mode: Mode.fast`
  reads; `true` does not).
- Named parameters with `required` over positional beyond two arguments.

### A6. Errors and async

- Throw exceptions for exceptional states; never use exceptions for normal
  control flow. Return `null`/sealed result types for expected absences.
- `async` functions must not throw synchronously — validate inside the
  async body or document clearly.
- Always `await` or explicitly `.ignore()` futures; unawaited futures are
  the classic fire-and-forget bug (`unawaited` from `dart:async` when
  intentional).
- Catch specific types; `catch (e)` at system boundaries only, and log
  there. Never empty-catch.

### A7. Documentation (dartdoc — feeds pub.dev score AND agent context)

- `///` doc on every public API element: first sentence is a
  self-contained summary (it is what IDE hover shows).
- Document the contract, not the implementation: preconditions, throwing
  behavior, nullability semantics, examples for non-obvious usage.
- `[SquareBrackets]` link to other symbols — keeps docs navigable and
  rename-safe.
- `dart doc` warnings are publishability debt; DA-004 surfaces them.

### A8. Dependencies (pub discipline)

- `dart pub add <pkg>` / `dart pub add --dev <pkg>` — never hand-edit
  versions you can add through the tool.
- `path:` deps are for intra-fleet development ONLY — they block pub.dev
  publishing (DA-004). Before publish they are rewritten to hosted
  constraints (fleet uses publish_tools — see 04 §7).
- Constraint style: `^x.y.z` caret for hosted deps you track;
  widen deliberately when a library supports a range (libraries SHOULD
  support ranges — apps pin via lockfile).
- After any pubspec edit: `dart pub get` (`flutter pub get` in flutter
  products), then `dart analyze` — the pair that catches drift immediately.
- `.dart_tool` is a cache. Corruption/version weirdness recovery procedure:
  delete `.dart_tool` + `pubspec.lock` (apps: lock only if solving is
  broken), `pub get` again. Never hand-edit `.dart_tool` contents.
- `dart pub outdated` regularly; upgrade deliberately, analyze after.

### A9. Testing

- `package:test`, files mirror `lib/` structure under `test/`
  (`lib/foo/bar.dart` → `test/foo/bar_test.dart`).
- `group` for the unit under test, `test` names describe behavior:
  `'returns empty when input is blank'` — not `'test1'`.
- One logical assertion cluster per test; setup in `setUp`, not shared
  mutable state across tests.
- Golden-file/expect-extremes: numeric tolerance for doubles, never `==`.
- Run `dart test` before considering any change complete; add a failing
  test first when fixing a bug (the test proves the fix).

---

## Part B — Flutter rules (skill `flutter-rules`)

### B1. Widget discipline

- `const` constructors everywhere possible — a const widget subtree is
  skipped during rebuilds. The linter rules `prefer_const_constructors*`
  exist because this is measurable performance, not taste.
- Widgets are immutable configuration. All state lives in State, in
  inherited/state-management objects, or in controller objects — never in
  the widget itself beyond `final` fields.
- `build()` must be pure-ish: no side effects, no async work kicked off,
  no mutations. Side effects belong in lifecycle methods, callbacks, or
  state management.
- Small composed widgets over deep parameter lists — extract a widget when
  a build method section gains its own meaning.
- Keys: needed exactly when the element tree can't disambiguate same-type
  siblings in a changing list — use them there, not everywhere.

### B2. State management

- Pick ONE per product (riverpod/bloc/provider/in-house) — fragmentation
  within a single product is a defect (FL-004 warns).
- Business logic outside widgets: widgets observe and dispatch; logic lives
  in controllers/blocs/notifiers — testable without the widget tree.
- Never mutate state behind the framework's back: go through the state
  object's notification mechanism.

### B3. Layout and rendering

- Understand the constraint flow: constraints down, sizes up, parent sets
  position. Most layout bugs are constraint misunderstanding, not widget
  bugs.
- `Expanded`/`Flexible` inside flex containers for sizing intent; never
  fixed sizes where the design means "remaining space".
- ListViews for unbounded content; Column-in-scroll for bounded. The
  classic overflow yellow-stripes is a missing constraint, fix the
  constraint — do not wrap everything in random scroll views.

### B4. Assets, platform, toolchain

- Assets declared in pubspec `flutter.assets`; FL-001 verifies the paths
  exist — typos crash at runtime otherwise.
- `flutter pub get` (not `dart pub get`) in anything with `sdk: flutter` —
  it additionally wires flutter tool artifacts.
- Platform folders (`android/ ios/ web/ ...`) are generated scaffolding:
  regenerate with `flutter create .` when they rot; hand-edit only native
  config you truly own (manifests, entitlements).
- `flutter analyze`, not `dart analyze`, for flutter products — framework
  imports resolve differently.
- `.dart_tool` and `build/` are caches — deletable, never committed.

### B5. Testing flutter

- Unit tests for logic (plain `flutter test` files, no widgets needed).
- Widget tests: `testWidgets` + `WidgetTester`; `pump()`/`pumpAndSettle()`
  discipline — pumpAndSettle for animation completion, explicit pumps with
  durations for time-dependent assertions.
- Golden tests for visual regression where the product already uses them;
  don't introduce casually (they need CI goldens discipline).
- `integration_test/` for end-to-end; keep few and valuable — they are the
  slowest tier.

---

## Part C — Fleet-maintenance rules (skill `dart-fleet-maintenance`)

The rules that only exist because products depend on each other through
path deps. These come straight from 04 — encode them verbatim.

1. **A library API change is a fleet-wide event.** Before changing any
   public signature, grep the whole `products/` tree for usages. After the
   change, run analyze in every dependent product — path deps mean no
   version buffer exists.
2. **The analyze gate is the drift firewall.** Silent drift accumulates for
   years otherwise (real evidence: 8–25 errors per server, invisible until
   first analyze). Fix forward; never silence with `// ignore:` without a
   written reason in the commit.
3. **Renaming a package directory is a coordinated transaction:** the
   directory, every `path:` entry pointing at it (in pubspec.yaml AND
   pubspec.lock of every consumer), and — only if the package NAME changes —
   every import. Rewrite all of it in one commit per product, verify with
   `pub get` + analyze. Never half-rename.
4. **Snake is correct.** Directory names, package names, import prefixes
   are snake_case in this ecosystem. Never "normalize" them to kebab — and
   never rewrite contents inside `.dart_tool` (cache — delete instead).
5. **Caches are deletable; sources never are.** `.dart_tool`, `build/`,
   `.idea`, `.packages` — delete freely when stale. Before deleting anything
   else (embedded repos, deprecated trees), inventory it and archive if the
   remote is unreachable — fleet history has embedded repos whose remotes
   no longer answer.
6. **Forks are products.** OSS forks in the fleet deviate deliberately —
   check for local patches before syncing upstream, and treat their lint/
   structure deviations with tolerance (warning, not blocking).
7. **Windows operations:** prefer `robocopy /MOVE` for moving product trees
   (exit codes 0–7 = success); expect file locks from watchers/IDEs;
   recursive delete via `rm -rf` equivalents can fail silently on locked
   `.git` objects — verify emptiness before proceeding.
8. **Nested git repos exist.** Inventory nested `.git` directories before
   bulk operations; a naive recursive rewrite can cross repo boundaries
   and corrupt a nested independent history.
9. **pubspec.lock policy:** apps/servers commit it (reproducible deploys),
   libraries gitignore it (consumers solve their own). Mixed-up state is a
   DA-006 warning.
10. **When adding a dependency to a library, you are adding it to every
    dependent product's resolution.** Keep libraries lean; heavy or
    platform-specific deps belong in apps.
11. **Fleets accumulate their own maintenance tooling — respect its
    assumptions.** Real example: this fleet's Fresher tool resolves projects
    as sibling directories named exactly after the snake_case package id;
    a directory-naming change that ignores this breaks fleet maintenance
    wholesale (ADR-0002 evidence: 3/18 resolution under kebab). Before any
    structural migration, inventory the fleet's own tools and grep them for
    path/naming assumptions.
12. **Directory names, roster ids, package names — one token.** In a Dart
    fleet these three are the same snake_case string; any tooling that
    introduces a fourth naming layer (translation tables, slug transforms)
    is a defect multiplier.

---

## Part D — What the plugins deliberately do NOT enforce

- Formatting opinions beyond running the official formatter.
- Package-choice taste (state management brand, DI framework) beyond
  within-product consistency.
- Documentation prose quality — presence yes, style no.
- Performance micro-rules that need profiling evidence.
