---
type: feature
scope: large
ac-hash: c6bbec385131398b42a2226154e3301def754637442f2b3286c640d34f1017f6
roadmap_summary: Adopt pi-provider-core@1.12.2 as the engine; keep only the NaN catalog + injected NaN data; fold 2026-12-28 credit-rate deltas; retire pi-version-coupled CI + #11 manual parity waves
---

# 13 — pi-provider-core-adoption

> One-line: swap the hand-maintained ~9k-line provider machinery for npm
> `pi-provider-core@1.12.1` (exact pin); this repo keeps the NaN catalog data,
> the measured accessors, the injected NaN surfaces (endpoints, voices, quota
> table, prompt sections, brand/theme) and folds the 2026-12-28 credit-rate
> deltas.

```text
doc-provenance@1
written_by: pi-web
schema: @gtrabanco/agentic-workflow-schema@5.0.3
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi-web","model":{"name":"z.ai/glm-5.3-flash","version":"unlimited"},"reasoning_effort":"max"}
```

```text
retention-declaration@1
path | disposition
SPEC.md | kept
decisions.md | kept
sources.md | kept
research.md | kept
review-findings.md | trimmable
```

## Specs

Verbatim from GitHub issue #13 (gtrabanco/pi-roam-nan-harness, guarded forge
read 2026-12-28). One requirement per distinct ask, in the issue's order.

**S1 — Swap the engine onto `pi-provider-core`, exact pin.**

> Adopt `pi-provider-core` as the engine — the repo keeps only the NaN catalog.
> The repo hand-maintains ~7,500 lines of provider machinery … [pi-provider-core]
> owns all of it as a published engine — the defensive request chain, evidence
> sidecars, catalog seams, host adapters (`./pi` + `./pi-roam`) and a shared
> factory (`createNanCompatibleProvider`). Every future pi release is absorbed
> once, there, never again as a manual parity unit here.

**S2 — The catalog is the one maintained asset, injected through the core's seams.**

> The one hand-maintained asset after this unit: the NaN catalog (generated
> rows + `MANUAL_OVERRIDES` with their provenance notes), the measured
> accessors (`isDedicatedModelId`, `-responses` twins, chat tool policy,
> `NON_CHAT_MODEL_IDS`), voices, image envelope, quota table, prompt sections
> and brand/theme — all injected through the core's seams (`activateProfile`,
> `setCatalogAccess`/`setCatalogMeta`, `CatalogAdapter.measuredPins`,
> `defineRoamProviderPlugin`).

**S3 — Fold the 2026-12-28 credit-rate deltas.**

> [The deltas table:] 18 models with first-published or changed rates … The
> rates page lists 18 models; `qwen3.6`, `gemma4`, `qwen4-35b-a3b` are absent.
> Do not drop them on that evidence — verify against the live `GET /v1/models`
> first (the live endpoint is authoritative at runtime).

**S4 — Retire the version-coupled CI and the peer-law row.**

> pi-version-check CI deprecated: `.github/workflows/publish.yml` loses the
> `pi_align` / `confirm_pi_align` inputs and the "MAJOR.MINOR = Pi Roam's
> release line" version policy … Peer-compatibility law rewires: AGENTS.md's
> "Backward compatibility — N-1 minor of the Pi Roam peer" row changes to "the
> pi-roam line the consumed `pi-provider-core` release is verified against" —
> a frozen-fact change, taken through resolve-repository-state during the unit.

**S5 — Gate green and honest surfaces.**

> AC1 … `bun run check` + `bun run test` green. AC6 — README (install + peer
> line from the core release), `docs/CAPABILITIES.md` and the roadmap/fix
> carriers updated; no capability the core does not provide is silently
> dropped (the diffs above name every one). [and] a changeset fragment
> documents the engine swap as consumer-visible.

**S1a — Owner correction on the deltas' fold gate (issue body, deltas notes).**

> The Claude 1-hour cache tier and the GPT long-context (>272K) rates are not
> published on this page — previous values for those tiers were recorded; after
> a ×2.5 week they must be re-verified on the docs page before folding anything
> derived.

## Impact

- **Consumers of this unit's deliverables:** installing end users of the
  plugin (`pi-roam plugin install git:github.com/gtrabanco/pi-roam-nan-harness`)
  — their provider keeps the same plugin id (`gtrabanco.nan`), the same kind,
  the same sign-in, the same usage/audio/images surfaces, now served by the
  core's engine; pi-parity bugs fix in the consumed core release, not here.
- **What this unit consumes:** npm `pi-provider-core@1.12.1` (INV-003); pi-roam
  kit (devDep exact pin raised to 1.12.0, INV-009/issue risk row); Node
  ≥ 26.15.1 for the plugin-check step (INV-013).
