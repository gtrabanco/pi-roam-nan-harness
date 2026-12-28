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
> This replaces the 2026-12-24 bootstrap seed. Facts were verified against the
> working tree at HEAD `0f339a6` on 2026-12-24; the tree was dirty at
> observation (F-09, Q-01). Freshness inputs: `covers-through` 2026-12-24, every
> accepted decision dated on or before it.

## Snapshot

| Field | Value |
|---|---|
| Snapshot ID | 2026-12-28-02 |
| Source revision | 94a1c7a2348df802a877055404cdb966b614c8ee |
| Status | frozen |
| Covers through | 2026-12-28 |
| Created at | 2026-12-28 |
| Created by | resolve-repository-state |

## Repository facts

| ID | Statement | Evidence | Status |
|---|---|---|---|
| F-01 | Package `pi-roam-nan-harness` v1.11.0 — ESM (`type: module`), license MIT; Pi Roam plugin id `gtrabanco.nan` v1.11.0, title "NaN provider", requires pi.transcript, pi.files, pi.sessions, pi.environments, pi.coding. | `package.json:2-4,27`; `plugin.json:3-7` | frozen |
| F-02 | Toolchain: bun 1.5.0 runs the scripts; Node engines floor `>=26.15.1`; exact devDependency pins (`@biomejs/biome` 2.3.5, `@earendil-works/pi-roam` 1.12.0, `typescript` 7.1.1-rc, `@types/node` 22.19.19); peerDependency `@earendil-works/pi-roam` `^1.10.0`, the range the consumed `pi-provider-core` 1.12.1 is verified against (core peers on `^1.11.0`); runtime dependencies `pi-provider-core` 1.12.1 + `typebox` 1.3.27 exact. | `package.json:8-10,28-45`; `node_modules/pi-provider-core/package.json` peerDependencies; 2026-12-28 resolve-repository-state | frozen |
| F-03 | Verification gate: `bun run check` = `bun run typecheck` (`bunx tsc -p .`) + `bun lint --max-warnings 0 .` + `pi-roam plugin check .`; `bun run test` = `test:unit` (`bun test --timeout 60000 ./test/*.test.ts`) then `test:page` (`bun test --timeout 60000 ./test/*.test.tsx`); also `test:node`, `build`, `format`, `probe-prompt-cache`, `changeset`, `release`, `postinstall`/`patch:bun-compat`. | `package.json:11-25`; `AGENTS.md:103-111` | frozen |
| F-04 | Gate run on 2026-12-24 with fnm Node 26.15.1 prepended to PATH: `bun scripts/local-gate.ts --json <file>` → verdict pass, 2 of 2 steps; check step exit 0 (typecheck + lint + plugin check); test step exit 0 — unit 27 pass + 1 skipped of 28 ran, page 10 pass of 10 ran. | command `PATH=$HOME/.local/share/fnm/node-versions/v26.15.1/installation/bin:$PATH bun scripts/local-gate.ts --json <file>` → pass (2026-12-24) | frozen |
| F-05 | Test layout: five unit suites (`test/catalog-prompt-cache.test.ts`, `test/inline-media.test.ts`, `test/media.test.ts`, `test/sanitizer-cache.test.ts`, `test/server.test.ts`), one page suite (`test/web-settings.test.tsx`), Bun preload `test/locks-polyfill.ts` via `bunfig.toml [test] preload`; node fallback route `bun run test:node` (unit suite only). | `test/` listing (2026-12-24); `bunfig.toml:3-4`; `package.json:18-20` | frozen |
| F-06 | Source layout: core modules in `src/` (nan-catalog*.ts, nan-requests.ts, openai-compat-sanitizer.ts, reasoning-only-stream-guard.ts, context-overflow-classifier.ts, nan-usage.ts, nan-images.ts, nan-dedicated/endpoints.ts, fetch-models.ts, attribution.ts, base-url.ts, value-utils.ts) and the three facets `src/server/` (audio, credentials, sign-in, usage), `src/worker/` (audio-tools, usage-tool), `src/web/` (usage.tsx, usage.module.css, media.ts, tool-cards.tsx, answer-foot.tsx, web-plugin.ts); root facet entries `plugin.ts`, `server.ts`, `worker.ts`, `web.tsx`, `contract.ts`. | `find src -type f` listing (2026-12-24); root file listing | frozen |
| F-07 | Docs substrate present: `AGENTS.md` (documentation map, project charter, commands, inviolable rules); `docs/ROADMAP.md` (features 01 and 02 `done`; fixes table empty); `docs/features/01-nan-prompt-cache-compat/` (SPEC.md, decisions.md, review.md); `docs/features/02-nan-usage-widget/SPEC.md`; both `_TEMPLATE/SPEC.md`; `docs/fix/README.md`; `docs/architecture/ARCHITECTURE.md` and `ARCHITECTURAL_INVARIANTS.md`; `docs/CAPABILITIES.md`; `docs/workflow/` (10 files incl. FEATURE_MAP, VERIFICATION_CRITERIA, TEST_ECONOMY, BOUNDARY_ENFORCEMENT); `docs/LOGS.md`; `docs/pre-spec/2026-12-22-nan-prompt-cache-compat.md`. | `find docs -type f` listing (2026-12-24); `docs/ROADMAP.md:11-22` | frozen |
| F-08 | Git: branch `main` in sync with `origin/main` at HEAD `0f339a6` (2026-12-23 19:12:31 +0000, "docs(log): usage chip follow-up session log"); remote `origin` = `git@github.com:gtrabanco/pi-roam-nan-harness.git`. | `git status -sb`; `git log -3`; `git remote -v` (2026-12-24) | frozen |
| F-09 | Working tree dirty at HEAD `0f339a6` on 2026-12-24: 32 tracked files modified (incl. `contract.ts`, `package.json`, `server.ts`, `src/web/usage.tsx`, other src modules, tests, `README.md`, `biome.json`, `.gitignore`, `.github/workflows/publish.yml`), 1 deleted (`package-lock.json`), 23 untracked paths (bootstrap: `AGENTS.md`, `docs/*`, `.agentic-workflow/`, `.gitattributes`, `LICENSE`, `.github/` templates; plus `bunfig.toml`, `scripts/local-gate.ts`, `scripts/patch-bun-compat.ts`, `test/locks-polyfill.ts`). Modified source files carry mtime 2026-12-23 22:28; bootstrap files 2026-12-24 01:24-01:41. | `git status --porcelain` → 32 M, 1 D, 23 ?? (2026-12-24); file mtimes | frozen |
| F-02a | Peer-compatibility law row in `AGENTS.md` rewritten by unit 13 (2026-12-28): the published plugin keeps working against the declared peer range (`@earendil-works/pi-roam ^1.10.0`) — the pi-roam line the consumed `pi-provider-core` release is verified against; the former "N-1 minor of the Pi Roam peer" wording is retired with the pi-line version policy. | `AGENTS.md:150`; 2026-12-28 resolve-repository-state | frozen |
| F-10 | CI and release: sole workflow `.github/workflows/publish.yml` is a manual `workflow_dispatch` publish pipeline (inputs version, version_mode, skip_changesets — the `pi_align`/`confirm_pi_align` inputs and the pi-line version policy are retired 2026-12-28 with unit 13); `scripts/release.ts` takes `--auto`/`--breaking`/`--version` (no `--pi-align`); `.changesets/` holds `README.md` only after the v1.11.3 release; `bun run changeset` = `bun scripts/add-changeset.ts`; `bun run release` = `bun scripts/release.ts`. | `.github/workflows/publish.yml:1-30`; `scripts/release.ts:26-35`; `.changesets/` listing (2026-12-28); `package.json:22-23` | frozen |
| F-11 | Agentic-workflow config and hooks: `.pi/agentic-workflow.json5` sets `docRetention.mode` = `archive` and `gitIdentity` (`enforce: commit`; approved name "Gabriel Trabanco Llano", email `1969593+gtrabanco@users.noreply.github.com`, signing allowed); `.agentic-workflow/hooks/` holds secret-scan.sh + secret-scan.ts + secret-scan-allowlist.json, git-identity-check.sh, guard-command.sh, turn-contract.sh, index-sync.sh, fullauto-merge.sh, adapters/, tests/; `.agentic-workflow/path-policy.json` + `path-protection.md`; `.agentic-workflow/decisions/` (README.md, triage-route.json); `.gitattributes` arms 6 merge-driver classes (`docs-generated` + 5 `agentic-shared-*`). | `.pi/agentic-workflow.json5:1-13`; `.agentic-workflow/` listing; `.gitattributes:9,16-21` | frozen |
| F-12 | Test-economy declaration (`test-economy@1`): gate command `bun run check && bun run test`; preferred runtime bun; fallback runtime node (`bun run test:node`, unit suite only); wall budget none; selective route map none; concurrency allowlist none; coverage baseline none; typecheck command `bun run typecheck`. | `docs/workflow/TEST_ECONOMY.md:18-28` | frozen |
| F-13 | Node parity: the `pi-roam plugin check` gate step needs Node >= 26.15.1; the shell's default `node` is v26.13.0 while fnm's default is v26.15.1 (`~/.local/share/fnm/node-versions/v26.15.1/installation/bin/node`); the guide records prepending that bin to PATH before the gate. | `package.json:8-10`; `node --version` → v26.13.0; `AGENTS.md:119-122` | frozen |
| F-14 | Charter in `AGENTS.md` is filled (26 of 26 slots): ceremony profile block `ceremony-profile@1` declares docs-step paid, captures discarded, review-passes code,verify, publish-gate paid, test-policy paid; model capability unstamped; `Architectural boundaries` = `plugin facets → prose-only`; `Evidence driver` = `n/a: no artifact-capture driver declared`. | `AGENTS.md:32-87`; `AGENTS.md:44-52,77,81`; `charter state` → 26 filled (2026-12-24) | frozen |
| F-15 | `docs/architecture/ARCHITECTURE.md` is still the unfilled scaffold template (placeholder cells such as `<name>`, `<rule>`); `docs/architecture/ARCHITECTURAL_INVARIANTS.md` likewise carries only the template example block (no `AI-n` invariant declared). | `docs/architecture/ARCHITECTURE.md:3-23`; `docs/architecture/ARCHITECTURAL_INVARIANTS.md:1-29` | frozen |
| F-16 | README Development section (working tree) records two standing testing rules: test code ≤ 15% of package source (now ~9%), suites cover ≥ 85% of meaningful paths, duplicates/do-nothing/irrelevant tests cut, no exceptions without a stated proven reason; the Development block names Bun as the dev runtime and Node ≥ 26.15.1 as the second runtime / plugin-check requirement (`bun run check`, `bun run test`, `bun run test:node`, `bun run format`). | `README.md:61-75` | frozen |

