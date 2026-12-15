# 02 — `@warpgogol/forge-dart` Plugin Specification

Everything true for **any** Dart project — packages, servers, CLIs — with no
Flutter dependency. Flutter products consume this plugin transitively through
`forge-flutter` (see 03). Fleet evidence for every rule is in 04.

## 1. Identity and manifest

```yaml
# forge.plugin.yaml
schema: forge:plugin-manifest/v1
id: forge-dart
version: 0.1.0
forgeRange: ">=11.0.0"
capabilities:
  filesystem: read
  processSpawn: true # dart analyze / dart test / dart pub are subprocesses
  network: false
  gitMutation: false
registers:
  profiles: profiles/
  commands:
    - dist/commands/pubspec-validate.js
    - dist/commands/analysis-options-validate.js
    - dist/commands/path-deps-validate.js
    - dist/commands/publishable-validate.js
    - dist/commands/dart-hygiene-validate.js
  skills: skills/
```

npm package `@warpgogol/forge-dart`, peerDependency `@warpgogol/forge` matching
`forgeRange`. Toolchain prerequisite is environmental: the `dart` binary on
PATH — detect at command runtime and report as evidence, never hard-fail the
plugin load.

## 2. The `dart` stack profile (`profiles/dart.yaml`)

`detect.anyOf: [pubspec.yaml]` — the one certain Dart marker.

### Scaffold layout

```
pubspec.yaml                 # name/version/description/environment/sdk
analysis_options.yaml        # strict lint set — see below
.gitignore                   # .dart_tool, .packages, build/, doc/api, .idea (optional), pubspec.lock for packages
.github/workflows/ci.yml     # dart setup → pub get → analyze → test → publish --dry-run
README.md  CHANGELOG.md  LICENSE  example/   # pub.dev publishing surface
hooks/worktree-setup.sh      # dart pub get
hooks/integration-gate.sh    # analyze + test (+ validate --dry-run for publishable)
docs/correctness.yaml        # same forge correctness-manifest scaffold as the TS profile
```

Key scaffold decisions, evidence-backed:

- **`.gitignore` MUST contain `.dart_tool/`** — it is pure build cache
  (fleet evidence: 476MB across 26 products, zero tracked anywhere, safe to
  delete wholesale — it regenerates via `pub get` with correct paths).
- **`pubspec.lock`: gitignored for packages, committed for apps/servers** —
  pub.dev convention. Encode as a scaffold comment; the DA-006 rule below
  checks apps commit it.
- **CI uses `dart-lang/setup-dart`** with the stable channel; matrix optional
  for beta. Windows CI is opt-in (same commented-block pattern as forge-shell).
- **`analysis_options.yaml` ships strict** — see DA-002 for exact content.
- **No snake/kebab compromise in names**: Dart package names are snake_case
  by hard ecosystem convention (`publish` refuses otherwise); the profile
  scaffolds `name: __PROJECT_NAME__` and the docs instruct agents that the
  directory name, the pubspec `name`, and the import prefix are the same
  snake token. See 04 §1 for the full naming finding — the productId
  alphabet question is a Forge-core concern, not something the profile can
  fix; the plugin documentation must state the expectation plainly.

### The two consumption topologies (read carefully — easy to get wrong)

**A. Standalone greenfield** (`forge create --profile forge-dart/dart` in an
empty dir): the profile scaffolds a full Node/pnpm governance shell
(package.json, install lines, CI, hooks) — the forge-shell/typescript shape.
Inside it:

- `package.json` `scripts.test` must delegate to Dart: `"test": "dart test"`
  (or `flutter test`), NOT vitest — drop the `--passWithNoTests` Node-ism.
  Prettier does not format `.dart` — the format gate is
  `dart format --set-exit-if-changed .`, wired as CI step/script.
- `pnpm add -wD` in install lines covers ONLY governance dependencies
  (forge, the plugins). Dart dependencies NEVER come through npm —
  `dart pub get` is a separate scaffolded step (CI + README + worktree hook).
- The integration gate runs BOTH layers: forge-side checks and the Dart gate.
- `.gitignore` covers both worlds: `node_modules` AND `.dart_tool`/`build/`.

