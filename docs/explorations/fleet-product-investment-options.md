---
id: fleet-product-investment-options
title: "Fleet product investment options"
createdAt: 2026-12-18
status: collapsed
related: []
---

# Exploration: Fleet product investment options

**Date:** 2026-12-18 · **Invocation point:** pre-spec · **Status:** collapsed

## Question

Which product investment directions should the Dart/Flutter fleet consider next, now that the controlled publication baseline is already strong?

This is a pre-spec exploration. It does not select a direction, authorize implementation, or create an RFC/ADR. The operator collapses the superposition.

### Evidence base

The current baseline is unusually strong, so the marginal value of more publication hygiene alone is lower than it was before the 2026-12-16/17 release wave:

- All 23 controlled PubDev packages were verified at 160/160 after the release wave; the release ledger in `system/products-releases.generated.yaml` binds published archives to exact commits. PubDev state is volatile, but a spot check on 2026-12-18 still showed 160/160 for the controlled packages queried.
- The fleet already has roster-driven lifecycle classification, README projection, release provenance, a local static/presentation/deep verification harness, lower-deps diagnostics, and synchronized GitHub presentation for the policy-covered repositories.
- The Uni Color core web/Wasm split is implemented locally and published for `uni_color_model` 1.2.0. The local Wasm whitelist currently covers only `uni_color_model`, `uni_color_name`, and `uni_color_palette`.

Demand and attention are uneven. PubDev/API snapshot taken during this exploration on 2026-12-18:

- `flutter_image_converter`: 1,783 downloads/30 days, 23 likes — the strongest controlled package signal.
- `pure_dart_ui`: 1,138 downloads/30 days, 9 likes — second-strongest controlled signal, with issue #2 (`Locale` support) open since 2025-05-18.
- Upstream `tiled`: 17,633 downloads/30 days; upstream `stacked_card_carousel`: 1,415 downloads/30 days and 224 likes. These upstream/fork audiences are larger than most controlled-package audiences.
- `dart_tiledmap` shows 0 downloads/30 days and `is:recent`; this is evidence of a new/undiscovered package, not proof that the problem space lacks demand.

Concrete unresolved product evidence:

- `pure_dart_ui` issue #2 asks for `Locale` support. ADR-0004 currently limits the package to the pre-existing exported slice, so implementing it is a contract expansion requiring an explicit decision.
- `flutter_image_converter` explicitly documents unsupported input kinds: SVG and `IconData`; encoded-byte versus raw-pixel-buffer confusion is also a documented contract boundary.
- `uni_color_model` exposes CMYK/HSL/HSV/XYZ in the `ColorModel` vocabulary but documents that only RGB/ARGB conversion paths are implemented.
- `dart_tiledmap` documents zstd compression as unsupported and `TsxProvider.parse` as a placeholder; rendering is deliberately out of scope.
- `id_gen` has an API-honesty mismatch: `HumanIdGen.next` exists through the generator interface but throws `UnimplementedError`, while meaningful human IDs require source text.
- `uni_color_model` carries `is:wasm-ready` on pub.dev; `uni_color_palette`, `uni_color_name`, and `replace_palette` currently do not. Whether this is stale pub.dev analysis after the `uni_color_model` 1.2.0 split or a real remaining transitive constraint needs verification before treatment.
- `thematic_images` embeds its offline dataset as `lib/src/images/local_images_data.dart`: about 43 MB and 3,856,667 lines in the working tree. The package claims openly licensed bundled images, but there is no per-image source/author/license manifest.
- `uni_color_model` is the only product with a persisted coverage ratchet at 70; `uni_color_palette` at 95 and `uni_color_name` at 60 are the other initial floors. Most product READMEs still honestly disclose no coverage or lower-bound matrix in CI.
- Only `tiled_dart` has git tags locally; sampled controlled products (`flutter_image_converter`, `pure_dart_ui`, `wfile`, `uni_color_model`) have no GitHub Releases. The control-plane ledger is strong internal provenance, but public release-navigation surfaces are absent.
- Dependency update automation is essentially absent: only `dart_company_lints` has a Dependabot config, inherited from upstream.