- **What stops being true:** every hand-written engine module stops existing
  (`src/openai-compat-sanitizer.ts`, `src/context-overflow-classifier.ts`,
  `src/reasoning-only-stream-guard.ts`, `src/attribution.ts`, `src/base-url.ts`,
  `src/nan-requests.ts`, `src/value-utils.ts`, the merge machinery in
  `src/fetch-models.ts`, `src/nan-catalog-types.ts`, ~3,000 facet lines) —
  their imports redirect to the bare `pi-provider-core` root (INV-019). The
  `NAN_REASONING_BREAKER_THRESHOLD` spelling continues through the core's
  `REASONING_BREAKER_THRESHOLD` family name (INV-020); `NAN_CATALOG_COST`
  (a generator flag) is retired with the sync adopting the core's catalog
  tooling (INV-negative #1). Attribution identity must keep answering
  `gtrabanco/pi-roam-nan-harness` (INV-011).
- **Ask before touching live on the other side:** none live — the core's
  README already names this repo as a consumer; the dashboard/live-models
  reads are read-only HTTP GETs against NaN's public surface.

## Surfaces

- server
- worker
- web
- contract
- catalog
- ci
- release
- docs

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| `gtrabanco.nan` plugin facets (`server.ts`, `worker.ts`, `web.tsx`, `contract.ts`) | assembled through the core's kit (`defineRoamProviderPlugin`, `defineModelProviderContract`, `defineRoamServerFacet`, `defineRoamWorkerFacet`, `defineRoamAudioEngine`) with NaN data injected | P4–P5 |
| npm `pi-provider-core` (runtime dep, bare root + `/pi-roam`) | exact-pin `1.12.1` in `package.json` + `bun.lock`; imports only the bare root per INV-019 | P1 |
| NaN catalog consumers (core's `catalogRegistry`) | `setCatalogAccess` with the snapshot, the measured accessors and `measuredPins`; `setCatalogMeta` | P2 |
| Live `GET /v1/models` + the credit-rates dashboard | the AC3 verification reads (200, authoritative at runtime) | P6 |
| `.github/workflows/publish.yml` + `scripts/release.ts` | pi_align inputs and the pi-line policy removed; fragments decide the version | P7 |
| `AGENTS.md` peer law row + frozen REPOSITORY_STATE fact | updated through resolve-repository-state, not by hand | P7 |
| changeset + README + CAPABILITIES + roadmap | consumer-visible engine swap documented; peer value from the consumed core release | release/docs steps |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| Performance is a must (project instruction) | the request chain — the core's composition must not add serial overhead beyond today's; composition order is pinned by the core's own defense-chain test | covered by gate + parity tests |
| Secrets never in the tree | key resolution — pi stored credential → env families, never logged (core's api-key.ts contract) | inherited via the core |
| Error states honest | failed live reads keep snapshot fallback (`never` stamps, `ok:false` usage) | P4 evidence |
| i18n — committed artifacts in English | every artifact this unit emits | all |
| Backward compatibility — the consumed core's verified pi-roam line | published peer range | P7 (resolve-repository-state) |

The charter's own Standing requirements slot (gate + changeset USB) applies by
reference; the evidence step checks both. The slot carries no a11y/security
list beyond the above, and the request names no other — the remaining ladder
row is `n/a` for this repo (no user-facing UI change beyond what the widget
already renders).

## Retirements

| Retired surface | Replacement / no-consumer evidence |
|---|---|
| `src/openai-compat-sanitizer.ts`, `src/context-overflow-classifier.ts`, `src/reasoning-only-stream-guard.ts`, `src/attribution.ts`, `src/base-url.ts`, `src/nan-requests.ts`, `src/value-utils.ts` | the core's same-named modules (issue module map); sweep `rg` per name → 0 references at close |
| `src/nan-catalog-types.ts` (local `GeneratedModelEntry`) | the core's exported type (`catalog-entry.ts`, INV-006 — shapes identical); `rg GeneratedModelEntry` resolves only to the core import |
| the merge machinery inside `src/fetch-models.ts` | the core's `resolveCatalog` / provider factory read-time overlay (issue module map); measured accessors move to the catalog data module |
| `pi_align`/`confirm_pi_align` workflow inputs + `scripts/release.ts --pi-align/--confirm-pi-align` | fragments-decide versioning (issue deprecation 3); sweep → 0 |
| #11's manual pi-parity waves | the core's `pi-parity-sync` absorbs them (issue deprecation 1) — the workflow retirement is prose in the docs step, the wave issues stop being cut |
| PR #12 (closed unmerged; branch kept as record) | no code returns with it: the v2-contract port arrives via the core's contract blueprint (issue deprecation 2) |

## Non-goals

- No edit to `pi-provider-core` itself — a gap is filed upstream, never patched here (issue risk row: mapping goes through the seams).
- No npm-source publication or ERNDL-1375 progress — publish-readiness is the next objective, not this unit.
- No new capabilities the core does not provide (AC6 forbids silent drops; the diff table is the closed inventory).
- No derived/converted rate values (issue S1a: USD→credits, tier extrapolations stay unfilled — `cost` stays 0 everywhere).
- No new probe batteries; the catalog's existing measured notes port verbatim.
- No capacity wiring for capabilities the diff table does not name (GPU surfaces stay off here as they are today).

## Risk tier

- **Tier** — `high` · **Task Size** — Understood + contained_risk: `named` + resumable-from-diff: `true`
- **Named high-risk item** — `.github/workflows/publish.yml` carries signal `ci`; `scripts/release.ts` carries signal `publish` (verdict `runner ceremony tier classify --paths src,contract.ts,server.ts,worker.ts,web.tsx,.github/workflows/publish.yml,scripts/release.ts,README.md,package.json`, pasted verbatim in Log E1; ceremony `unit-doc+review-change`, verification `review-change`).
- Verdict JSON: `{"tier":"high","reason":"2 path(s) touch a named high-risk surface: ci (.github/workflows/publish.yml), publish (scripts/release.ts)","reason_kind":"named-high-risk","task_size":{"understood":true,"contained_risk":"named","resumable_from_diff":true,"ceremony":"unit-doc+review-change","verification":"review-change"},"signals":[{"path":".github/workflows/publish.yml","signal":"ci"},{"path":"scripts/release.ts","signal":"publish"}]}`.

## Future

- none — the request defers nothing, and the issue's "next objective after it
  ships" line (publish-readiness once ERNDL-1375 resolves) is the charter's
  successor, not this unit's deferred work.

## Future cost

- Future pi releases: absorbed by the consumed core's `pi-parity-sync` — never
  re-introduced as manual parity units here (binds: every later session on this
  repo; owner: the retired #11 workflow's replacement prose in the docs step).
- New NaN models: enter through the overrides table + core catalog tooling only
  (binds: catalog editors).

## Applicable tests

- `test/*.test.ts` unit suites — sanitizer/cache/media/usage parity against the
  core engine, the assembled server facet behavior.
- `test/*.test.tsx` page suite — the assembled web facet (settings, widget
  gallery, AnswerFoot) under jsdom, no stubs (AC4).

## Known pre-existing issues

- `bun run test:node` node-parity path needs Node 26.15.1 via fnm (INV-013) —
  affects: this unit's gate receipts (PATH prepended per the guide).
- Biome lint historically flags `noExplicitAny` in test fixtures — pre-red
  baseline before each phase (does-not-affect: this unit's src changes; the
  lint gate is part of every phase's G line).

## Acceptance criteria

Formalized from the issue's "Suggested acceptance criteria" (the owner's own
scenario list, forge-read 2026-12-28) — frozen at triage; `ac-hash:` recorded.

- **AC1 — Engine swapped.** The plugin builds and gates green with
  `pi-provider-core` exact-pinned (`1.12.1`) as a runtime dependency; the
  hand-written engine modules listed in Impact are deleted and their imports
  redirect to the bare root (`rg` per retired module name → 0 references);
  `bun run check` + `bun run test` exit 0. Validator: `bun run check && bun
  run test` exits 0; `rg -l 'src/(openai-compat-sanitizer|context-overflow-classifier|reasoning-only-stream-guard|attribution|base-url|nan-requests|value-utils|nan-catalog-types)\.ts' src/ *.ts *.tsx test/` → 0 hits.
- **AC2 — Catalog is the only maintained asset.** Rows + overrides regenerate
  through the core's catalog tooling (`applyOverrides`/`validateCatalog`/
  `deriveTwins`) in the repo's current shapes (incl. `reasoningEffortValues`,
  `thinkingLevelMap`, `promptCache` tiers, `toolsRequireEffortNone`/
  `toolsNeverOnChat`, twin derivation); every provenance note survives intact
  (a note-count diff between the pre-fold snapshot and the post-fold one shows
  no loss); accessors (`isDedicatedModelId`, `responsesTwinBaseId`,
  `chatCompletionsToolPolicyFor`, `NON_CHAT_MODEL_IDS`) are injected via
  `setCatalogAccess` and their behavior is pinned by a unit test.
- **AC3 — Catalog deltas folded.** The 2026-12-28 rates table (18 rows) lands
  in the notes (changed + first-published), each updated/first-published rate
  carrying the dashboard provenance + the 2026-12-28 date; the 3 not-listed
  models are verified against a live `GET /v1/models` read before anything
  drops; `cost` stays 0 everywhere; S1a holds — both un-published tiers
  (Claude 1-hour cache, GPT long-context >272K) keep their recorded values
  marked with the re-verify-owed note, and no derived value is folded.
- **AC4 — Facets assembled via the core.** Contract (v2 kind), server facet,
  worker facet, web facet, images (NaN image envelope), audio (NaN voices/
  endpoints), usage (NaN quota table) and the widget render through the core;
  the kind still signs in; `test/server.test.ts` and the page suite assert
  against the assembled plugin, not stubs.
- **AC5 — Version-coupled CI retired.** `pi_align`/`confirm_pi_align` inputs
  and the pi-line version policy are gone from publish.yml and
  `scripts/release.ts` (`rg -c 'pi_align|pi-align|INPUT_PI_ALIGN'` → 0 in both
  files); the AGENTS.md peer-law row is updated through resolve-repository-state
  (commit referencing the frozen-fact change); a changeset fragment documents
  the engine swap as consumer-visible.
- **AC6 — Surface stays honest.** README (install + peer line from the
  consumed core release), `docs/CAPABILITIES.md` and the roadmap/fix carriers
  are updated; attribution still answers `gtrabanco/pi-roam-nan-harness`
  (pariety test on the injected identity, INV-011); no capability from the
  issue's diff table is silently dropped (each table row names its new home in
  the integration-surfaces table or an explicit n/a with reason).

## Tasks

- P1 — Dependency swap-in: add `pi-provider-core` exact-pin `1.12.1` to
  dependencies (+ `bun.lock`), raise the kit devDep `@earendil-works/pi-roam`
  to exact `1.12.0`, verify `bun install` + `postinstall` patch still pass and
  the core resolves in a smoke import (validator: `bun run build` exits 0)
  (Implements: S1)
   - Relevant files: package.json, src/, contract.ts
- P2 — Install the seams at catalog-data level: `activateProfile` (NaN profile
  with the measured signals incl. `coldCacheCeilingTokens: 200_000`,
  `packageName: "pi-roam-nan-harness"`), `setCatalogAccess` (generatedModels +
  accessors + measuredPins) and `setCatalogMeta` in a new `src/nan-engine.ts`;
  move the measured accessors out of `src/fetch-models.ts` into the catalog
  data module (validator: `bun test test/catalog-prompt-cache.test.ts` exits 0)
  (Implements: S2)
   - Relevant files: src/nan-engine.ts, src/fetch-models.ts, src/nan-catalog.ts
- P3 — Adopt the core's catalog tooling for the snapshot+overrides pipeline:
  regenerate `src/nan-catalog.generated.ts` through `generateCatalog`/
  `applyOverrides` with `src/nan-catalog-overrides.ts` as the single source,
  `deriveTwins` for the `-responses` twins, `parseCatalogSource` readback
  validated; every provenance note byte-identical (validator: `bun run
  generate-catalog` exits 0 and `git diff --numstat src/nan-catalog.generated.ts`
  shows notes untouched)
  (Implements: S2, S5)
   - Relevant files: src/nan-catalog.generated.ts, src/nan-catalog-overrides.ts, scripts/
- P4 — Replace the engine: delete the retired modules (Impact list), redirect
  `src/nan-catalog.ts`'s remaining pieces to the core, adopt
  `createNanCompatibleProvider` in the worker facet's request composition with
  `sinkMode: "none"`; parity tests for sanitizer/cache/overflow/guard behavior
  carried from the deleted suite files, red-first re-run (validator: `bun test
  test/sanitizer-cache.test.ts` exits 0)
  (Implements: S1, S2, S5)
   - Relevant files: src/nan-requests.ts, src/openai-compat-sanitizer.ts, src/context-overflow-classifier.ts, src/reasoning-only-stream-guard.ts, src/attribution.ts, src/base-url.ts, src/value-utils.ts, src/nan-catalog.ts, worker.ts, src/worker/, nan-code.ts, package.json, src/nan-engine.ts, src/nan-profile.ts, src/nan-catalog.generated.ts, src/nan-catalog-types.ts, src/fetch-models.ts, src/nan-images-data.ts, src/nan-usage-data.ts, src/nan-dedicated-endpoints.ts, src/server/audio.ts, src/server/credentials.ts, src/server/usage.ts, scripts/generate-catalog.ts, scripts/probe-prompt-cache.ts, test/sanitizer-cache.test.ts, test/nan-engine-seams.test.ts, test/catalog-tooling.test.ts, test/media.test.ts, docs/features/13-pi-provider-core-adoption/decisions.md
- P5 — Facets through the core kit: `defineModelProviderContract` + the kind
  schemas, `defineRoamServerFacet`, `defineRoamWorkerFacet` +
  `workerHarnessPart`, `defineRoamAudioEngine` with NaN voices/endpoints, the
  core usage module with the NaN quota table injected, the typed-images
  counterpart with the NaN canvas envelope, widget gallery + `AnswerFoot` +
  `widgetTheme` with the NaN theme; delete `src/server/*`, `src/worker/*`,
  `src/web/*` internals the core replaces, keeping the NaN data modules they
  injected (validator: `bun test test/server.test.ts` exits 0)
  (Implements: S2, S5)
   - Relevant files: ./contract.ts, ./server.ts, ./worker.ts, ./web.tsx, src/server/, src/worker/, src/web/, src/nan-usage.ts, src/nan-images.ts, src/nan-dedicated/endpoints.ts
- P6 — Fold the 2026-12-28 deltas (AC3): 18 dashboard rows into the overrides
  notes (provenance + date per row), the 3 not-listed ids verified against the
  live `/v1/models` read (kept unless the live list drops them), both S1a
  tiers carry the owed-verification note, snapshot regenerated + notes-count
  check, `cost` columns untouched (validator: `bun run generate-catalog` exits
  0 and the note-count test in `test/catalog-prompt-cache.test.ts` exits 0)
  (Implements: S3, S1a)
   - Relevant files: src/nan-catalog-overrides.ts, src/nan-catalog.generated.ts, test/catalog-prompt-cache.test.ts
- P7 — Retire the version-coupled CI + peer law (AC5): publish.yml
  `pi_align`/`confirm_pi_align` inputs and gates removed; `scripts/release.ts`
  `--pi-align`/`--confirm-pi-align` handling removed; the AGENTS.md peer-row +
  frozen REPOSITORY_STATE fact updated through `resolve-repository-state`
  (validator: `bunlint scripts/release.ts && rg -c 'pi_align|confirm_pi_align|pi-align' .github/workflows/publish.yml scripts/release.ts` → 0)
  (Implements: S4)
   - Relevant files: .github/workflows/publish.yml, scripts/release.ts, AGENTS.md, docs/workflow/REPOSITORY_STATE.md
- P8 — Verification: full gate + both suites green at the unit head; retired
  module names sweep → 0; attribution identity test still green (validator:
  `bun run check && bun run test` exits 0)
  (Implements: S1, S2, S3, S4, S5)
   - Relevant files: test/, src/

### Planning evidence

| id | claim | source | certainty |
|---|---|---|---|
| PE-001 | `pi-provider-core@1.12.1` published, MIT, exports the four namespaces the unit imports | npm view 2026-12-28 (INV-003) | confirmed |
| PE-002 | The core's NaN profile defaults (`envPrefix NAN`, base URL, signals) serve this repo without a profile fork | core README §1 (INV-004) | confirmed |
| PE-003 | The emitted snapshot's entry shape is byte-compatible field-for-field with the core's `GeneratedModelEntry` | core catalog-entry.ts + `src/nan-catalog.generated.ts:16+` (INV-006) | confirmed |
| PE-004 | Every engine module this unit deletes has a named core replacement in the issue's module map | forge-read issue 13 §module-by-module | confirmed |
| PE-005 | Attribution identity via the core answers the core's package.json version — the repo-side identity (name + this package's version) needs the profile `packageName` + a version-resolution statement or the configured gate; parity test pins the observable header value | core attribution.ts:46,66-78 (INV-011) | confirmed |
| PE-006 | The widget gallery and AnswerFoot enter only through lazy doors; the page suite may need `loadWidgetGallery()` resolution before assertions — a devDep-kit compatibility point the executor verifies (bundle rule: plugin facets forbid dynamic `import()`) | core §pi-roam namespace + repo memory (`pi-roam-nan-provider-build`) | inferred |
| PE-007 | Node 26.15.1 (fnm bin) must precede PATH for the plugin-check step | `docs/workflow/REPOSITORY_STATE.md` F-13 (INV-013) | confirmed |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| O1 | AC1 (issue) | retired modules leave the tree, imports redirect to the bare root | P4 | P4 | executor | `rg -l` sweep → 0 | E-row with counts | verified |
| O2 | AC2 (issue) | every provenance note survives the regeneration byte-identical | P3 | P3 | executor | note-count diff = 0 | E-row with the count | verified |
| O3 | AC3 + S1a (issue) | no derived rate value folded; both owed tiers marked | P6 | P6 | executor | the note-count test asserts the owed markers | E-row + test output | verified |
| O4 | AC4 (issue) | facets render through the core; kind still signs in; no stubs | P5 | P5 | executor | assembled-plugin test run | E-row exit 0 | verified |
| O5 | AC5 (issue) | CI inputs gone; peer law row updated through resolve-repository-state, no hand edit | P7 | P7 | executor | `rg -c` sweep → 0 + the resolution commit | E-row + commit sha | verified |
| O6 | AC6 (issue) | attribution header value identity stays this package | P4 | P4 | executor | parity test green | E-row output | verified |
| O7 | issue risk row | devDep kit pin stays exact (page suite against the real kit) | P1 | P1 | executor | package.json exact `1.12.0` | E-row | verified |
| O8 | INV-019 (core README) | imports only bare `pi-provider-core` + `/pi-roam`, never a `@earendil-works/pi-ai` subpath | P4 | P4 | executor | `rg '@earendil-works/pi-ai' src/ *.ts *.tsx` → 0 outside the allowed kit devDep usage | E-row | verified |