**B. Business-fleet managed products** (the fleet this documentation was
born from): products are **not** Node shells. Verified shape of a managed
product in v11: its own git repo containing only `forge.yaml`
(`schema: forge/config@1` + `business.role: managed-product` marker block)
plus `AGENTS.md` — NO package.json, NO node_modules, NO local forge install.
Product commands execute through the CONTROL PLANE's runtime re-entering
the product (`forge validate --product <id>` run from the business root).
Consequences for every validator:

- **Never read `package.json`, npm scripts, or node_modules in a product —
  they may not exist.** DA/FL validators operate purely on Dart artifacts:
  pubspec.yaml, analysis_options.yaml, lib/, test/, `.gitignore`, git state.
- Validation evidence flows through the control plane; the plugin commands'
  `topology.controlPlane: "require-product"` is what makes this routing
  correct.
- Profile `detect` + validators are what serve fleet adoption — the
  scaffold path matters mostly for greenfield. Do not assume a product
  was scaffolded by your profile; fleets adopt pre-existing repos wholesale
  (this fleet: 52 repos, zero of them scaffolded by any profile).

### artifacts

```yaml
artifacts:
  - id: dart
    extensions: [.dart]
    produce:
      command: "ref(bindings.commands.produce)" # dart compile exe / build — often null for libraries
    validate:
      command: "ref(bindings.commands.validate)" # see DA-000 below
```

The bindings the profile scaffolds into `forge.yaml`:

```yaml
bindings:
  commands:
    validate: dart analyze
    test: dart test
    produce: null # libraries produce nothing; apps override
    typecheck: dart analyze # analyze IS the typecheck in Dart
```

## 3. Validators (plugin commands)

All commands: `scope: "workspace"`, `writes: []`, `mutatesState: false`,
`coverage: "ci"`, `topology.controlPlane: "require-product"` (fleet topology —
see 04 §6). Rule ids use the `DA-` prefix.

### DA-001 `dart.pubspec.validate` — pubspec hygiene

Blocking violations when `pubspec.yaml` at root:

- is missing or unparseable;
- `name` is not snake_case (`^[a-z][a-z0-9_]*$` — pub.dev refuses anything else);
- `environment.sdk` constraint missing or admits a Dart major below the
  fleet floor (parameterize floor; fleet is on 3.x — evidence: Dart 3.14);
- publishable intent (`publish_to` absent or not `none`) but missing any of
  `version`, `description` (≥ 60 chars for pana full score — warning),
  `homepage`/`repository`, `license` file sibling.

### DA-002 `dart.analysis-options.validate` — lint strictness

Fleet evidence: only 39/52 products had any `analysis_options.yaml`; contents
varied (23 `package:lints`, 5 `flutter_lints`, 1 `very_good_analysis`) —
inconsistent enforcement is how API drift went silent.

Blocking when missing entirely. Warning when not including a recognized
strict set. Recommended canonical content to ship in the scaffold:

```yaml
include: package:lints/core.yaml # or very_good_analysis — pick ONE fleet standard
analyzer:
  language:
    strict-casts: true
    strict-inference: true
    strict-raw-types: true
linter:
  rules:
    # the strict trio catches most real fleet drift; additional rules per taste
```

(`very_good_analysis` is a legitimate alternative — heavier but opinionated;
the plugin should pick one as the fleet default and document the escape
hatch. Fleet evidence shows both in use.)

### DA-003 `dart.path-deps.validate` — intra-fleet dependency integrity

**The single most valuable validator — written directly from migration
evidence (04 §2).** For every `path:` dependency in every pubspec
(including nested packages — see DA-007):

- blocking: the path does not resolve to a directory with a `pubspec.yaml`
  (fleet had exactly this class of breakage: 5 references to a `names`
  package that existed nowhere, plus deprecated dead paths);
- blocking: the resolved pubspec's `name` does not match the dependency key
  (silent mis-resolution class);
- warning: path escapes the business fleet territory (`../../` above the
  products dir — unverifiable externality);
