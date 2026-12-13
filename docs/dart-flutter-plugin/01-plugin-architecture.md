# 01 — Forge Plugin Architecture (as of Forge 11.3.1)

Everything in this file was verified against the Forge 11.3.1 package source
and the published reference plugin `@warpgogol/forge-typescript@1.0.10`
(npm, public). When in doubt, imitate the reference plugin — it is the shape
the core resolver is tested against.

## 1. What a plugin physically is

An npm package named `@warpgogol/forge-<stack>` with four possible payloads:

```
@warpgogol/forge-<stack>/
├── forge.plugin.yaml          # manifest — required
├── package.json               # files: ["dist", "forge.plugin.yaml", "profiles", "skills", "README.md"]
├── profiles/
│   └── <id>.yaml              # one stack profile per file, schema: forge/stack-profile@1
├── dist/
│   └── commands/*.js          # plugin validation commands (compiled from TS)
└── skills/
    └── <skill-name>/SKILL.md  # agent skills shipped to consumers
```

### `forge.plugin.yaml` (verbatim from forge-typescript 1.0.10)

```yaml
schema: forge:plugin-manifest/v1
id: forge-typescript
version: 1.0.10
forgeRange: ">=10.0.0"
capabilities:
  filesystem: read
  processSpawn: true
  network: false
  gitMutation: false
registers:
  profiles: profiles/
  commands:
    - dist/commands/tsconfig-validate.js
    - dist/commands/strict-mode-validate.js
    # ...
  skills: skills/
```

- `forgeRange` — semver range on `@warpgogol/forge`; the create-time resolver
  picks the highest plugin version whose peer/forge range admits the running
  CLI version. **Set it accurately — a wrong range births failing projects.**
- `capabilities` — the trust declaration the core enforces around plugin code.
- `registers.profiles` — directory the core scans for profiles, both for
  installed resolution and for create-time fetch-on-bootstrap.
- `registers.commands` — explicit file list, each exporting one command object.
- `registers.skills` — directory of skill folders; synced into consumer
  `.agents/skills/` by the core skill sync.

The zod schema in the core (`src/plugin/forge-plugin-manifest.ts`) validates
`id` (kebab-case) and `version` (strict semver). The npm package name and the
manifest `id` must agree (`@warpgogol/forge-dart` ↔ `id: forge-dart`) — the
profile reference syntax `<plugin>/<profile>` is derived from it.

## 2. The stack profile YAML

Schema `forge/stack-profile@1`. Canonical example: `profiles/typescript.yaml`
in the reference plugin and `profiles/forge-shell.yaml` inside the core
package (the one core-resident profile — read it, it is the conventions
baseline). Structure:

```yaml
schema: forge/stack-profile@1
id: typescript                    # bare id inside the plugin namespace
displayName: TypeScript TurboRepo
detect:                           # used to recognize existing projects of this stack
  anyOf:
    - tsconfig.base.json
workspace:
  dirs: [docs, scripts, tools, packages]
  files:
    - path: .gitignore            # every scaffolded file, verbatim content
      content: |
        ...
    - path: .github/workflows/ci.yml
      content: |
        ...
install:                          # run inside the scaffolded project
  - pnpm add -wD @warpgogol/forge @warpgogol/forge-typescript typescript prettier vitest
artifacts:                        # the validation surface — see §4
  - id: typescript
    extensions: [.ts, .tsx]
    produce:
      command: "ref(bindings.commands.produce)"
      output: dist/
    validate:
      command: "ref(bindings.commands.validate)"
```

Conventions the docs demand (`docs/reference/stack-profiles.md` in the core
package):

- `__PROJECT_NAME__` placeholder in package.json content.
- install lines via `pnpm add -wD`.
- Node engine floor `>=24`.
- follow the forge-shell v10 shape — do not invent per-profile variations.
- `.github/workflows/ci.yml` runs `pnpm exec forge doctor` — the CI baseline
  is Forge's own health check, plus format and test.