## Accepted decisions

| ID | Decision | Decided | Rationale | Evidence |
|---|---|---|---|---|
| D-01 | Every new feature/fix unit is named by its GitHub issue — folder `docs/features/<issue#>-<slug>/` or `docs/fix/<issue#>-<slug>/`, branch `feat/<issue#>-<slug>/` or `fix/<issue#>-<slug>/`, PR body `Closes #N`; legacy units 01 and 02 keep their numbering. | 2026-12-24 | owner instruction at bootstrap: no issue, no unit | `AGENTS.md:149,176-197`; `docs/ROADMAP.md:7-9` |
| D-02 | Bootstrap the agentic-workflow scaffold additively around existing unit docs and LOGS; declines recorded: Serena, journal fragment carrier (LOGS direct append kept), retrieval index hooks, permission layer, editor adapters, external skill discovery; docs site NOT-CONFIGURED. | 2026-12-24 | owner consent round at `/init-workspace` | `AGENTS.md:32-87,207-213`; `.pi/agentic-workflow.json5`; `docs/workflow/BOUNDARY_ENFORCEMENT.md:14` |
| D-03 | Document retention = archive mode: `docRetention.mode` is `archive`; `.agentic-workflow/archive/` is gitignored; the closed relay packet 01 moved there. | 2026-12-24 | owner consent; merged units' process artifacts settle into a gitignored archive | `.pi/agentic-workflow.json5:2-4`; `.gitignore:19-21` |
| D-04 | The `plugin facets` boundary (server/worker/web facets over `src/` core) is recorded `prose-only`; materializing an enforcement mechanism was declined — no lint boundary rule exists in the stack. | 2026-12-24 | charter boundary answer + ARC-02 bank default | `AGENTS.md:77`; `docs/workflow/BOUNDARY_ENFORCEMENT.md:14` |
| D-05 | Ceremony profile `standard (lean)`: docs-step paid, test-policy paid, publish-gate paid, captures discarded, review passes `code,verify`. | 2026-12-24 | owner ceremony-profile choice at bootstrap | `AGENTS.md:42,44-52` |
| D-06 | Active objective: move every NaN provider concern onto pi-provider-core (first usage/models/tasks); next objective: npm publish readiness once ERNDL-1375 resolves. | 2026-12-24 | owner answer (OBJ-06) | `AGENTS.md:71` |
| D-07 | Standing requirements for every unit: `bun run check` and `bun run test` green; consumer-visible surface changes add a changeset fragment. | 2026-12-24 | owner answer (OBJ-07) | `AGENTS.md:72` |
| D-08 | Docs language: every committed artifact in English regardless of conversation language. | 2026-12-24 | charter i18n slot | `AGENTS.md:62,155` |
| D-09 | Lower the `@earendil-works/pi-roam` peer range from `^1.11.0` to `^1.10.0`. | 2026-12-22 | changeset fragment 2026-12-22-lower-pi-roam-peer.md | `.changesets/2026-12-22-lower-pi-roam-peer.md:5`; `package.json:37-39` |
| D-10 | Package/plugin version held at 1.11.0 as the first published version. | 2026-12-22 | owner decision recorded in the relay close-out log entry | `docs/LOGS.md:46` |
| D-11 | Dev workflow migrated fully to Bun (`bun fmt`/`lint`/`test`/`build`); Node kept only as a second verification runtime (`test:node`) and for the `pi-roam plugin check` Node floor; Bun compatibility patched by a `postinstall` script (`scripts/patch-bun-compat.ts`) and a test preload (`test/locks-polyfill.ts`). | 2026-12-23 | owner directive (Bun integrated everywhere, Node proves the second runtime) | `package.json:11-25`; `bunfig.toml:1-14`; `README.md:61-67` |
| D-12 | Testing rules in stone: test code ≤ 15% of package source, coverage ≥ 85% of meaningful paths, no duplicate/do-nothing/irrelevant tests, no exceptions without a stated proven reason. | 2026-12-23 | owner standing rule recorded verbatim in the README | `README.md:72-75` |