- warning: circularity in the path-dep graph (A→B→A), computed across the
  products roster.

Implementation note: parse YAML leniently — pubspecs in the wild carry
comments and flow-style quirks; use a real YAML parser, never regex.

### DA-004 `dart.publishable.validate` — pub.dev readiness

For products with no `publish_to: none`:

- **blocking: any `path:` dependency in `dependencies`** — pub.dev rejects
  path deps at publish; they must be rewritten to hosted constraints at
  release time (fleet uses a grinder-based publish_tools for this — the
  validator only reports, the release flow owns rewriting);
- blocking: missing `LICENSE` file;
- warning: missing `CHANGELOG.md` entry for the current version;
- warning: missing `example/` dir (pana score);
- informational: `dart pub publish --dry-run` when network allowed — capture
  its warnings verbatim as violations (capability note: dry-run is a spawn).

### DA-005 `dart.analyze-clean.validate` — zero-issue analyze

Runs `dart analyze` in the product. Blocking on any `error -` line; warning
on `info`/`warning` lines above a configurable budget. Fleet evidence: this
is the check that would have caught years of silent sibling API drift
(`BaseServer` type-parameter breakage, `JsonMap` disappearance — see 04 §3).
The output parse is line-oriented and stable across Dart 3.x.

### DA-006 `dart.structure.validate` — layout sanity

- blocking: `lib/` missing for a package (`layout: package`), `bin/` missing
  for a CLI when pubspec has `executables`;
- warning: `test/` missing or empty — untested package;
- warning: committed `pubspec.lock` in a pure library (convention violation);
- warning: `.dart_tool` present in git-tracked files (cache committed);
- informational: monorepo nested packages — see DA-007.

### DA-007 `dart.workspace.discover` — nested package discovery (evidence, not a gate)

Dart fleets nest packages (`game/packages/world2p5engine/server` in the fleet;
`server/`, `functions/` subprojects). This command emits evidence listing
every pubspec below root with its path-dep edges — consumed by DA-003's
graph and by agents orienting in the repo. Always `pass`; pure evidence.

## 4. Skills to ship (`skills/`)

Skill format is the forge-standard `SKILL.md` with YAML frontmatter
(`name`, `description`, `invocation`, `category`, `concerns`, `dependsOn`,
`languagePolicy`, `triggerPhrases`) — copy the exact header conventions from
any core `fo-*` skill. Recommended set:

| Skill                    | Purpose                                                                                                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dart-rules`             | The always-on corpus — embed 05 §Dart-core verbatim. Agent reads it when touching any Dart file.                                                                  |
| `dart-pub-workflow`      | pubspec/pub-add/pub-get discipline, path-dep mechanics, cache semantics (`.dart_tool` deletable), version solving failure recovery.                               |
| `dart-testing`           | package:test structure, group/test naming, `dart test` invocations, coverage basics, golden files pointer.                                                        |
| `dart-publishing`        | pub.dev requirements, publish dry-run, path-dep rewriting flow, CHANGELOG/version discipline, pana scoring.                                                       |
| `dart-fleet-maintenance` | Multi-product path-dep fleets: drift detection workflow, mass-refactor safety (rewrite deps+imports together), the migration lessons from 04 as compressed rules. |

`category` — use `dart` so skills group as `dart/*` in listings; flutter
skills in the flutter plugin use category `flutter`.

## 5. Profile invariants worth declaring declaratively

Cheap ones in the profile YAML itself:

- `DA-INV-01` (gitignore-entry): `.dart_tool` in `.gitignore`.
- `DA-INV-02` (file-contains, glob `pubspec.yaml`): `environment:` present.
- `DA-INV-03` (secret-scan): standard secret scan over `**/*.dart` — keys
  end up in client code constantly in real fleets.

## 6. Explicit non-goals for forge-dart

- No Flutter anything — no `flutter` binary assumptions, no widget rules.
- No reformatting enforcement beyond recommending `dart format` in CI —
  format opinions are the one thing Dart developers actually agree on, the
  formatter decides, validators stay silent.
- No runtime version pinning of the Dart SDK itself — environment detection
  is evidence, not enforcement.
