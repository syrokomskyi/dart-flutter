# 04 — Fleet Migration Findings (the evidence base)

Everything below was observed while migrating a real fleet — 59 git
repositories of Dart/Flutter libraries, apps, servers, and OSS forks — into
a Forge business control plane (Forge 11.3.1, Windows 11, Dart 3.14.3,
Flutter 3.50.3). Every validator rule in 02/03 cites this file. Treat it as
the empirical specification of what Dart/Flutter fleets actually look like.

## 1. Naming: the snake_case reality vs the kebab schema (RESOLVED — ADR-0002)

- Dart hard convention: package names are snake_case — `dart pub publish`
  refuses anything else, imports are `package:snake_name/`, the directory
  name conventionally matches the package name.
- Forge 11.3.1 default product-id alphabet is kebab. During migration, 47
  of 59 directories were renamed snake→kebab and **194 path-dependency
  entries in 76 pubspec.yaml/lock files were rewritten** to match.
- One day of operation proved kebab structurally wrong for this fleet, and
  the operator reverted it (44 of 52 product dirs kebab→snake; governed by
  **ADR-0002** in this control plane — read it). The decisive evidence:
  - **Fresher — the fleet's own maintenance tooling — resolves projects as
    sibling directories `../<project_id>` where the id IS the snake_case
    package name.** Under kebab only 3 of 18 Fresher-managed products
    resolved; a full run would have created junk sibling directories.
    Fleet-internal tooling hard-depends on snake in ways invisible from
    Forge's side. *Lesson: audit the fleet's own tooling for naming
    assumptions before any mass rename.*
  - pub.dev package names are immutable once published — a permanent
    translation layer between directory names and package identity is
    pure cost.
- **The kebab "requirement" turned out to be an opt-in lint, not a hard
  gate** — `forge doctor` passes with snake ids; the constraint is
  documentation-level plus the lint, which this business waives for
  `products/`.
- **Upstream recommendation (encode in the plugin and/or feed back to
  Forge core):** per-business naming-alphabet configuration — a Dart fleet
  should be able to DECLARE snake_case officially instead of waiving a
  lint. ADR-0002's Evolution section already parks this. The dart plugin
  is the natural carrier: profile-level terminology/alphabet declaration,
  or at minimum a documented waiver procedure. DA-001 enforces snake_case
  on pubspec `name` aligned with pub.dev — never kebab.
- Watch for the trap in the other direction: `.iml` files, `module` names
  in `.idea` are snake **correctly** — they are IDE module names, not paths.
  A naive "rename everything snake→kebab" pass corrupts them (observed
  firsthand).

## 2. Path dependencies: the fleet's connective tissue

- Intra-fleet linking is overwhelmingly `path: ../sibling` — 106 active
  sibling references resolved post-migration. Deep chains exist
  (`vast_world` depends on 7 siblings).
- Nested package layouts are normal: `game/packages/world2p5engine/server`
  is a real depth-4 example; servers live as sub-projects
  (`business_card/server`, `subject_chat/server`).
- **Failure class A — dangling refs:** 5 references to a `names` package
  existed in 3 products; the `names` repository existed nowhere (deleted or
  renamed upstream — `thematic_names` is its successor). Resolution:
  migration of deps+imports (`Names.planets()` API survived with a record
  change — `.next` now returns a record, `.next.title` needed). Pre-existing
  breakage, invisible until a resolve was actually attempted.
- **Failure class B — dead deprecated trees:** `site_dart_deprecated`
  (6.9MB, 132 tracked files) carried refs into never-existing packages.
  Deleted.
- **Validator consequence:** DA-003 (resolution + name-match + cycle
  detection) is the highest-value rule in the whole plugin.

## 3. API drift: the silent killer of sibling fleets

- Servers consuming sibling libraries through path-deps had bit-rotted for
  years: `BaseServer` gained/lost type parameters, `BaseService` ceased to
  be a type, `JsonMap` vanished, `logi` deprecated. **Zero of this was
  visible** because nothing ran `dart analyze` as a gate — there was no
  validation surface on forge-shell, and pre-migration there was no gate
  at all.
- After migration, `dart analyze` reports 8–25 errors per server product —
  all pre-existing drift, none migration-caused. The fleet had simply never
  been continuously analyzed.