## Planned work

| ID | Work | Status | Evidence |
|---|---|---|---|
| P-01 | Move every NaN provider concern onto pi-provider-core (first: usage/models/tasks covered there); after it ships: publish-readiness of the npm source once ERNDL-1375 resolves. | active objective (charter) | `AGENTS.md:71` |
| P-02 | Feature roadmap: 01-nan-prompt-cache-compat and 02-nan-usage-widget are `done`; fixes table empty; no planned unit on record. | no planned units | `docs/ROADMAP.md:11-22` |
| P-03 | Five changeset fragments (2026-12-22 and 2026-12-23) await the next `bun run release`. | pending release | `.changesets/` listing; `package.json:23` |

Planned work is not implementation evidence.

## Documentation

| ID | Statement | Document evidence | Implementation evidence |
|---|---|---|---|
| DOC-01 | README Quick Start: install from git source `git:github.com/gtrabanco/pi-roam-nan-harness` (pin tag v1.11.0); npm source is refused until ERNDL-1375 resolves. | `README.md:8-22` | `plugin.json:2-7`; `package.json:2-3`; no install test exists |
| DOC-02 | README "What it provides": chat models catalog, image models (`flux-2-klein`, `qwen-image-2.1`), dedicated GPU endpoints, audio tools (transcribe/speak/usage), inline media, usage widget + programmatic chip, defensive request chain, prompt cache, provider attribution. | `README.md:31-42` | modules exist per F-06; suites per F-05; the audio tools have no suite |
| DOC-03 | `docs/architecture/ARCHITECTURE.md` is an unfilled scaffold stub (placeholders `<name>`, `<rule>`); `docs/architecture/ARCHITECTURAL_INVARIANTS.md` declares no project invariant (template example only). | `docs/architecture/ARCHITECTURE.md:3-23`; `docs/architecture/ARCHITECTURAL_INVARIANTS.md:1-29` | none — no implementation evidence claimed |
| DOC-04 | `docs/CAPABILITIES.md` inventories 2 roles (NaN subscriber, owner) and 13 cross-cutting subsystem rows; `docs/workflow/FEATURE_MAP.md` lists 8 user-facing flows. | `docs/CAPABILITIES.md`; `docs/workflow/FEATURE_MAP.md` | evidence paths cited per row; no implementation evidence claimed here |
| DOC-05 | `docs/LOGS.md` journal ends at 2026-12-23T17:55:00Z ("Nothing owed from this follow-up") and predates the uncommitted 2026-12-23 22:28 changes and the 2026-12-24 bootstrap. | `docs/LOGS.md` tail entry | `git log -1` = 0f339a6 (2026-12-23 19:12) |