Portfolio evidence:

- `tiled_dart` is diverged from upstream `flame-engine/tiled.dart`: 15 commits ahead, 19 behind. The original multiline-text fix was already merged upstream in PR #79; the current branch carries later fleet modernization and parsing-contract work. Upstream `tiled` 0.12.0 no longer declares a Flutter dependency and is active.
- `stacked_card_carousel` upstream was last published as 0.0.4 in 2022 with SDK `<3.0.0`; the local fork is strictly 16 commits ahead with SDK/dependency modernization, lifecycle fixes, a real smoke test, and a web example scaffold. The operator's upstream PR #5 has been open since 2024-02-13, and upstream still has an open horizontal-scroll question.
- `publish_tools` upstream is active; the local fork is diverged 11 ahead and 17 behind. Behavioral fixes would need extraction rather than a wholesale fork push.
- `ai_gen` is internal and path-dependent, with real AI backends still unimplemented; `base_server` is experimental and private/invisible; `dart_helpers`/`flutter_helpers` are internal umbrella utilities with path consumers; `flutter_grpc_demo` is a potentially useful showcase but lacks root license/CI surfaces.
- Root legal/professional surfaces remain uneven outside the controlled package set: `base_server`, `dart_flutter_fresher`, and `flutter_grpc_demo` have no root license detected; `tiled_dart` has no root license although `packages/tiled/LICENSE` exists. Several non-controlled/fork products also lack CI or supporting documents.

## Rubrics

```yaml
schema: forge/exploration-rubrics@1
question: Which product investment direction should the Dart/Flutter fleet pursue next?
criteria:
  - id: consumer-value
    name: Direct consumer value
    weight: high
    description: Improves capabilities, correctness, or usability for people who actually consume the packages.
  - id: fleet-leverage
    name: Fleet leverage
    weight: high
    description: Benefits multiple products, a large upstream audience, or a reusable cross-product seam rather than one isolated surface.
  - id: risk-reduction
    name: Risk reduction
    weight: high
    description: Reduces legal, maintenance, release, compatibility, or portfolio-ownership risk.
  - id: evidence-verifiability
    name: Evidence verifiability
    weight: medium
    description: Produces outcomes that can be proved mechanically or through durable external evidence rather than session prose.
  - id: strategic-coherence
    name: Strategic coherence
    weight: medium
    description: Aligns with deep-module boundaries, explicit lifecycle classification, generated documentation authority, and forward-only governance.
  - id: cost-efficiency
    name: Cost efficiency
    weight: medium
    description: Delivers value proportionate to implementation complexity, external dependencies, and ongoing maintenance cost.
evaluation:
  - variant: deepen-flagship-packages
    scores:
      consumer-value: strong
      fleet-leverage: adequate
      risk-reduction: weak
      evidence-verifiability: strong
      strategic-coherence: strong
      cost-efficiency: adequate
    notes: Directly improves high-signal packages, but work is fragmented product by product and most demand must still be validated.
  - variant: compose-product-suites
    scores:
      consumer-value: adequate
      fleet-leverage: strong
      risk-reduction: weak
      evidence-verifiability: strong
      strategic-coherence: strong
      cost-efficiency: strong
    notes: Uses existing products as leverage and creates executable cross-product evidence, but does not itself remove legal or ownership debt.
  - variant: modernize-thematic-images-data
    scores:
      consumer-value: adequate
      fleet-leverage: weak
      risk-reduction: strong
      evidence-verifiability: strong
      strategic-coherence: strong
      cost-efficiency: adequate
    notes: Narrow but important legal/data-architecture remediation; value depends on how much the offline dataset matters to consumers.
  - variant: resolve-portfolio-boundaries
    scores:
      consumer-value: unknown
      fleet-leverage: strong
      risk-reduction: strong
      evidence-verifiability: adequate
      strategic-coherence: strong
      cost-efficiency: weak
    notes: Potentially very high impact because upstream audiences are large, but external maintainer responsiveness and product-intent decisions dominate the cost.
  - variant: automate-verification-release-operations
    scores:
      consumer-value: adequate
      fleet-leverage: strong
      risk-reduction: strong
      evidence-verifiability: strong
      strategic-coherence: strong
      cost-efficiency: adequate
    notes: Compounds the existing control-plane investment; benefits are mostly indirect and must avoid becoming process for its own sake.
collapse:
  status: collapsed
  chosen: all-five-variants
  rejected: []
  rationale: "Operator command on 2026-12-18: implement everything proposed without further operator interaction, then push to GitHub after completion. The singular `chosen` field cannot represent a conjunction, so `all-five-variants` is the explicit synthetic collapse value."
```