- **Consequence:** DA-005/FL-002 (zero-issue analyze as blocking) is the
  drift firewall; the fleet-maintenance skill must teach agents that in a
  path-dep fleet, every library API change is a potential multi-product
  breaking change, and the analyze gate is the only early warning.

## 4. Cache and IDE artifact semantics (do not get these wrong)

- `.dart_tool/` — **pure regenerable build cache**. Fleet total: 476MB in 26
  products, zero git-tracked anywhere. Safe to delete wholesale; `pub get`
  regenerates with correct paths. Package names inside stay snake (they are
  package identities, not paths) — bulk path rewriting inside caches is a
  corruption hazard, never do it: delete instead.
- `.idea/` — JetBrains state, untracked fleet-wide. Contents are a mix of
  correct snake module identities and stale absolute paths after any
  restructure. IDE regenerates on open. Deleting is the pragmatic reset;
  surgical rewriting is not worth it.
- Windows note: renaming/moving top-level workspace directories can hit
  watcher/AV locks; `robocopy /MOVE` is the reliable mechanism
  (exit codes 0–7 are success!). Plain `mv`/PowerShell `Move-Item` can
  partially split a tree — happened to a real repo mid-migration and
  required surgery.

## 5. Dart vs Flutter split (validates the two-plugin design)

- 52 products post-triage: ~10–12 carry `sdk: flutter`, the rest are pure
  Dart (packages, servers, CLI tooling).
- `analysis_options.yaml` coverage: 39/52 products — inconsistent strictness
  (23 `package:lints`, 5 `flutter_lints`, 1 `very_good_analysis`, rest
  custom/none). DA-002 exists because of exactly this spread.
- Dart 3.14/Flutter 3.50 era: records are in active use (`NameR` record
  type in the migration), so validators and skills must be Dart-3-fluent.

## 6. Forge topology facts a plugin author must respect

- Business control plane at the fleet root; products in `products/<id>/`,
  each an independent git repo with its own remote; roster in
  `system/products.yaml`.
- **Product commands run with `--product <id>`**; validators must declare
  `topology.controlPlane: "require-product"` or they fire (wrongly) at the
  control-plane root.
- `forge validate` on `forge-shell` has no artifacts surface — plugins are
  the mechanism that makes product validation real for this fleet.
- OSS forks are first-class products in the fleet (stagexl forks,
  publish_tools, tiled) — validators must not assume first-party authorship
  (forks legitimately deviate from upstream; severity calibration matters).
- Real anomalies exist and validators must not choke on them: nested
  independent git repos inside products (`wfile/wfile`), embedded repos
  (a bitbucket site copy as a gitlink), products that are applications of
  other products.

## 7. The publishing flow

- pub.dev rejects `path:` dependencies — release requires rewriting them to
  hosted version constraints. The fleet uses a grinder-based `publish_tools`
  fork for release automation. The plugin validates publishability
  (DA-004) but does not own rewriting — document the handoff.
- pub.dev scoring (pana) drives the ancillary requirements: LICENSE,
  CHANGELOG.md with current-version entry, example/, dartdoc coverage,
  description length. These are cheap, mechanical, and exactly what
  validators are for.

## 8. Windows-on-Forge evidence note (context, not plugin scope)

The migration surfaced a Windows-specific failure of Forge's evidence
channel (`EVIDENCE-REFUSED` self-flux from directory-cascade watch noise
and lock heartbeats), fixed locally via `pnpm patch`. Plugin developers on
Windows should expect slow evidence windows (arming hundreds of fs
watchers) — design validators to be few and cheap rather than many and
chatty; every additional judged git consult costs seconds on Windows.

## 9. What a healthy product looked like (the target state)

Post-migration verification that passed cleanly, and therefore encodes the
definition of health the validators should converge on:

- `dart pub get` / `flutter pub get` resolves fully, including deep
  sibling chains (7-deep confirmed);
- `dart analyze` — zero errors on maintained libraries;
- every active path-dep resolves and name-matches;
- `.dart_tool` absent or untracked; `.idea` untracked;
- `forge doctor` green at both planes; nested AGENTS.md present in
  workspace subprojects.