Documentation is not implementation evidence unless a Repository Fact cites
separate repository evidence.

## Open Questions

| ID | Question | Evidence | Owner |
|---|---|---|---|
| Q-01 | Who owns the uncommitted working-tree changes at HEAD 0f339a6 — 32 modified tracked files (source + tests + config, mtime 2026-12-23 22:28), 1 deleted file, 23 untracked paths (2026-12-24 bootstrap + bunfig.toml, local-gate.ts, patch-bun-compat.ts, locks-polyfill.ts) — and under which GitHub issue should they be committed (the source/test changes match the Bun migration + testing-rules session of 2026-12-23 22:34, which has no `docs/LOGS.md` entry)? | `git status --porcelain` (2026-12-24); file mtimes; `README.md:72-75` | owner |
| Q-02 | `docs/architecture/ARCHITECTURE.md` is still an unfilled template stub and `docs/architecture/ARCHITECTURAL_INVARIANTS.md` declares no invariant — fill them (which pattern/invariant) or record a decline? | `docs/architecture/ARCHITECTURE.md:3-23`; `docs/architecture/ARCHITECTURAL_INVARIANTS.md:1-29` | owner |
| Q-03 | No artifact-capture driver and no product-surface intent command are declared (`Evidence driver: n/a:`), so any `artifact:` criterion fails closed `manual:` — acceptable for this project or declare a driver? | `AGENTS.md:81`; `docs/workflow/VERIFICATION_CRITERIA.md` | owner |
| Q-04 | The `plugin facets` boundary is `prose-only` with the materialization declined — is a lint/dependency-analysis rule worth adding (and flipping the slot to `machine: <mechanism>`)? | `AGENTS.md:77`; `docs/workflow/BOUNDARY_ENFORCEMENT.md:14` | owner |