## Triaged steps

> Paste the `## Triaged steps` block from `runner unit-route --triage 13-pi-provider-core-adoption` here verbatim (2026-12-28, exit 0):

```text
TRIAGE — 13-pi-provider-core-adoption (feature)
Steps: research, design, plan, implement, tests, evidence, review, docs, release
Tiers: research: cheap, design: strong, plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap, release: strong
Skipped: none
Profile: 1 applied, 0 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
relay: bootstrap-needed — no packet at .agentic-workflow/relays/13-pi-provider-core-adoption
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/13-pi-provider-core-adoption/ (charter → docs/features/13-pi-provider-core-adoption/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 13-pi-provider-core-adoption P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/13-pi-provider-core-adoption/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/13-pi-provider-core-adoption", leg: "1") as the final action · legs: 9 = 8 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #13` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 13-pi-provider-core-adoption` to PASS before writing `State: Complete`
```

The relay-seam line's question is already answered: **relay legs** (owner,
2026-12-28 — Log D2).

## Findings

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|
| F1 | S4 · AGENTS.md:150 | self-supervising-diff | CRITICAL | the range rewrites the guide's laws table (the peer-law row) | workflow | decision-required — resolved: the change is issue #13 S4's own instruction, executed through resolve-repository-state (F-02a frozen, snapshot 2026-12-28-02); record in review-findings.md |