## Variants

### Variant: deepen-flagship-packages

- **Approach** — Invest in direct consumer-facing API completion and feature depth in the controlled packages with the strongest demand or clearest gaps. Candidate workstreams, not a bundle commitment:
  - `pure_dart_ui`: triage issue #2 publicly and decide whether `Locale` enters the mirrored `dart:ui` slice. Because ADR-0004 currently freezes the scope to the pre-existing slice, this requires an explicit ADR/superseding decision before implementation.
  - `flutter_image_converter`: evaluate raw-pixel-buffer helpers, `IconData` conversion, and SVG input adapters as separate scoped additions. SVG in particular has dependency and security implications; it should not be added merely because it is adjacent.
  - `uni_color_model`: either implement real CMYK/HSL/HSV/XYZ transformations or narrow the public vocabulary so unimplemented models are not implied. Cross-model comparison in `uni_color_name` is a related consumer-facing consequence.
  - `dart_tiledmap`: decide whether zstd support and a useful `TsxProvider` implementation belong in the controlled package, while keeping rendering out of scope.
  - `id_gen`: replace the inherited `HumanIdGen.next` `UnimplementedError` with an honest contract — either a documented unsupported operation, a redesigned interface, or a meaningful source-carrying API.
- **Trade-offs** — Highest direct consumer value, especially where demand is already visible. The cost is fragmentation: each package needs its own compatibility analysis, tests, documentation regeneration, release decision, and sometimes governance. Demand evidence is uneven; download counts show attention but do not explain which missing feature matters.
- **Invariant alignment** — No `paths.invariantsFile` binding is configured. Alignment assessed against project rules: public contract changes require explicit governance; generated documentation must remain template-owned; behavioral changes need executable evidence; forward-only fixes are preferred over silent breaking edits.
- **Blockers** — ADR-0004 scope for `Locale`; lack of user research beyond one public issue and download/like signals; feature-by-feature API compatibility review.
- **Estimated effort** — medium

### Variant: compose-product-suites

- **Approach** — Treat the fleet as product families rather than isolated packages and build executable cross-product suites around real user tasks. Candidate suites:
  - color/image workflow: `uni_color_model` + `uni_color_name` + `uni_color_palette` + `replace_palette` + `flutter_image_converter`;
  - file/data workflow: `cross_file_manager` + `wfile` + `datapipe` + `flutter_image_converter`;
  - game/tooling workflow: `dart_tiledmap` + `animation_tools` + `magic_draw` + `pure_dart_ui` + `title_widget`;
  - naming/domain workflow: `domain_available` + `domain_price` + `domain_aim` + `id_gen` + `thematic_names` + optionally `ai_gen`;
  - integration showcase: use or extend `flutter_grpc_demo` as a public full-stack example once licensing/CI ownership is decided.
    The artifacts would be runnable examples, compatibility tests, cookbook documentation, comparison/migration guides, and possibly small adapter packages — not necessarily new monorepo coupling.
- **Trade-offs** — Very high leverage: existing products become more discoverable and useful together without large API rewrites. It can reveal real integration defects. The risk is inventing elegant suite stories that users did not ask for, or creating hidden coupling where independent packages were a feature.
- **Invariant alignment** — Fits deep-module seams and adapters: each product keeps its narrow contract while adapters/examples compose them. Documentation must remain generated/template-owned where applicable. Cross-product baselines must be re-read before implementation because product repositories can change in parallel.
- **Blockers** — No measured user demand for specific suites yet; lifecycle ambiguity in `ai_gen`, `flutter_grpc_demo`, and the Tiled products; integration examples need durable CI or local verification so they do not become screenshots of broken workflows.
- **Estimated effort** — medium