- `hooks/worktree-setup.sh` + `hooks/integration-gate.sh` — the flow-session
  contract (RFC-1487/1500). The integration gate is where the profile wires
  its real verification (typescript runs typecheck/lint/test +
  `correctness.audit`).

Optional schema extensions (`src/profiles/profile-schema.ts`) a richer
profile may declare: `terminology` (domain vocabulary substitution),
`invariants` (machine-checked rules — see §5), `workspaceTypes`,
`devServer`, `assets`, `register` (tone/register of generated docs).

## 3. Plugin commands (validators)

Each file in `registers.commands` default-exports one command object.
Verbatim shape from `tsconfig-validate.js`:

```js
export const command = {
  id: "ts.tsconfig.validate",        // <plugin-namespace>.<name> dotted
  scope: "workspace",
  description: "TS-001: tsconfig.base.json strictness and module/moduleResolution consistency",
  reads: ["**/*"],
  writes: [],
  mutatesState: false,
  coverage: "ci",
  topology: {
    controlPlane: "require-product",
    productTargeting: "context",
    reason: "Read-only product validation evidence; the business-root runtime re-enters the target product rather than running it as root authority.",
  },
  async run(ctx) {
    // ctx.workspace.exists(path), ctx.workspace.readFile(path), ...
    // return { status: "pass" } or { status: "fail", violations: [...] }
  },
};
```

Key contract points:

- **Violations carry `ruleId`** (`TS-001` style) — stable machine ids, one
  rule family per command file, documented in the plugin README.
- `severity: "blocking"` marks gate-failing violations.
- `topology.controlPlane: "require-product"` — **essential for fleet use**:
  the command must run inside each managed product, not at the business
  control-plane root. The Dart/Flutter fleet is exactly this topology.
- `coverage: "ci"` — the command participates in CI evidence.
- Commands are pure evidence producers: read-only (`writes: []`,
  `mutatesState: false`), spawn processes only if the manifest capability
  `processSpawn: true` is declared (needed for `dart analyze` etc.).

## 4. How validation wires into products

Two layers, both needed:

1. **Artifacts validate** — the profile's `artifacts[].validate.command`
   usually delegates through `ref(bindings.commands.validate)`, which the
   consumer's `forge.yaml` binds (e.g. `pnpm exec forge dart.validate`).
   Products running `forge validate --product <id>` hit this surface.
   *Fleet evidence: on `forge-shell` this surface stayed N/A for every Dart
   product — the entire point of these plugins is to make it real.*
2. **Integration gate** (`hooks/integration-gate.sh`) — the hard gate for
   flow sessions; run the full toolchain here (`dart analyze`, `dart test`).

## 5. Profile invariants (optional, declarative)

`profile-schema.ts` defines machine-checkable invariants with ids matching
`^[A-Z]+-\d+$` and check kinds: `filename-pattern`, `file-contains`,
`file-not-contains`, `attribute-pattern`, `link-resolution`,
`frontmatter-required`, `path-exclusion`, `gitignore-entry`, `secret-scan`.
Cheap declarative rules belong here (e.g. "pubspec.yaml must exist at
root", "`.dart_tool` must be gitignored"); anything needing real logic
(package graph resolution, API analysis) belongs in plugin commands instead.

## 6. Distribution and resolution

- Consumers reference `forge-dart/dart` (qualified), `dart` (bare, if
  unambiguous), `./local.yaml` (authoring loop), or
  `forge-dart/dart@1.2.3` (exact pin).
- `forge create` in an empty dir fetches the plugin tarball from npm at
  create time; offline reuse comes from the fetch cache (`--offline`).
- Post-create, resolution comes from the project's pinned dependency —
  the consumer lockfile is the provenance.
- `package.json` `files` MUST include `profiles` and `skills` or they never
  reach npm.
- Peer discipline: declare `@warpgogol/forge` as a peerDependency range
  matching `forgeRange` in the manifest.

## 7. Versioning expectations

- Strict semver on the plugin; breaking profile layout changes are major.
- `forge upgrade` in consumers re-syncs skills and binding defaults from the
  installed plugin — design skills and bindings so additive upgrades are
  safe rewrites of managed surfaces.