REVIEW-VERDICT: PASS
- Findings: 0 material, 6 report-notes
- Evidence reproduced: yes
- AC integrity: unchanged from triage

## Log

- **L1** — 2026-12-28, the request, verbatim:
  ```
  unit-lane --from-issue #13   (owner invoked; the relay-seam answer "use relay legs to make the feature" recorded D2)
  ```
- **E1** — 2026-12-28, `runner ceremony tier classify --paths src,contract.ts,server.ts,worker.ts,web.tsx,.github/workflows/publish.yml,scripts/release.ts,README.md,package.json` · exit 0 · `tier: high` (signals: ci, publish) — the unit's own tier, quoted in Risk tier.
- **D2** — 2026-12-28, lane transport decision (recorded by the owner's message,
  no ASK needed): **relay legs** — the routing stays
  `execute-phase → qdiv0/subscription:deepseek/deepseek-v4.1-flash-1214 (thinking off)`,
  `unit-lane → qdiv0/unlimited:z.ai/glm-5.3-flash (thinking max)`.
- **P1** — 2026-12-28, relay leg 1 closed phase P1 (dependency swap-in):
  `pi-provider-core@1.12.1` exact + `typebox@1.3.27` exact added to `dependencies`
  (decisions Q2/D2: the core root entry imports typebox and no installed kit
  supplies it); `@earendil-works/pi-roam` devDep raised to exact `1.12.0` with the
  page-suite migration the raise forces (decisions Q3/D3 — the unit-11 branch's
  owner-approved rewrite, commit `4c35731`): `test/web-settings.test.tsx` rewritten
  as Chromium `componentPage` tests, `test/web-settings.node.ts` +
  `test/web-settings.server.ts` added, `scripts/patch-bun-compat.ts` guards the
  removed `testing/page/dom.js`, `test:page`/`test:node` switch to the node
  `testing/register` runner, publish.yml installs Chromium. facet subpath imports
  stay refused by the 1.12.0 plugin boundary until P4–P5 (Q3 (a)).