### Variant: modernize-thematic-images-data

- **Approach** — Focused architectural/legal remediation of `thematic_images`: replace the 43 MB generated Dart byte literal with a compact dataset adapter, store binary or compressed resources deliberately, generate a per-image provenance manifest (source, author, license, attribution requirement, integrity hash), and decide whether the offline dataset belongs in the core package or an optional companion package. Add mechanical integrity/license validation and a tiny test fixture. Consider keyword metadata only after provenance and representation are settled.
- **Trade-offs** — Strong risk reduction and repository/build-weight improvement. It can make the package more credible and easier to evolve. It does not obviously add a new user feature, and provenance reconstruction may be impossible for some images; honest outcomes may include dropping images rather than preserving the whole dataset.
- **Invariant alignment** — Strongly aligned with adapter seams, locality, evidence-backed documentation, and legal/professional publication discipline. It avoids hiding dataset complexity inside a shallow generated blob.
- **Blockers** — Original per-image provenance is currently absent; license/attribution interpretation may need owner judgment; dataset representation and package-split decisions affect published artifact size and compatibility.
- **Estimated effort** — medium

### Variant: resolve-portfolio-boundaries

- **Approach** — Run a portfolio-boundary program for forks, overlapping products, and internal experiments. The purpose is not automatic publication; it is explicit ownership and lifecycle truth. Candidate decisions:
  - `tiled_dart` versus `dart_tiledmap`: reconcile the fork with active upstream `flame-engine/tiled.dart`, extract upstream-worthy parsing-contract fixes, decide whether the controlled pure-Dart derivative still has a distinct reason to exist now that upstream 0.12.0 is itself Dart-only by pubspec, and avoid maintaining two confusing Tiled stories.
  - `stacked_card_carousel`: choose between continued upstream patience, a friendly hard fork under an owned name, or explicit non-published fork status. Evidence is unusually strong: upstream is popular but stale, the operator's PR has been open since 2024, and the local fork is strictly ahead with modernization.
  - `publish_tools`: extract narrow behavioral fixes for upstream contribution or keep it as an upstream fork; do not push fleet-specific modernization wholesale.
  - `dart_company_lints`: execute or reject the pending discontinued/unlisted end-of-life decision coherently across PubDev, README, catalog, and repository presentation.
  - `ai_gen`, `base_server`, `dart_helpers`, `flutter_helpers`, `flutter_grpc_demo`, `dart_flutter_fresher`: productize, formalize as internal infrastructure/demo, or retire surface ambiguity. This includes root licensing, CI, supporting documents, path dependencies, and whether real AI/server functionality justifies publication.
- **Trade-offs** — Potentially the highest strategic impact because it addresses ownership confusion and very large upstream audiences. It is also the broadest and most externally dependent direction. Upstream maintainers may not respond; renaming can fragment users; keeping everything alive has a continuing cost.
- **Invariant alignment** — Directly aligned with explicit lifecycle classification and the control-plane trust boundary. It prevents accidental promotion of internal/fork products into release policy and makes ownership/attribution visible.
- **Blockers** — Operator product intent is required; upstream maintainer responsiveness is unknown or already weak in one case; package-name ownership and migration cost are external constraints; several decisions are governance-level rather than implementation-level.
- **Estimated effort** — large

### Variant: automate-verification-release-operations

- **Approach** — Deepen the horizontal trust machinery that keeps products healthy after the publication wave. Candidate workstreams:
  - expand deep lanes selectively: measure honest coverage floors beyond the initial Uni Color three, extend lower-deps probes where meaningful, and decide whether `replace_palette` or other pure packages should enter the Wasm whitelist after verification;
  - investigate the pub.dev Wasm-tag mismatch for `uni_color_palette`, `uni_color_name`, and `replace_palette`; determine whether downstream patch releases are needed merely to refresh consumer-visible platform analysis or whether a real transitive constraint remains;
  - decide the public release-navigation policy: whether the internal release ledger is sufficient or published versions should also receive git tags/GitHub Releases going forward, with optional backfill;
  - replace episodic dependency waves with a scheduled Fresher/control-plane dependency sweep that respects the dependency-adoption floor and produces operator-reviewable update candidates;
  - implement or upstream agent-actionable documentation verification from OB-0010/OB-0011 so documentation drift becomes executable rather than review memory;
  - extend lifecycle/legal/CI ratchets for non-controlled products only after portfolio boundaries are decided — do not silently promote internal/fork products into controlled release policy.
