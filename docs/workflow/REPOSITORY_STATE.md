# Normalized Repository State

> Evidence-backed snapshot of the repository. The repository remains the source
> of truth; this ledger is a frozen, reviewable representation of observed
> truth. Frozen by `/discover-repository-state` on 2026-12-24 under the
> `repository-state@1` contract; only `/resolve-repository-state` may replace a
> frozen fact or an accepted decision.
>
> Resolved 2026-12-28 by `/resolve-repository-state` under the unit
> `13-pi-provider-core-adoption` (contradiction C-01): the pi-line version
> policy retired from the publish workflow and the release CLI, the devDep kit
> raised to 1.12.0 with the core exact-pinned, the peer-law row rewritten in
> `AGENTS.md`; facts F-02 and F-10 re-frozen against the tree at HEAD.
>
> Resolved 2026-12-31 by `/resolve-repository-state` under the unit
> `21-pin-bump-core-1-12-2` (contradiction C-02): the engine pin moved to
> `pi-provider-core` 1.12.2 (issue #21, PR on the stack), the version rows
> re-frozen at 1.12.0, the test/layout/git facts re-frozen against the tree at
> HEAD, the changeset-fragment count and the planned-work rows updated.
>
> This replaces the 2026-12-28 resolve seed. Facts were verified against the
> working tree at HEAD `515365d1b04d69ff61f87297f212956ad66d503d` on
> 2026-12-31; the tree was clean at observation. Freshness inputs:
> `covers-through` 2026-12-31, every accepted decision dated on or before it.

## Snapshot

| Field | Value |
|---|---|
| Snapshot ID | 2026-12-31-01 |
| Source revision | 515365d1b04d69ff61f87297f212956ad66d503d |
| Status | frozen |
| Covers through | 2026-12-31 |
| Created at | 2026-12-31 |
| Created by | resolve-repository-state |

## Repository facts

| ID | Statement | Evidence | Status |
|---|---|---|---|
| F-01 | Package `pi-roam-nan-harness` v1.12.0 — ESM (`type: module`), license MIT; Pi Roam plugin id `gtrabanco.nan` v1.12.0, title "NaN provider", requires pi.transcript, pi.files, pi.sessions, pi.environments, pi.coding. | `package.json:2-4,46`; `plugin.json:3-7`; 2026-12-31 resolve-repository-state | frozen |
| F-02 | Toolchain: bun 1.5.x-canary runs the scripts; Node engines floor `>=26.15.1`; exact devDependency pins (`@biomejs/biome` 2.3.5, `@earendil-works/pi-roam` 1.12.0, `typescript` 7.1.1-rc, `@types/node` 22.19.19); peerDependency `@earendil-works/pi-roam` `^1.10.0`, the range the consumed `pi-provider-core` 1.12.2 is verified against (core peers on `^1.11.0`, so the range covers it); runtime dependencies `pi-provider-core` 1.12.2 + `typebox` 1.3.27 exact. | `package.json:44-47,34-38`; `node_modules/pi-provider-core/package.json` reports 1.12.2; 2026-12-31 resolve-repository-state | frozen |
| F-03 | Verification gate: `bun run check` = `bun run typecheck` (`bunx tsc -p .`) + `bun lint --max-warnings 0 .` + `pi-roam plugin check .`; `bun run test` = `test:unit` (`bun test --timeout 60000 ./test/*.test.ts`) then `test:page` (`PI_ROAM_BROWSER_TESTS=1 node --import @earendil-works/pi-roam/v1/testing/register --test 'test/*.test.tsx' 'test/full-page/*.test.ts'`); also `test:node`, `build`, `format`, `probe-prompt-cache`, `generate-catalog`, `changeset`, `release`, `postinstall`/`patch:bun-compat`. | `package.json:11-31`; 2026-12-31 resolve-repository-state | frozen |
| F-04 | Gate run on 2026-12-31 with the suites at the 1.12.2 pin: `bun scripts/local-gate.ts` → verdict pass, 2 of 2 steps; check step exit 0 (typecheck + lint, 57 files, + plugin check 0 findings); test step exit 0 — unit 67 pass · 1 skip · 0 fail (68 tests, 12 files), page 16 pass · 0 fail. | command `bun scripts/local-gate.ts --json <file>` → pass (2026-12-31, HEAD 515365d) | frozen |
| F-05 | Test layout: twelve unit suites under `test/` (catalog-111-flags, catalog-prompt-cache, catalog-rate-deltas, catalog-tooling, inline-media, media, nan-engine-seams, sanitizer-cache, server, usage-command, usage-migration, usage-timeout — all `*.test.ts`), one component page suite (`test/web-settings.test.tsx`) and one full-page suite (`test/full-page/usage-widget-persistence.test.ts` + its `.node.ts` fixture) as the repo's first `openPage` tier (unit 16); Bun preload `test/locks-polyfill.ts` via `bunfig.toml [test] preload`; node fallback route `bun run test:node`. | `ls test/` (2026-12-31); `package.json:22-23`; `bunfig.toml` | frozen |
| F-06 | Source layout: core modules in `src/` (fetch-models, nan-audio-runtime, nan-catalog.generated, nan-catalog-overrides, nan-catalog, nan-dedicated-endpoints, nan-engine, nan-images-data, nan-profile, nan-usage-data) and the three facets `src/server/` (audio, credentials, models-refresh, sign-in, usage), `src/worker/` (audio-tools, usage-prompt, usage-tool), `src/web/` (answer-foot, media, models-refreshed, tool-cards, usage.module.css, usage.tsx, web-plugin); root facet entries `plugin.ts`, `server.ts`, `worker.ts`, `web.tsx`, `contract.ts`, `nan-code.ts`, `messages.ts`. | `ls src/ src/server src/worker src/web` (2026-12-31) | frozen |
| F-07 | Docs substrate present: `AGENTS.md` (documentation map, project charter, commands, inviolable rules); `docs/ROADMAP.md` (features 01/02/3/13 `done`, fixes #15/#16/#17 `done · [PR] merged`, #21 `pending`, #16 row also settled); unit folders `docs/features/` (01, 02, 3, 13) and `docs/fix/` (_TEMPLATE, index README, 15, 16, 17, 21) each with SPEC + ledgers; `docs/workflow/` (11 files incl. FEATURE_MAP, VERIFICATION_CRITERIA, TEST_ECONOMY, BOUNDARY_ENFORCEMENT); `docs/LOGS.md`; `docs/pre-spec/` (4 files); `docs/passive/2026-12-30-local-install-cleanup.md`; `docs/architecture/` stubs per F-15. | `find docs -type f` listing (2026-12-31); `docs/ROADMAP.md:11-27` | frozen |
| F-08 | Git: branch `fix/18-local-install-cleanup` ahead of `origin/main` (7f1d5dd) with the unit-18 readback + the unit-21 bump stack at HEAD 515365d, pushed to `origin/fix/18-local-install-cleanup`; PR #23 carries it against `main`, MERGEABLE/CLEAN; remote `origin` = `git@github.com:gtrabanco/pi-roam-nan-harness.git`; history linear (no merges on the branch line). | `git status -sb`; `git log --oneline origin/main..HEAD` (2026-12-31); `gh pr view 23` → OPEN/MERGEABLE/CLEAN | frozen |
| F-09 | Working tree clean at HEAD 515365d on 2026-12-31 (the 2026-12-24 dirty-tree state and its Q-01 ownership question are resolved: everything landed through units 3/13/15/16/17/21 or the passives/readbacks). | `git status --porcelain` → empty (2026-12-31) | frozen |
| F-02a | Peer-compatibility law row in `AGENTS.md` (rewritten by unit 13, 2026-12-28): the published plugin keeps working against the declared peer range (`@earendil-works/pi-roam ^1.10.0`) — the pi-roam line the consumed `pi-provider-core` release is verified against; the former "N-1 minor of the Pi Roam peer" wording is retired with the pi-line version policy. The law row's cell still cites core 1.12.1 as the recorded pi-line context (1.12.2 keeps the same `^1.11.0` peer, so the range statement holds). | `AGENTS.md:150`; `node_modules/pi-provider-core/package.json` peerDependencies (1.12.2 → `^1.11.0`); 2026-12-31 resolve-repository-state | frozen |
| F-10 | CI and release: sole workflow `.github/workflows/publish.yml` is a manual `workflow_dispatch` publish pipeline (inputs version, version_mode, skip_changesets — the `pi_align`/`confirm_pi_align` inputs and the pi-line version policy retired 2026-12-28 with unit 13); `scripts/release.ts` takes `--auto`/`--breaking`/`--version` (no `--pi-align`); `.changesets/` holds `README.md` + three pending fragments (`2026-12-29-fix-c5ac9e2b`, `2026-12-30-fix-b56452b8`, `2026-12-31-fix-7fbeb1f4` — #16/#17 declared their fragments; #21's fragment records the engine bump); `bun run changeset` = `bun scripts/add-changeset.ts`; `bun run release` = `bun scripts/release.ts`. | `.github/workflows/publish.yml`; `scripts/release.ts`; `ls .changesets/` (2026-12-31); `package.json:27-28` | frozen |
| F-11 | Agentic-workflow config and hooks: `.pi/agentic-workflow.json5` sets `docRetention.mode` = `archive` and `gitIdentity` (`enforce: commit`; approved name "Gabriel Trabanco Llano", email `1969593+gtrabanco@users.noreply.github.com`, signing allowed); `.agentic-workflow/hooks/` holds secret-scan.sh + secret-scan.ts + secret-scan-allowlist.json, git-identity-check.sh, guard-command.sh, turn-contract.sh, index-sync.sh, fullauto-merge.sh, adapters/, tests/; `.agentic-workflow/path-policy.json` + `path-protection.md`; `.agentic-workflow/decisions/` (README.md, triage-route.json); `.gitattributes` arms 6 merge-driver classes. | `.pi/agentic-workflow.json5`; `.agentic-workflow/` listing (2026-12-31) | frozen |
| F-12 | Test-economy declaration (`test-economy@1`): gate command `bun run check && bun run test`; preferred runtime bun; fallback runtime node (`bun run test:node`); wall budget none; selective route map none; concurrency allowlist none; coverage baseline none; typecheck command `bun run typecheck`. | `docs/workflow/TEST_ECONOMY.md`; 2026-12-31 resolve-repository-state | frozen |
| F-13 | Node parity: the `pi-roam plugin check` gate step needs Node >= 26.15.1; the shell's default `node` is v26.13.0 while fnm's default is v26.15.1 (`~/.local/share/fnm/node-versions/v26.15.1/installation/bin/node`); the guide records prepending that bin to PATH before the gate. | `package.json` engines; `node --version` → v26.13.0; `AGENTS.md` gate-integrity floor (2026-12-31) | frozen |
| F-14 | Charter in `AGENTS.md` is filled (26 of 26 slots): ceremony profile block `ceremony-profile@1` declares docs-step paid, captures discarded, review-passes code,verify, publish-gate paid, test-policy paid; model capability unstamped; `Architectural boundaries` = `plugin facets → prose-only`; `Evidence driver` = `n/a: no artifact-capture driver declared`. | `AGENTS.md:32-87` (2026-12-31) | frozen |
| F-15 | `docs/architecture/ARCHITECTURE.md` is still the unfilled scaffold template (placeholder cells such as `<name>`, `<rule>`); `docs/architecture/ARCHITECTURAL_INVARIANTS.md` likewise carries only the template example block (no `AI-n` invariant declared). | `docs/architecture/ARCHITECTURE.md:3`; `docs/architecture/ARCHITECTURAL_INVARIANTS.md` (2026-12-31) | frozen |
| F-16 | README Development section records two standing testing rules: test code ≤ 15% of package source, suites cover ≥ 85% of meaningful paths, duplicates/do-nothing/irrelevant tests cut, no exceptions without a stated proven reason; the Development block names Bun as the dev runtime and Node ≥ 26.15.1 as the second runtime / plugin-check requirement. | `README.md` Development (2026-12-31) | frozen |

## Accepted decisions

| ID | Decision | Decided | Rationale | Evidence |
|---|---|---|---|---|
| D-01 | Every new feature/fix unit is named by its GitHub issue — folder `docs/features/<issue#>-<slug>/` or `docs/fix/<issue#>-<slug>/`, branch `feat-` or `fix-` prefixed `<issue#>-<slug>`, PR body `Closes #N`; legacy units 01 and 02 keep their numbering. | 2026-12-24 | owner instruction at bootstrap: no issue, no unit | `AGENTS.md` inviolable rules; `docs/ROADMAP.md` |
| D-02 | Bootstrap the agentic-workflow scaffold additively; declines recorded: Serena, journal fragment carrier (LOGS direct append kept), retrieval index hooks, permission layer, editor adapters, external skill discovery; docs site NOT-CONFIGURED. | 2026-12-24 | owner consent round at `/init-workspace` | `AGENTS.md:32-87,207-213`; `.pi/agentic-workflow.json5` |
| D-03 | Document retention = archive mode: `.agentic-workflow/archive/` is gitignored; closed relay packets settle there. | 2026-12-24 | owner consent; merged units' process artifacts settle into a gitignored archive | `.pi/agentic-workflow.json5`; `.gitignore` |
| D-04 | The `plugin facets` boundary is recorded `prose-only`; materializing an enforcement mechanism was declined. | 2026-12-24 | charter boundary answer + ARC-02 bank default | `AGENTS.md:77`; `docs/workflow/BOUNDARY_ENFORCEMENT.md:14` |
| D-05 | Ceremony profile `standard (lean)`: docs-step paid, test-policy paid, publish-gate paid, captures discarded, review passes `code,verify`. | 2026-12-24 | owner ceremony-profile choice at bootstrap | `AGENTS.md:42,44-52` |
| D-06 | Active objective: move every NaN provider concern onto pi-provider-core (first usage/models/tasks); next objective: npm publish readiness once ERNDL-1375 resolves. | 2026-12-24 | owner answer (OBJ-06) — the objective SHIPPED with unit 13's complete run (feature row `done`, core pinned, the 2026-12-31 bump refines it); the charter line update is a charter-writer decision, still owner-owned | `AGENTS.md:71`; `docs/ROADMAP.md:18` (13 `done`) |
| D-07 | Standing requirements for every unit: `bun run check` and `bun run test` green; consumer-visible surface changes add a changeset fragment. | 2026-12-24 | owner answer (OBJ-07) | `AGENTS.md:72` |
| D-08 | Docs language: every committed artifact in English regardless of conversation language. | 2026-12-24 | charter i18n slot | `AGENTS.md:62,155` |
| D-09 | Lower the `@earendil-works/pi-roam` peer range from `^1.11.0` to `^1.10.0`. | 2026-12-22 | changeset fragment 2026-12-22-lower-pi-roam-peer.md | `.changesets/2026-12-22-lower-pi-roam-peer.md:5` |
| D-10 | Package/plugin version held at 1.11.0 as the first published version. | 2026-12-22 | owner decision recorded in the relay close-out log entry | `docs/LOGS.md:46`; superseded in version-space (the stamp moved both to 1.12.0 — history row kept) |
| D-11 | Dev workflow migrated fully to Bun; Node kept as the second verification runtime and for the plugin-check Node floor; Bun compatibility patched by a `postinstall` script and a test preload. | 2026-12-23 | owner directive | `package.json:11-31`; `bunfig.toml` |
| D-12 | Testing rules in stone: test code ≤ 15% of package source, coverage ≥ 85% of meaningful paths, no duplicate/do-nothing/irrelevant tests, no exceptions without a stated proven reason. | 2026-12-23 | owner standing rule recorded verbatim in the README | `README.md` Development |

## Planned work

| ID | Work | Status | Evidence |
|---|---|---|---|
| P-01 | Publish-readiness of the npm source once ERNDL-1375 resolves (the active objective's successor — the adoption itself shipped; the charter line's update is owner-owned). | pending ERNDL-1375 | `docs/LOGS.md` active-objective lines; `.changesets/2026-12-31-fix-7fbeb1f4.md` |
| P-02 | Feature 13 `done`; fixes #15/#16/#17 `done · [PR] merged`; fix #21 `pending` on PR #23 awaiting the owner's merge (merging closes #18's readback PR line). | merge-bound | `docs/ROADMAP.md:11-27`; `docs/fix/README.md` |
| P-03 | Three changeset fragments (2026-12-29, 2026-12-30, 2026-12-31) await the next `bun run release` (the owner chooses the mode; default PATCH). | pending release | `ls .changesets/` (2026-12-31) |

Planned work is not implementation evidence.

## Documentation

| ID | Statement | Document evidence | Implementation evidence |
|---|---|---|---|
| DOC-01 | README Quick Start: install from git source `git:github.com/gtrabanco/pi-roam-nan-harness` (pin tag v1.11.0 still cited as an example pin); npm source refused until ERNDL-1375 resolves; the peer-range line cites the consumed core 1.12.2 release (2026-12-31). | `README.md:8-22`; `README.md:12` | `plugin.json`; no install test exists |
| DOC-02 | README "What it provides": chat models catalog, image models, dedicated GPU endpoints, audio tools (transcribe/speak/usage), inline media, usage widget + programmatic chip (the composer command opens the card page-side, zero rounds), defensive request chain, prompt cache, models refresh, provider attribution. | `README.md:36-44` | modules exist per F-06; suites per F-05 |
| DOC-03 | `docs/architecture/ARCHITECTURE.md` remains an unfilled scaffold stub; `docs/architecture/ARCHITECTURAL_INVARIANTS.md` declares no project invariant (template example only). | `docs/architecture/ARCHITECTURE.md:3-23`; `docs/architecture/ARCHITECTURAL_INVARIANTS.md:1-29` | none |
| DOC-04 | `docs/CAPABILITIES.md` inventories the roles and cross-cutting subsystem rows; `docs/workflow/FEATURE_MAP.md` lists the user-facing flows. | `docs/CAPABILITIES.md`; `docs/workflow/FEATURE_MAP.md` | evidence paths cited per row |
| DOC-05 | The journal carrier (`.agentic-workflow/journal/`) carries the session fragments; `docs/LOGS.md` is the human-readable append trail. | `.agentic-workflow/journal/` listing (2026-12-31) | fragments land per session close |

Documentation is not implementation evidence unless a Repository Fact cites
separate repository evidence.

## Open Questions

| ID | Question | Evidence | Owner |
|---|---|---|---|
| Q-02 | `docs/architecture/ARCHITECTURE.md` is still an unfilled template stub and `docs/architecture/ARCHITECTURAL_INVARIANTS.md` declares no invariant — fill them or record a decline? | `docs/architecture/ARCHITECTURE.md:3-23` | owner |
| Q-03 | No artifact-capture driver and no product-surface intent command are declared — acceptable for this project or declare a driver? | `AGENTS.md:81` | owner |
| Q-04 | The `plugin facets` boundary is `prose-only` with materialization declined — is a lint/dependency-analysis rule worth adding? | `AGENTS.md:77` | owner |

## Inference

| ID | Reasoning | Based on |
|---|---|---|
| I-01 | Q-01 (the 2026-12-24 dirty tree) is closed by history: every file it listed landed through units 3/13/15/16/17 or was committed as scaffold; the tree is clean at the 2026-12-31 observation. | F-08; F-09 |

Inference must never be promoted to a Repository Fact automatically.

## Contradictions

| ID | Frozen fact | New evidence | Reported by | Resolution |
|---|---|---|---|---|
| C-01 | F-02/F-10 (2026-12-24 seed): devDep kit 1.11.0, no runtime deps, publish workflow carries `pi_align`/`confirm_pi_align` | unit 13 P7 (2026-12-28): kit 1.12.0, core 1.12.1 + typebox exact pinned; publish inputs swept | 13-pi-provider-core-adoption / P7 | accepted 2026-12-28: F-02, F-02a, F-10 re-frozen; snapshot 2026-12-28-02 |
| C-02 | F-01/F-02/F-10 (2026-12-28-02): package 1.11.0, core 1.12.1, `.changesets/` README-only | unit 21 (2026-12-31, issue #21): pin 1.12.2 + lock record moved, plugin/package 1.12.0 stamped by the 1.12.0 release, three pending fragments, test/layout facts moved (12 unit files, the full-page tier, `test:page` over `test/*.test.tsx` + `test/full-page`), branch state (PR #23 stack) | 21-pin-bump-core-1-12-2 / close | accepted 2026-12-31: F-01, F-02, F-03, F-04, F-05, F-06, F-07, F-08, F-09, F-10, P-02, P-03 re-frozen against HEAD 515365d; snapshot 2026-12-31-01 |
| C-03 | D-06/P-01 (2026-12-24): the active objective reads as current | the adoption shipped (feature 13 row `done`; the 1.12.2 bump landed); the objective's successor (publish-readiness, ERNDL-1375) is the pending line | 21-pin-bump-core-1-12-2 / close (loop triage F-C) | needs-input: the charter line's rewrite is the charter writer's (owner decision) — the row stays dated as owner-gated until that decision lands |

Frozen: the 2026-12-28 resolve closed C-01; the 2026-12-31 resolve accepted
C-02 and re-froze the named rows against the tree at HEAD 515365d. C-03 is
recorded needs-input (owner).
Only `resolve-repository-state` resolves a contradiction and publishes the next
frozen snapshot.
