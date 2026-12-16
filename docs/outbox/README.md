# Upstream capability outbox

This directory is the standing cold-handoff queue for capabilities this business needs from its upstream governance tooling. It exists so that a future external development agent can implement the missing capabilities upstream, publish a new npm release, and return here only for upgrade plus verification — without reconstructing chat history.

## Operating rule

- Every newly discovered missing or defective upstream capability gets one atomic `OB-NNNN.yaml` entry immediately.
- Entries name capability contracts only. They must not name the serving product, repository, checkout path, or remote URL; matching needs to providers is the dispatch system's responsibility.
- `need` states the required capability. `why` states the local business evidence, including observed runtime versions and durable artifact ids where useful.
- Entries stay `open` until the released npm package is installed in this business and the need is re-verified locally. Only then does a commit flip the entry to `served` or `withdrawn` with that evidence.
- Before implementation, always check the current published npm package: an entry records where it was first observed, not proof that the latest release still has the defect.

## External-agent reading guide

1. Read every `state: open` YAML entry here as an independent requirement.
2. Inspect the referenced local evidence in this repository before designing the upstream fix.
3. Verify the need against the latest published npm runtime first; close as already-served only when the current release demonstrably satisfies it.
4. Implement upstream with tests and release evidence; do not patch this business checkout's `node_modules` or runtime twin.
5. The business-side loop closes only after upgrade, local re-verification, and the corresponding state flip.

## Current evidence index

| Entry   | Local evidence to inspect                                                                                                                   | Business-side acceptance signal                                                                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| OB-0001 | duplicate historical `REVIEW-CODE` ids in `docs/reviews/code/`; corrected follow-up reviews created after the collision risk was discovered | parallel sessions cannot allocate duplicate governance/review identities, with mechanical validation before write and commit       |
| OB-0002 | commit `925a63c`; canonical corrected reviews under `docs/reviews/code/products-*/`                                                         | legacy declared-schema review artifacts are either migrated/validated mechanically or fail closure loudly before push              |
| OB-0003 | `docs/frictions/F-0009.yaml` and the versioned failure details in `OB-0003.yaml` itself                                                     | `friction.add` completes reliably on this Windows control plane without weakening evidence verification                            |
| OB-0004 | this directory plus the documented but unavailable `outbox.validate` command                                                                | a stock npm-installed runtime/plugin exposes `outbox.validate` and validates these entries with exit 0                             |
| OB-0005 | ADR-0005, ADR-0007, `scripts/sync-products-readme.mjs`, `system/products.yaml`, `system/products-catalog.yaml`                              | native upstream doc-sync can replace the local roster-driven products-table script through a documented migration path             |
| OB-0006 | `forge-policy.yml` plus the BIZ-DISPATCH-03 evidence inline in `OB-0006.yaml`                                                               | the RFC-1616 policy and root queue governance commands run at the business root without a local dependency patch                   |
| OB-0007 | `.adr-locks/` residue observed after commit `4d152f6` plus the lifecycle evidence inline in `OB-0007.yaml`                                  | successful implement stamps do not leave intentional local lock residue visible as repository dirt                                 |
| OB-0008 | the failing `business.forgeVersion` gate evidence inline in `OB-0008.yaml` plus the passing scratch re-check with the reviewed baseline     | routine Forge minor/patch upgrades can land under the RFC-1615 policy surface without mixed-weakening or broad mutable grants      |
| OB-0009 | consumer-broken `packages/forge/...` references and missing auxiliary files in synced skills, evidenced inline in `OB-0009.yaml`            | synced skill instructions are consumer-complete or unresolvable normative references fail validation loudly                        |
| OB-0010 | the accepted spec package `docs/specs/documentation-standard/` with its roadmap in `forge-spec.yaml` rfcs[]/waves[]                         | business creation seeds the composed vendored documentation projection with silent fill, opt-out, and retrofit collision detection |
| OB-0011 | `docs/specs/documentation-standard/machinery-requirements.md` section 6 plus the operator requirement inline in `OB-0011.yaml`              | documentation verification commands run roster-wide and emit agent-actionable remediation instructions in JSON plus text           |
| OB-0012 | ADR-0007, `system/products-catalog.yaml`, `scripts/sync-products-readme.mjs`, `test/products-readme.test.mjs`                               | native roster lifecycle/catalog support replaces the local companion schema through a documented migration path                    |
| OB-0013 | `docs/frictions/F-0002.yaml`, the byte-identical ADR-0007 archive move, and the recurrence evidence inline in `OB-0013.yaml`                | implemented ADR archival completes atomically on Windows without manual recovery after a correct move                              |