- **Trade-offs** — Strong compounding reliability and lower future session cost. It is mostly indirect consumer value and can become over-process if every possible check is added without a failure mode. Deep lanes cost local compute time, and coverage targets must remain ratchets rather than vanity metrics.
- **Invariant alignment** — Strongly aligned with executable evidence, forward-only ratchets, release provenance, and the operator rule against moving expensive local lanes into hosted CI without direction.
- **Blockers** — Some generalized machinery waits on upstream outbox entries (OB-0010, OB-0011, OB-0014, OB-0015); coverage baselines must be measured honestly; pub.dev analysis behavior can require experimental verification; portfolio classification must precede non-controlled ratchets.
- **Estimated effort** — medium

## Evaluation

Against the pre-written rubrics:

- `deepen-flagship-packages` is the clearest direct-consumer-value candidate (`consumer-value: strong`) because it acts on visible package usage and explicit documented gaps. Its weakness is breadth: each feature is local (`fleet-leverage: adequate`) and does little for legal/portfolio risk (`risk-reduction: weak`).
- `compose-product-suites` is the best leverage-per-cost candidate (`fleet-leverage: strong`, `cost-efficiency: strong`) because it composes already working modules. It is weaker on direct risk (`risk-reduction: weak`) and its consumer value is only `adequate` until a real suite audience is validated.
- `modernize-thematic-images-data` is narrow (`fleet-leverage: weak`) but uniquely strong on legal/data risk (`risk-reduction: strong`) and produces very concrete evidence: archive size, byte integrity, manifest completeness, and compile weight.
- `resolve-portfolio-boundaries` has the largest strategic upside but uncertain consumer value (`consumer-value: unknown`) and weak cost efficiency because external maintainers, naming, and operator product intent dominate. It is not a routine implementation task; it is a governance-and-negotiation-heavy program.
- `automate-verification-release-operations` is uniformly strong on leverage, risk, and evidence, but its consumer value is indirect (`adequate`) and its cost efficiency depends on restraint. It should target known gaps rather than multiply ceremonial checks.

At authoring time no variant was collapsed. In particular, the popularity of upstream `tiled` and `stacked_card_carousel` was evidence of opportunity, not by itself authority to fork, rename, publish, or upstream any specific change.

## Collapse record

Collapsed on 2026-12-18 by the operator's command: «Делаем все предложенное. Не отвлекаем оператора, пока все не будет завершено. После этого делаем пуш на GitHub.» All five variants were accepted as one implementation program; no variant was rejected. The machine-readable `chosen` field uses the synthetic value `all-five-variants` because its original singular shape cannot represent a conjunction.

The collapse did not authorize irreversible or externally owned actions by itself. PubDev publication, upstream PR mutation, package renames, unlisting, and hard-fork publication therefore remained outside the autonomous implementation boundary unless separately commanded.

## Handoff

The collapsed program was routed into implementation and governance artifacts rather than left as an open exploration:

- product-local feature/API work → implemented in the flagship package deepening workstreams; the `pure_dart_ui` scope conflict is closed through implemented ADR-0004;
- cross-product suite composition → implemented in `suites/` with executable workflow tests and root harness coverage; the non-published composition boundary is implemented ADR-0011;
- `thematic_images` data modernization → implemented through deterministic provenance-audited local assets, compact generated data, manifest integrity, and dataset adapter seams; the post-hoc architecture boundary is implemented ADR-0010;
- portfolio-boundary decisions → ADR-0008, implemented, with external residuals registered in `docs/portfolio/upstream-residuals.md`;
- verification/release operations → ADR-0009, implemented, preserving the local-only/no-hosted-CI-load constraint.