## Inference

| ID | Reasoning | Based on |
|---|---|---|
| I-01 | The 2026-12-23 22:28 uncommitted changes are a Bun dev-workflow migration (`package.json` scripts now bun, `bunfig.toml`, `scripts/patch-bun-compat.ts`, `test/locks-polyfill.ts`) plus the README testing rules and usage-snapshot extensions (`contract.ts` gains `credits.modelLimits` and `byDay`; `src/web/usage.tsx` adapts); no `docs/LOGS.md` entry records them. | F-09; F-16; `git diff --stat`; `docs/LOGS.md` tail (ends 2026-12-23T17:55:00Z) |
| I-02 | The 2026-12-24 bootstrap was written on top of the pre-existing dirty tree; the scaffold files are not committed yet and the snapshot cites HEAD 0f339a6 while the tree carries both the bootstrap and prior uncommitted work. | F-08; F-09 |

Inference must never be promoted to a Repository Fact automatically.

## Contradictions

| ID | Frozen fact | New evidence | Reported by | Resolution |
|---|---|---|---|---|
| C-01 | F-02/F-10: devDep kit 1.11.0, no runtime deps, publish workflow carries `pi_align`/`confirm_pi_align` + the pi-line policy | unit 13 P7 (2026-12-28): `package.json` devDep `@earendil-works/pi-roam` 1.12.0, `pi-provider-core` 1.12.1 + `typebox` 1.3.27 dependencies; `.github/workflows/publish.yml` and `scripts/release.ts` swept of `pi_align`/`pi-align` (`rg -c` → 0); `AGENTS.md:150` rewritten | 13-pi-provider-core-adoption / P7 | accepted: facts F-02, F-02a, F-10 re-frozen 2026-12-28; snapshot 2026-12-28-02 |

None recorded: the 2026-12-28 resolve closed C-01 by re-freezing F-02, F-02a and F-10.
Only `resolve-repository-state` resolves a contradiction and publishes the next
frozen snapshot.