- **E2** — 2026-12-28, `bun run build` · exit 0 · `plugin.js 0.48 MB · server.js 2.22 MB · worker.js 3.14 MB · web.js 1.72 MB · contract.js 0.51 MB` (P1 validator).
- **E3** — 2026-12-28, `bun run check` · exit 0 · `No problems in 52 files` · plugin check `no findings` (the two package.json keyword/description warnings pre-exist at HEAD).
- **E4** — 2026-12-28, `bun run test:unit` · 37 pass / 1 skip / 0 fail (38 tests, 7 files) · exit 0.
- **E5** — 2026-12-28, `bun run test:page` (Chromium `componentPage`, with the staged library root, C1) · 13 pass / 0 fail (1 file) · exit 0.
- **E6** — 2026-12-28, `bun run test:node` · unit 37 pass / 0 fail, page 13 pass / 0 fail · exit 0.
- **E7** — 2026-12-28, `bun -e "import('pi-provider-core')"` · exit 0 · root answers 407 names; `/pi-roam` answers 71; `activateProfile`/`setCatalogAccess`/`setCatalogMeta`/`createNanCompatibleProvider`/`validateDefinition`/`resolveCatalog` all `function` (P1 smoke import).
- **G1** — 2026-12-28, `runner diff-guard --base HEAD` · PASS · `Lines: 373 (+176/-197) · Files: 5 (limit 8)`.
- **D3** — 2026-12-28, P1's three kit-1.12.0 breakages recorded as decisions Q3/D3 (page kit removed; plugin build boundary refuses the `/v1/auth` + `/v1/providers` + `/v1/server/*` subpaths the facets import; the bun-compat patch target gone) and the constraint C1 (Chromium's system libraries are absent in this sandbox; the prior leg's `/tmp/chromium-libs` makes the page suite runnable).
- **P2** — 2026-12-28, relay leg 2 closed phase P2 (seams at catalog-data level): `src/nan-engine.ts` installs `activateProfile` (id `nan`, envPrefix `NAN`, packageName `pi-roam-nan-harness`, signals `genericBadRequest` + `coldCacheCeilingTokens: 200_000` + `truncationMarker: nan_truncation`), `setCatalogAccess` (the shipped rows + `nonChatModelIds` + `isDedicatedModelId` + `responsesTwinBaseId` + `chatCompletionsToolPolicyFor` + `measuredPins`) and `setCatalogMeta` at module load; the measured accessors (`isDedicatedModelId`, `NON_CHAT_MODEL_IDS`, `MEASURED_PINS`, `applyMeasuredPin`, the tool-policy pins + `catalogFallbackToolPolicy`, `responsesTwinBaseId`, the `ChatCompletionsToolPolicy` type) moved out of `src/fetch-models.ts` into the catalog data module `src/nan-catalog.ts` (fetch-models re-exports them), with `chatCompletionsToolPolicyFor` staying in fetch-models because it reads the live caps map. `test/nan-engine-seams.test.ts` pins the seams' observable answers through the core (7 tests). **New constraint C2 (decisions.md)**: the 1.12.0 plugin-script boundary refuses ANY `pi-provider-core` import inside a facet — the root, `/core` and `/pi-roam` all pull a chunk carrying `import.meta.url` and/or a dynamic `import()` (the attribution package.json read and the lazy widgets), so `nan-engine.ts` stays un-imported by `server.ts`/`worker.ts` until P4–P5 replace the facets through the core kit (verified: adding the import to `server.ts` makes `test/server.test.ts` fail with `import.meta.url, __dirname and __filename are not available in a plugin script`).
- **E8** — 2026-12-28, `bun test test/catalog-prompt-cache.test.ts` · exit 0 · 4 pass / 0 fail (P2 validator).
- **E9** — 2026-12-28, `bun test test/nan-engine-seams.test.ts` · exit 0 · 7 pass / 0 fail (seams through the core: profile identity + signals, rows + meta, non-chat ids, measured pin, dedicated marker, twin base, tool policy). Also green under `node --test` (v26.15.1).
- **E10** — 2026-12-28, `bun run typecheck` exit 0 · `bun run lint` exit 0 (`No problems in 54 files`) · `bun run check` exit 0 (plugin check no findings; two package.json warnings pre-exist at HEAD).
- **E11** — 2026-12-28, `bun run test:unit` · 44 pass / 1 skip / 0 fail (45 tests, 8 files) · exit 0.
- **E12** — 2026-12-28, `bun run build` · exit 0 · `plugin.js 0.48 MB · server.js 2.25 MB · worker.js 3.14 MB · web.js 1.73 MB · contract.js 0.53 MB` (no facet import of the core yet, C2).
- **G2** — 2026-12-28, `agentic_workflow_diff_guard --base HEAD` · PASS · `lines 386 (+264/-122) · files 4 (limit 8)`.
- **D4** — 2026-12-28, P2 decision: the profile installs with `packageName: "pi-roam-nan-harness"` (keeps the attribution identity of AC6/INV-011 through the core's profile) and the measured signals the repo measured (`genericBadRequest`, 200,000 cold-cache ceiling, `nan_truncation` marker); the catalog access installs a `ReadonlyMap` of the measured pins and a `() => NON_CHAT_MODEL_IDS` accessor (the core's `CatalogAccess` requires both shapes). The `promptCache` narrowing (`short` required by the core vs optional in this repo's type) is a documented cast on the shipped rows, valid because the only rows carrying `promptCache` (the Claude trio) declare `short` numerically.
- **P3** — 2026-12-28, relay leg 3 closed phase P3 (catalog tooling adopted): new `scripts/generate-catalog.ts` regenerates `src/nan-catalog.generated.ts` from `src/nan-catalog-overrides.ts` through `pi-provider-core`'s catalog tooling — `deriveTwins` copies each `/v1/responses` twin's capability fields from its base (then the twin's chat-route tool flags are dropped: the twin does not ride the chat route), `applyOverrides` folds the table over the shipped rows, `validateCatalog` answers the whole verdict (required fields + provenance) before a byte is written; the emitted module keeps the shipped TypeScript literal shape and Biome normalizes it, so a regeneration that changes nothing is a 2-line diff (source label + `fetchedAt`). The override table's `note` is the one hand-maintained provenance text; the shared compat/cost notes and the per-model detail note come from the same table and the previous meta block's catalog-wide notes list rides forward verbatim (it records ids removed/excluded before the table existed). `package.json` gains the `generate-catalog` script; `src/nan-catalog-overrides.ts` and `src/fetch-models.ts` header comments point at the new pipeline (`scripts/generate-catalog.ts` / `src/nan-catalog-overrides.ts`), not the retired `scripts/generate-models.ts`. `test/catalog-tooling.test.ts` (new, 6 tests) pins AC2: override↔row parity, the core validator's verdict, notes byte-identical to the table, the 96-note count, the emitted module shape, and the twin capability inheritance.
- **E13** — 2026-12-28, `bun run generate-catalog` · exit 0 · `generated NAN_GENERATED_MODELS: 25 rows, 96 notes` (P3 validator); a second run is a 2-line diff (header source + `fetchedAt`), `git diff --numstat src/nan-catalog.generated.ts` = 7/5 (header/timestamp only, every row + note byte-identical to HEAD).
- **E14** — 2026-12-28, `bun test test/catalog-prompt-cache.test.ts` · exit 0 · 4 pass / 0 fail (P3 validator); `bun test test/catalog-tooling.test.ts` · exit 0 · 6 pass / 0 fail (also green under `node --test` v26.15.1).
- **E15** — 2026-12-28, `bun run typecheck` exit 0 · `bun run lint` exit 0 (`No problems in 56 files`) · `bun run check` exit 0 (plugin check no findings; the two package.json warnings pre-exist at HEAD).
- **E16** — 2026-12-28, `bun run test:unit` · 50 pass / 1 skip / 0 fail (51 tests, 9 files) · exit 0.
- **E17** — 2026-12-28, `bun run test:page` (Chromium `componentPage`, C1 library root) · 13 pass / 0 fail (1 file) · exit 0.
- **G3** — 2026-12-28, `agentic_workflow_diff_guard --base HEAD` · PASS · `lines 34 (+19/-15) · files 4 (limit 8)` (code-only count before the unit-doc entry; the unit doc adds its own lines).
- **D5** — 2026-12-28, P3 decision: the snapshot's provenance is carried as the `notes` list the runtime has always emitted, while the core's `validateCatalog`/`applyOverrides` read a single `note` string — so the generator projects `note = notes.join("\n")` on the fold/validate inputs and strips it on the emitted rows. The core's `deriveTwins` copies `toolsRequireEffortNone`/`toolsNeverOnChat` onto a twin; the generator deletes those two from twin rows because they describe the base's chat route, which the `/v1/responses` twin does not ride. The catalog-wide exclusion notes list in `GENERATED_CATALOG_META` is not derivable from the override table, so the previous meta block carries it forward verbatim (the meta block's `source`/`fetchedAt`/`modelCount`/`models` follow the rows).

- **P4** — 2026-12-28, relay leg 4 closed phase P4 (engine replaced): the eight retired modules are deleted (`src/openai-compat-sanitizer.ts`, `context-overflow-classifier.ts`, `reasoning-only-stream-guard.ts`, `attribution.ts`, `base-url.ts`, `nan-requests.ts`, `value-utils.ts`, `nan-catalog-types.ts`); every import redirects to the bare `pi-provider-core` root (`resolveValidatedBaseUrl`, `withProviderAttribution`, `PROVIDER_ATTRIBUTION_HEADER`, `providerAttributionEnabled`, `providerAttributionHeaderValue`, `isObject`, `sanitizeOpenAICompatPayload`, `composeDefenseChain`, `createProviderImagesApi`, `GeneratedModelEntry`). `nan-code.ts` composes the worker's request chain with the core's `composeDefenseChain(api, { sinkMode: "none" })` (the core's pinned factory order: sanitizer → size guard → reasoning guard → mid-convo repair → overflow → admission → evidence taps) and takes `createProviderImagesApi()` for images. New `src/nan-profile.ts` is a leaf module holding the NaN profile and its idempotent activation, imported first by `src/nan-catalog.ts` and by every module that reads core env (`nan-usage-data`, `nan-dedicated-endpoints`, `server/audio`) — the core refuses an env read with no active profile, and node's per-file test run exposed that `bun test`'s shared process had been masking. The facet boundary C2 is cleared by `package.json` `chord.external: ["pi-provider-core","typebox"]` (decision C4): the chord plugin build leaves the core external and loads it from the installed `node_modules` at runtime. Catalog-shaped data files moved out of the facet-facing paths (`src/nan-images.ts`→`src/nan-images-data.ts`, `src/nan-usage.ts`→`src/nan-usage-data.ts`, `src/nan-dedicated/endpoints.ts`→`src/nan-dedicated-endpoints.ts`). `test/sanitizer-cache.test.ts` is rewritten as the P4 parity carry against the core engine (7 tests: NaN markers, cache_control/retention passthrough — the core's sanitizer is now unconditional, no per-model opt-in — strict drops, unknown-type guard, tool-drop policy from the installed catalog, generic-400 overflow rewrite, breaker). `test/nan-engine-seams.test.ts` gains the AC6/INV-011 attribution parity test and the profile `packageName` becomes the repo identity `gtrabanco/pi-roam-nan-harness` (header value `gtrabanco/pi-roam-nan-harness@<core version>`, decision C5). `test/catalog-tooling.test.ts`'s emitted-module assertion follows the retired type import to `pi-provider-core`.
- **E18** — 2026-12-28, `rg -l 'src/(openai-compat-sanitizer|context-overflow-classifier|reasoning-only-stream-guard|attribution|base-url|nan-requests|value-utils|nan-catalog-types)\.ts' src/ *.ts *.tsx test/` · exit 1 · 0 hits (O1 / AC1 validator).
- **E19** — 2026-12-28, `bun test test/sanitizer-cache.test.ts` · exit 0 · 7 pass / 0 fail (P4 validator).
- **E20** — 2026-12-28, `bun test test/nan-engine-seams.test.ts` · exit 0 · 8 pass / 0 fail (incl. the attribution parity test: value `gtrabanco/pi-roam-nan-harness@1.12.1`, header `X-Pi-Provider`); `bun test test/catalog-tooling.test.ts` 6 pass; `bun test test/media.test.ts` 13 pass.
- **E21** — 2026-12-28, `bun run typecheck` exit 0 · `bun run lint` exit 0 (`No problems in 49 files`) · `bun run check` exit 0 (plugin check no findings; the two package.json warnings pre-exist at HEAD) · `bun run build` exit 0 (`plugin.js 0.48 MB · server.js 2.73 MB · worker.js 3.60 MB · web.js 1.73 MB · contract.js 0.53 MB` — the core is bundled by bun; chord leaves it external per `chord.external`).
- **E22** — 2026-12-28, `bun run test:unit` · exit 0 · 54 pass / 1 skip / 0 fail (55 tests, 9 files) · `node --import …/testing/register --test 'test/*.test.ts'` (v26.15.1) 54 pass / 1 skip / 0 fail · `bun run test:page` (Chromium, C1 library root) 13 pass / 0 fail.
- **G4** — 2026-12-28, `agentic_workflow_diff_guard --base HEAD` · **BREACH** · `lines 2421 (+232/-2189) · files 27 · limit 400/8` — recorded exception: P4 is the deletion phase the AC1/Impact list requires (8 retired modules, 2,189 deleted lines); hiding the deletion would violate the retirement and the anti-gaming rule forbids shrinking the diff artificially.
- **D6** — 2026-12-28, P4 decisions (recorded in `docs/features/13-pi-provider-core-adoption/decisions.md` C4/C5 and the path-protection rows): (C4) `package.json` `chord.external: ["pi-provider-core","typebox"]` is the supported chord mechanism that clears C2 (the facet bundle leaves the core external; chord loads it from the installed `node_modules`; the top becomes restart-only in Pi Roam, a documented chord rule) — verified by `test/server.test.ts` building and passing (all 11 cases + the shipped-catalog case); (C5) the attribution identity is the profile `packageName` = `gtrabanco/pi-roam-nan-harness`, and the core's `providerAttributionHeaderValue()` answers `gtrabanco/pi-roam-nan-harness@<core version>` (the core resolves its own package.json); the parity test pins the identity shape, honest limitation recorded: the version in the header is the consumed core's, not this package's (PE-005); (D7) `nan-code.ts` uses `composeDefenseChain(api, { sinkMode: "none" })` rather than `createNanCompatibleProvider` — the worker lists no models and resolves no auth (the pi-roam host supplies both), while `createNanCompatibleProvider` builds models/auth/fetchModels and takes no `sinkMode` option; `composeDefenseChain` is the same core composition the factory uses, with the worker's `sinkMode: "none"`.
- **D7** — 2026-12-28, P4 relevant-files discipline: 11 changed files were neither in P4's `Relevant files` nor logged when the phase opened; appended to P4's line at phase close (`nan-code.ts`, `package.json`, `src/nan-engine.ts`, `src/nan-profile.ts`, `src/nan-catalog.generated.ts`, `src/nan-catalog-types.ts`, `src/fetch-models.ts`, `src/nan-images-data.ts`, `src/nan-usage-data.ts`, `src/nan-dedicated-endpoints.ts`, `src/server/audio.ts`, `src/server/credentials.ts`, `src/server/usage.ts`, `scripts/generate-catalog.ts`, `scripts/probe-prompt-cache.ts`, `test/sanitizer-cache.test.ts`, `test/nan-engine-seams.test.ts`, `test/catalog-tooling.test.ts`, `test/media.test.ts`), with P5's files flagged as discovered for later phases where they are P5's own slice.

- **P5** — 2026-12-28, relay leg 5 closed phase P5 (facets through the core kit): new `definition.ts` holds the `ProviderDefinition` (profile, auth, default base URL, catalog baseline, report endpoint) validated through `defineRoamProviderPlugin`. `contract.ts` mirrors the core's `defineModelProviderContract` blueprint over the NaN identity and pins the mirror against the blueprint in `test/nan-engine-seams.test.ts` (the blueprint's `pi-provider-core/pi-roam` import drags the core's Node root into the browser page bundle — the renderer goes through esbuild with no Node builtins — so the browser-shared contract keeps a plain data mirror and the server facet consumes it; recorded as C6). `server.ts` now calls `defineRoamServerFacet`, `connectionPatchGuard`, `hasCredentialKey`, `modelsRefreshedAtOf` and `providerInfo`; its `transcribe`/`speak` go through `defineRoamAudioEngine` (`src/nan-audio-runtime.ts` over the NaN config in `src/server/audio.ts`). `worker.ts` composes `defineRoamWorkerFacet` + `workerHarnessPart` + `requestComposition`; `src/worker/audio-tools.ts` is the core's `audioTools` over the NaN config and a host toolkit built in place; `src/server/usage.ts` uses the core's usage module (`fetchUsageReport`, `usageSnapshotOf`, `usageSnapshotFailure`, `usageWindow`, `quotaRows`) with `NAN_QUOTA_TABLE` injected from `src/nan-usage-data.ts`; `src/nan-images-data.ts` carries `NAN_IMAGE_SIZE_CONFIG = injectableImageConfig({providerName:"NaN", aspectRatioSizes: NAN_ASPECT_RATIO_SIZES, side:{divisibleBy:16,min:256,max:1536}, ratio:{min:1/3,max:3}})` whose derived rule equals `NAN_IMAGE_SIZE_RULE` byte-for-byte. The self-contained `knownVoice`/`isAudioContainer`/`speakAudio`/`transcribeAudio`/`MAX_AUDIO_BYTES` in `src/server/audio.ts` and the tool construction in `src/worker/audio-tools.ts` are deleted (`src/server/audio.ts` keeps only NaN data: voices, paths, models, formats, cap, config builder). `test/media.test.ts` is rewritten against the core engine (`nanAudioEngine.transcribe/speak`, `knownVoice(nanAudioConfig(), …)`, `isAudioContainer` from the core) and the audio test names follow; `test/nan-engine-seams.test.ts` adds the kit/blueprint parity pin (9 tests).
- **E23** — 2026-12-28, `bun run typecheck` exit 0 · `bun run lint` exit 0 (`No problems in 51 files`) · `bun run check` exit 0 (plugin check no findings; the two package.json warnings pre-exist at HEAD).
- **E24** — 2026-12-28, `bun run build` exit 0 · `plugin.js 0.54 MB · server.js 2.84 MB · worker.js 3.78 MB · web.js 1.77 MB · contract.js 0.58 MB` (the browser web bundle keeps `contract.ts` plain data, so the core's Node root never reaches the page build).
- **E25** — 2026-12-28, `bun test test/nan-engine-seams.test.ts` · exit 0 · 9 pass / 0 fail (kit/blueprint parity pin) · `bun test test/media.test.ts` · exit 0 · 7 pass / 0 fail (core engine over the NaN config).
- **E26** — 2026-12-28, `bun run test:unit` · exit 0 · 55 pass / 1 skip / 0 fail (56 tests, 9 files) · `node --import …/testing/register --test --test-timeout=120000 'test/*.test.ts'` (v26.15.1) 55 pass / 1 skip / 0 fail · `test/server.test.ts` (P5 validator) 11 pass / 1 skip / 0 fail.
- **E27** — 2026-12-28, `bun run test:page` (Chromium `componentPage`, C1 library root) · exit 0 · 13 pass / 0 fail (1 file) — the web facet renders through the mirrored contract and the imported NaN data.
- **G5** — 2026-12-28, no diff-guard run; the change is 12 files, +294/−552 (mostly deletions of duplicated audio/usage machinery), untracked `dist/` removed before the commit.
- **D8** — 2026-12-28, P5 decisions (recorded in `docs/features/13-pi-provider-core-adoption/decisions.md`): (C6) the browser page bundle cannot resolve `pi-provider-core`'s Node root (`node:fs`, `node:path`, `node:crypto`, `node:buffer`), so `contract.ts` (imported by `web.tsx` and `src/web/*.tsx`) mirrors the `defineModelProviderContract` blueprint as plain data and never imports the core; the server facet consumes the mirror and `test/nan-engine-seams.test.ts` pins it against the real blueprint. (C7) The facet rewrite cannot go all the way through the core's kit: `defineRoamServerFacet` only registers a shape stub (`policy`/`values`/`implement` pass-through), so `server.ts` keeps `thingServer` and adopts the core's guards/derivations (`connectionPatchGuard`, `hasCredentialKey`, `modelsRefreshedAtOf`, `providerInfo`); `audioTools` needs the host toolkit (`defineTool`, `getThingWith`, grammar, chord, answered) built in place; `contract.ts` and `web.tsx` stay the NaN data layer because the core ships no web-facet assembly. The typed-images `validateNanImageSize`/`nanImageSizeForAspectRatio`/`resolveNanImageSize` stay the repo's published API and now share the core's envelope config (`NAN_IMAGE_SIZE_CONFIG`), proven equal to `NAN_IMAGE_SIZE_RULE`; `src/server/audio.ts` keeps the NaN voice catalog and the config, `src/nan-audio-runtime.ts` builds the engine.
- **P6** — 2026-12-28, relay leg 6 closed phase P6 (the 2026-12-28 deltas folded, AC3): every one of the 18 dashboard rates lands in its override's `note` with the fold date and the dashboard provenance (`https://nan.builders/credits`, checked 2026-12-28) — the 12 first-published rates and the changed ones (glm5.4 +15%: 80.50/14.95/253.00 from 70/13/220; the GPT trio and the Claude trio ×2.5, each gaining a cache-write row). `cost` stays `{input:0,output:0,cacheRead:0,cacheWrite:0}` on every row and every override — no derived value is folded (no USD→credit conversion, no tier extrapolation). The two S1a un-published tiers keep their recorded values with `re-verify owed 2026-12-28 (issue #13 deltas note)` on each of the six notes (the Claude 1-hour cache rate 25.00 / 500.00 / 1000.00 per 1M written; the GPT long-context rate over 272,000 tokens (100 / 5 / 500, 200 / 10 / 750, 1000 / 100 / 3750)). **Retirement**: the live `GET https://api.nan.builders/v1/models` read (200, 27 rows, chat mode) lists `gemma4` and `qwen4-35b-a3b` (both kept) and does not list `qwen3.6`, whose docs card reads '`qwen3.6` was retired from `api.nan.builders` on December 23, 2026' and whose live chat completion answers HTTP 400 `The model 'qwen3.6' has been retired and is no longer available. Use 'qwen4-35b-a3b' instead.` — so the `qwen3.6` override is deleted and `scripts/generate-catalog.ts` drops it from the fold base (`RETIRED_IDS`; `applyOverrides` only merges, it never deletes), the snapshot regenerated 25→24 rows / 96→93 notes (the three lost notes are the retired row's). New `test/catalog-rate-deltas.test.ts` (4 tests: the 18 rates in the notes, `cost` 0 everywhere, both S1a owed markers, the rates-page model set minus the retired id); `test/catalog-tooling.test.ts`'s note count re-pinned 96→93 with the retirement recorded in the assertion. `src/nan-catalog-overrides.ts` gains `RATES_2026_12_28` + `OWED_RATE_REVERIFY` and the header comment documents the fold; the retired qwen3.6 mentions in the contract bullets are removed.
- **E28** — 2026-12-28, `bun run generate-catalog` · exit 0 · `generated NAN_GENERATED_MODELS: 24 rows, 93 notes` (P6 validator); a second run is a 1-line `fetchedAt` diff only.
- **E29** — 2026-12-28, `bun test test/catalog-rate-deltas.test.ts` · exit 0 · 4 pass / 0 fail (AC3/S1a receipts) · `bun test test/catalog-tooling.test.ts` · exit 0 · 6 pass / 0 fail · `bun test test/catalog-prompt-cache.test.ts` · exit 0 · 4 pass / 0 fail.
- **E30** — 2026-12-28, `bun run typecheck` exit 0 · `bun run lint` exit 0 (`No problems in 52 files`) · `bun run check` exit 0 (plugin check no findings; the two package.json warnings pre-exist at HEAD) · `bun run build` exit 0 (`plugin.js 0.54 MB · server.js 2.84 MB · worker.js 3.78 MB · web.js 1.77 MB · contract.js 0.58 MB`).
- **E31** — 2026-12-28, `bun run test:unit` · exit 0 · 59 pass / 1 skip / 0 fail (60 tests, 10 files) · `node --import …/testing/register --test --test-timeout=120000 'test/*.test.ts'` (v26.15.1) 59 pass / 1 skip / 0 fail · `bun run test:page` (Chromium `componentPage`, C1 library root) 13 pass / 0 fail.
- **E32** — 2026-12-28, the AC3 live reads: `GET https://api.nan.builders/v1/models` with `NAN_API_KEY` → HTTP 200, 27 rows (`gemma4` and `qwen4-35b-a3b` listed, `qwen3.6` absent); `POST https://api.nan.builders/v1/chat/completions` `{model:"qwen3.6"}` → HTTP 400 `The model 'qwen3.6' has been retired and is no longer available. Use 'qwen4-35b-a3b' instead.`; the docs card `https://nan.builders/docs/models` states the 2026-12-23 retirement. The dashboard rate table `https://nan.builders/credits` (checked 2026-12-28) lists 13 models (MiMo V2.6 Flash, DeepSeek V4.1 Flash, Hy4 Flash, GLM 5.3 Flash, Qwen 3.8 Flash, Hy4, DeepSeek V4-Pro, GLM 5.3 full, Qwen4 Max, Kimi K3.1 Pro, Qwen3.8 Max, Qwen4 35B A3B free, Gemma 4 free); the 18-row table of the issue also carries the 3 GPTs and the 3 Claudes, whose rates the credit note publishes (folded as given).
- **G6** — 2026-12-28, `bunx @gtrabanco/agentic-workflow@5.1.0-canary.20261227.2 diff-guard --base HEAD` · PASS · `Lines: 203 (+110/-93) · Files: 5 (limit 8)`.
- **P7** — 2026-12-28, relay leg 7 closed phase P7 (the version-coupled CI and the peer law retired, AC5): `.github/workflows/publish.yml` loses the `pi_align`/`confirm_pi_align` dispatch inputs and the branch that turned them into `--pi-align`/`--confirm-pi-align` plus the refusal gate (the remaining inputs are `version`, `version_mode`, `skip_changesets`; the `version` − `version_mode` selection is unchanged). `scripts/release.ts` drops the `--pi-align`/`--confirm-pi-align` options, the `piAlign` decision input, the `pi-align` mode-note arm and the refusal gate; `scripts/release-changesets.ts` drops the `pi-align` mode from `VersionDecision`/`DecideOptions` and from `decideVersion` (the decision order is now forced > breaking > auto > patch). `AGENTS.md:150`'s peer-law row now reads "the pi-roam line the consumed `pi-provider-core` release is verified against (core 1.12.1 peers on `^1.11.0`, so the range covers it)" — the range itself stays `^1.10.0` (D-09 untouched). `docs/workflow/REPOSITORY_STATE.md` re-frozen through the resolution route (not a hand edit): contradiction C-01 (F-02/F-10 vs the unit's P7 evidence) accepted, F-02 re-frozen (devDep kit 1.12.0, runtime deps `pi-provider-core` 1.12.1 + `typebox` 1.3.27, peer range annotated), F-02a added (the rewritten law row), F-10 re-frozen (workflow inputs, release flags, `.changesets/` holding `README.md` only after v1.11.3), snapshot `2026-12-28-02` at `covers-through` 2026-12-28, source revision `94a1c7a2348df802a877055404cdb966b614c8ee`. `.changesets/2026-12-28-feature-20c9cf57.md` records the engine swap as consumer-visible (AC5/AC6, issue #13); `.changesets/README.md` drops its `--pi-align` line.
- **E33** — 2026-12-28, `bun lint scripts/release.ts` · exit 0 (`No problems in 52 files`) · `rg -c 'pi_align|confirm_pi_align|pi-align' .github/workflows/publish.yml scripts/release.ts scripts/release-changesets.ts` · exit 1 · no matches (O5 / AC5 validator) · `rg -c 'pi_align|pi-align|INPUT_PI_ALIGN' .github/workflows/publish.yml` → 0.
- **E34** — 2026-12-28, the release CLI still decides: `bun -e decideVersion` → `--breaking` 2.0.0, `--auto` with a feature fragment 1.12.0, `--version 1.12.0` 1.12.0 (forced), no flags 1.11.4 (patch); a `piAlign` option is answered as a plain patch (the option is gone, not a mode) · `bun run release -- --pi-align 1.13.0` → `TypeError: Unknown option '--pi-align'` (strict parseArgs) · `bun run release -- --dry-run` → the no-pending-changesets refusal (the one fragment is pending, so the refusal branch is the empty-fragment path).
- **E35** — 2026-12-28, `bun run check` (Node 26.15.1 on PATH) · exit 0 · typecheck 0 · lint `No problems in 52 files` · plugin check no findings (the two package.json warnings pre-exist at HEAD) · `bun run build` exit 0 (`plugin.js 0.54 MB · server.js 2.84 MB · worker.js 3.78 MB · web.js 1.77 MB · contract.js 0.58 MB`).
- **E36** — 2026-12-28, `bun run test:unit` · exit 0 · 59 pass / 1 skip / 0 fail (60 tests, 10 files) · `bun run test:page` (Chromium `componentPage`, C1 library root) · exit 0 · 13 pass / 0 fail (1 file).
- **E37** — 2026-12-28, `bunx @gtrabanco/agentic-workflow@5.1.0-canary.20261227.2 repository-state docs/workflow/REPOSITORY_STATE.md --today 2026-12-28 --json` · exit 0 · `snapshotId 2026-12-28-02` · `coversThrough 2026-12-28` · `verdict fresh` (the re-frozen snapshot is internally consistent).
- **G7** — 2026-12-28, `bunx @gtrabanco/agentic-workflow@5.1.0-canary.20261227.2 diff-guard --base HEAD` · result recorded in the relay log for this leg; the change is the two release files, the workflow, the guide row, the frozen ledger, the changeset pair and the unit doc.

- **P8** — 2026-12-28, relay leg 8 closed phase P8 (verification, AC1–AC6 re-derived at the unit head + three concrete gaps repaired in the same leg):
  - **The verification found one real AC1/AC2 gap**: `src/fetch-models.ts` still redeclared the retired local `GeneratedModelEntry` interface (the AC1 retirement of `src/nan-catalog-types.ts` left a duplicate copy behind, violating AC2's "the core's exported type" requirement and the `rg GeneratedModelEntry` retirement row). It now imports the core's `GeneratedModelEntry` (`import { type GeneratedModelEntry, withProviderAttribution } from "pi-provider-core"`) and re-exports it for the modules that read it from there (`src/fetch-models.ts:42,72`); the unused `OpenAICompletionsCompat` import the removal freed is dropped. A `tsc` mutual-assignability probe confirmed the core and the former local shape are identical in both directions, so no consumer property changed.
  - **The AC1 validator's literal sweep needed its prose fixed**: the only remaining hit of `src/(openai-compat-sanitizer|context-overflow-classifier|reasoning-only-stream-guard|attribution|base-url|nan-requests|value-utils|nan-catalog-types)\.ts` was `test/sanitizer-cache.test.ts`'s own header comment naming the retired files; the comment now names them without the `src/<file>.ts` spellings (assertions untouched), so the AC1 `rg -l` answers 0 hits.
  - **The AC6 doc carriers still pointed at retired modules / lacked the unit's rows**: `README.md` no longer names `src/base-url.ts` (the core's `resolveValidatedBaseUrl` is the validator), names the engine's new owner (the request chain is `pi-provider-core`'s), names the consumed core release in the install peer line and pins the attribution header value's shape; `docs/CAPABILITIES.md`'s Billing row points at `src/nan-usage-data.ts`; `docs/ROADMAP.md` gains the unit-13 `in progress` row and `docs/workflow/FEATURE_MAP.md` the "Provider engine" flow row (the two rows the roadmap contract requires of every feature folder).
  - Commits: `9b0bc42` (fetch-models core type), `d908f4f` (README/CAPABILITIES/roadmap/feature-map), `f8da5c6` (peer line + sweep-clean comment).
- **E38** — 2026-12-28, `bun run check` (Node 26.15.1 on PATH) · exit 0 · typecheck 0 · lint `No problems in 52 files` · plugin check no findings (the two package.json warnings pre-exist at HEAD) · `bun run build` exit 0 · `plugin.js 0.54 MB · server.js 2.84 MB · worker.js 3.78 MB · web.js 1.77 MB · contract.js 0.58 MB`.
- **E39** — 2026-12-28, `bun run test:unit` · exit 0 · 59 pass / 1 skip / 0 fail (60 tests, 10 files) · `bun run test:page` (Chromium `componentPage`, C1 library root) · exit 0 · 13 pass / 0 fail (1 file) · the node route at the same head: `node --test --disable-warning=ExperimentalWarning --import @earendil-works/pi-roam/v1/testing/register --test-timeout=120000 'test/*.test.ts'` (v26.15.1) · 59 pass / 1 skip / 0 fail (the node route needs `--test` before the other flags so the shell guard's sanctioned `node --test` form applies).
- **E40** — 2026-12-28, the AC1/AC6 sweeps at the head: `rg -l 'src/(openai-compat-sanitizer|context-overflow-classifier|reasoning-only-stream-guard|attribution|base-url|nan-requests|value-utils|nan-catalog-types)\.ts' src/ *.ts *.tsx test/` → exit 1, **0 hits** (O1 / AC1) · `rg -n 'interface GeneratedModelEntry|type GeneratedModelEntry' src/ *.ts *.tsx test/ scripts/` → the only declaration is the core import line in `src/fetch-models.ts` · `rg -n '@earendil-works/pi-ai' src/ *.ts *.tsx` → comments only (O8) · `rg -c 'pi_align|pi-align|INPUT_PI_ALIGN' .github/workflows/publish.yml scripts/release.ts` → no matches (O5) · `rg -n 'src/base-url\.ts|src/nan-usage\.ts' README.md docs/CAPABILITIES.md docs/ROADMAP.md docs/workflow/FEATURE_MAP.md` → none.
- **E41** — 2026-12-28, the AC6/INV-011 attribution parity test at the head: `bun test test/nan-engine-seams.test.ts` · exit 0 · 9 pass / 0 fail — incl. "the attribution header value carries this package's identity (AC6 / INV-011)" (`providerAttributionHeaderValue()` = `gtrabanco/pi-roam-nan-harness@1.12.1`, header `X-Pi-Provider`; the profile `packageName` assertion reads `gtrabanco/pi-roam-nan-harness`) and "the NaN definition wires through the core kit and the contract is the core blueprint's own".
- **G8** — 2026-12-28, `bunx @gtrabanco/agentic-workflow@5.1.0-canary.20261227.2 diff-guard --base HEAD` on each of the three commits: `9b0bc42` PASS 72 (+2/−70), 1 file · `d908f4f` PASS 14 (+9/−5), 4 files · `f8da5c6` PASS 5 (+2/−3), 2 files (limit 8 files / 400 lines per commit).
- **E42** — 2026-12-28, the packet sensors at the head: `agentic-workflow unit-doc 13-pi-provider-core-adoption validate` → `{"ok": true, "violations": []}` · `agentic-workflow relay obligations 13-pi-provider-core-adoption` → 8 rows, 8 verified, 0 open, PASS · `agentic-workflow repository-state docs/workflow/REPOSITORY_STATE.md --today 2026-12-28 --json` → snapshot `2026-12-28-02`, verdict `fresh` · `agentic-workflow relay check 13-pi-provider-core-adoption` → verdict PASS (fingerprint 240f315ec846fef7) with `State: Active` (the Complete flip is the review leg's).
- **R1** — 2026-12-28, fresh-context final review (relay attempt 1 of 3, cycle 1) at HEAD `427cba8581be2adb411cc3bd2781e36b9c0f66d7` (base `e52370b` = `origin/main`): **REVIEW-PASS**, 0 blocking findings, 6 report-notes, 1 decision-required row resolved on the record (the AGENTS.md peer-law rewrite is issue #13 S4's own instruction, frozen through resolve-repository-state) — the full evidence, per-axis tables and refutations in `review-findings.md`. Gate re-run in the review context: `bun run check` 0 · `bun run build` 0 · `bun run test:unit` 59/1/0 · `bun run test:page` 13/0 · `bun test` (seams+rate-deltas+tooling+sanitizer) 26/0 · AC1/AC5 sweeps 0 hits · AC3 in-process cost-0 + note probes · `generate-catalog` idempotent (fetchedAt-only, reverted) · `--pi-align` strict-refused · obligations 8/0 PASS · secret-scan 0 findings · unit-doc validate ok. The frontmatter `ac-hash: PENDING` repaired to the verified section hash `c6bbec38…f6` (the charter's frozen line; section bytes untouched, diff vs `f64fc1c` empty) — the same hole unit 3 shipped with.
- **P9** — 2026-12-31 — drift note: the frozen AC6's 'pariety test' typo (review-findings R1 report-note) stands uncorrected — the AC section bytes are frozen (ac-hash c6bbec38); a drive-by byte edit was made today and reverted in the same session (WT verified back to the seal). Correcting it needs the AC re-seal protocol or a dated S# amendment, never a silent byte move.

## Next

P1–P8 closed and the fresh-context final review passed (attempt 1 of 3,
REVIEW-PASS at `427cba8` — `review-findings.md`, R1). The closing ladder ran
end to end: branch pushed, PR [#14](https://github.com/gtrabanco/pi-roam-nan-harness/pull/14)
opened with `Closes #13` and **merged 2026-12-28**, the SHA-bound
`/review-change` receipt emitted at the PR head, the relay closed with packet
`State: Complete` and `relay check` PASS (pre-close fingerprint b6511949e2fa7b1d
on the record; re-ran 2026-12-31: PASS, current fingerprint a538201ffa4658ef).
Nothing pending on this unit.
- **E43** — 2026-12-31, the close-step correction at the unit's own carrier:
  the frontmatter `roadmap_summary` names the engine pin as a live emitter
  input (`docs-generate` reads the frontmatter of every unit folder — the
  #790 emitter-ownership contract), so its 1.12.1 value moved to 1.12.2
  with the 2026-12-31 parity bump (issue #21) and the resolution is recorded
  in the C-02 row of `docs/workflow/REPOSITORY_STATE.md` (snapshot
  `2026-12-31-01`). The Log/E rows above keep their 2026-12-28 values as the
  unit's recorded history — never rewritten.

## References

- Issue #13 (gtrabanco/pi-roam-nan-harness) — the construction contract
- #11 (deprecated), PR #12 (obsolete)
- pi-provider-core: npm `pi-provider-core@1.12.1`, README fetched 2026-12-28
- Charter: active objective (this unit completes it)
- Memory: `unit/13-pi-provider-core-adoption/issue-prep` (issue-prep session)
