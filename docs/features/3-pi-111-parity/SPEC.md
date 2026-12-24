---
type: feature
scope: medium
ac-hash: a16068411da40650a502d1d9ebc854be49628b6c23a6d9f4c5d1bd043bebcc7c
roadmap_summary: pi 1.11.0 parity adoption — port the measured promptCacheKeyMode trio and supportsMidConvoToolAdditions ids from pi-nan-provider, and wire the honest refreshModels/ModelsRefreshedAt with a Settings row
---

# 03 — pi-111-parity

> One-line: adopt the remaining pi-ai 1.11.0 waves by porting pi-nan-provider's on-record measurements (Claude trio
> `promptCacheKeyMode:"enabled"`, three `supportsMidConvoToolAdditions` ids) and wiring `refreshModels`/`ModelsRefreshedAt`
> honestly (live merge, fallback, timestamp) with a Settings "refreshed at" row.

```text
doc-provenance@1
written_by: pi-web
schema: @gtrabanco/agentic-workflow-schema@5.0.3
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi-web","model":{"name":"z.ai/glm-5.3-flash","version":"unlimited"},"reasoning_effort":"max"}
```

## Specs

Verbatim from GitHub issue #3 (gtrabanco/pi-roam-nan-harness, guarded forge read
2026-12-24). One requirement per distinct ask, in the issue's order.

**S1 — Adopt `promptCacheKeyMode` behind the measured probe gate.**

> 1. **Remaining 1.11.0 compat flags on the catalog** (follow-up of closed issue #1 …). The one candidate #1 queued
>    and the generated catalog now documents as unmeasured: `promptCacheKeyMode: "enabled"` — sends
>    `prompt_cache_key` alongside the control blocks. Needs the same measured probe gate as #1 (probe note with
>    URL+date before the override line lands in `src/nan-catalog-overrides.ts`); nothing lands unmeasured.

**S2 — Adopt `supportsMidConvoToolAdditions` behind the #58-style battery.**

> 2. **`supportsMidConvoToolAdditions`** — pi-ai 1.11.0's mid-conversation tool-history companion to the
> already-probed `supportsMidConvoSystemMessages` (#58 battery, on-record in the catalog notes). The roam worker
> composes client-side tools through the strict sanitizer chain, so measured ids would benefit from cheaper
> mid-conversation tool replay on the responses route. Gate: the #58-style battery per id, ownership of the
> probe budget first.

**S2a — The battery's evidence is pi-nan-provider's on-record probe (owner correction).**

> Q2 answer (custom): "Get it from pi-nan-provider" — the #58-bis battery was run there (owner-approved live probe
> 2026-12-22, notes carry the URL+date grammar); this unit ports the measured declarations, it does not re-run
> anything.

**S3 — Wire `ModelsRefreshedAt` so Settings shows when the live merge last ran.**

> 3. **pi-roam 1.11.0 `ModelInfo` refresh fields** (`ModelsRefreshedAt`): the server facet already reports catalog
> provenance; wire `ModelsRefreshedAt` into the kind's status row so the Settings surface can show when the live
> /v1/models merge last ran (pure server-side read, no wire change, no probe).

**S4 — Re-verify the versions right before applying, from the issue's checklist.**

> - [x] re-run the verification block above right before applying (re-verified 2026-12-22: still 1.11.0)

**S5 — Keep the gate green and the released surface changeset-fragmented.**

> - [ ] `npm run check` + `npm test` … with `src/` untouched after the next sdk bump
> - [ ] changeset via the repo's add-changeset script for the released surface

**S6 — Version decision follows pi-roam's release kind.**

> - [ ] version decision: pi-roam MINOR → plugin MINOR (done for 1.11.0), else PATCH (skip: package/plugin version
>       held at 1.11.0 by D-09/D-10 and this unit adds no pi release — no version change to decide)

**S7 — Nothing pending on the wire.**

> No request-payload changes pending: the queued items either add config-declared fields measured first (cache
> key), or are server-facet reads with no wire impact.

## Impact

Consumers: the Settings surface gains both the honest `modelsRefreshedAt` state
and a repo-side "refreshed at" row (S3 + D5) reading the same member; the
completions route emits `prompt_cache_key` for the trio (S1) — pi-ai sends it
whenever caching is active once `enabled` is declared
(`openai-completions.js:514-518`), and the harness sanitizer has no
`prompt_cache_key` strip, so no sanitizer change rides S1; the tool-replay path
keeps tool additions in place mid-conversation for the three measured ids (S2,
pi-ai gates `"additions"` on BOTH mid-convo flags —
`openai-completions.js:507-509`). Callers: `refreshModels` (server.ts:141) —
invoked by pi-roam's providers page via the contract member
(`contract.d.ts:296`) — changes from throw to run the live merge
(`listLiveModels` → `setLiveCapabilities`, fetch-models.ts:497,560) and stamp
`refreshed {at}`; on failure the snapshot fallback keeps `modelsRefreshedAt`
`never` (fetch-models.ts header contract). What stops being true: the kind's
`constant(NO_REFRESH)` (server.ts:125), the throw's `refreshUnsupported`
message id (messages.ts) — both replaced inside this unit, consumers named
above. Precedent: pi-nan-provider's sanitizer already lets `prompt_cache_key`
through, and its 2026-12-22 D1 probe recorded the gateway accepting the key
with cached_tokens reported — the same evidence this unit's notes cite. The
tree's uncommitted Bun-migration work (33 files, frozen F-09/D-11) lands first
as its own commit(s) (D4); unit 03's diff then reads clean on top.

## Surfaces

- nan-catalog (MANUAL_OVERRIDES + generated snapshot)
- server facet kind wiring (server.ts, messages.ts, src/fetch-models.ts)
- web facet Settings row (src/web/usage.tsx surface)
- unit tests (test/catalog-prompt-cache.test.ts, test/server.test.ts) +
  page tests (test/web-settings.test.tsx)

## Integration surfaces

| Surface or consumer                                 | Wiring this unit delivers                                                                                                                                                             | Status    |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| pi-roam providers page → `refreshModels` method     | implements the contract member (contract.d.ts:296): runs the live merge, stamps `refreshed {at}`, snapshot-fallback on failure                                                        | done — P3 |
| pi-roam providers page → `modelsRefreshedAt` member | replaces `constant(NO_REFRESH)` (server.ts:125) with the refresh state                                                                                                                | done — P3 |
| Settings surface "models refreshed at" row          | repo-side web-facet row reading the member (D5): `ModelsRefreshedRow` in `src/web/models-refreshed.tsx` (never / the time / hidden for `none`) + Refresh models under the Manage tick | done — P4 |
| pi-ai completions route → `prompt_cache_key`        | catalog declares `promptCacheKeyMode:"enabled"` on the trio, notes port pi-nan-provider's 2026-12-22 measurement (S1/S2a)                                                             | done — P2 |
| pi-ai tool replay (`transcriptTools "additions"`)   | catalog declares both mid-convo flags true on the three #58-bis-measured ids (S2/S2a)                                                                                                 | done — P2 |

## Non-functional requirements

| Requirement                     | Applies to           | Status                                                                                                   |
| ------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| Standing requirements (charter) | every surface        | `bun run check` + `bun run test` green before every commit; changeset for consumer-visible surfaces (P5) |
| security-by-default             | probe + key handling | no key ever lands in the tree; this unit runs no probe at all (D3)                                       |
| error states                    | refreshModels        | fetch failure → snapshot fallback, member stays `never` (fetch-models.ts header)                         |
| observability                   | refreshModels        | member state + Settings row are the observable                                                           |

## Retirements

None — the design states why nothing can be removed: both flags are additive
catalog compat; the refresh method is a replacement (throw → run-and-stamp)
whose superseded pieces (`NO_REFRESH` constant usage, `refreshUnsupported`
message) go with replace-implies-delete inside P3, counted by that task's
negative-capability pin.

## Non-goals

- No pi-ai/pi-coding-agent ExtensionAPI adoption (issue #3 §Not applicable).
- No `sessionAffinityFormat`/`sendSessionAffinityHeaders` or credit-balance
  mention (issue #3 §Adopt later — stays in `## Future`).
- No workaround deletion (issue #3 §Workarounds: none this wave).
- No live probe run: measurements port from pi-nan-provider (D3/S2a).
- No request-payload change beyond the config-declared fields (S7).

## Risk tier

- **Tier** — `standard` · **Task Size** — `understood + contained risk + resumable-from-diff`
- **Named high-risk item** — `none — not a high-tier unit`

> `risk-tier-verdict@1` verdict, `agentic-workflow ceremony tier classify`, 2026-12-24:
> tier `standard`, reason_kind `executable-content`, signals `[]`.

## Future

- [2026-12-24 · open] Credit-balance low-remaining mention (issue #3 §Adopt
  later): `UsageSnapshot` already carries `credits.remaining`; expose it under
  a threshold — product decision, not parity-blocking.
- [2026-12-24 · open] `sessionAffinityFormat` / `sendSessionAffinityHeaders`
  (issue #3 §Adopt later): sticky routing through the LiteLLM gateway; queued
  until the gateway's behavior is measured.
- [2026-12-24 · open] The remaining 22 chat ids stay `supportsMidConvoToolAdditions`-absent
  (unmeasured): a #58-bis battery run must precede any widening (S2's gate).

## Future cost

- The ported flags re-anchor the trio's cache notes and the three ids' tool
  notes — future cache/tool work reads those note blocks first.
- The Settings "refreshed at" row (D5) becomes part of the Settings surface
  any later Settings change must keep current.
- `refreshModels`' live merge means the gateway's live rows now flow into the
  tool-policy/limits paths at refresh time — future catalog edits must keep
  the snapshot/overlay merge coherent with what refresh stamps.

## Applicable tests

Unit: catalog-shape tests (exact flag set declared/absent), refresh-wiring
tests (run-and-stamp, fallback). Page: the Settings row (P4). Probe-script
edição: none this unit (D3 — no probe arm work).

## Known pre-existing issues

- The `pi-roam plugin check` README-heading warning predates this unit — does-not-affect.
- pi-nan-provider's sanitizer predates the #1 cache fields (never strips
  prompt_cache_key/retention); the harness sanitizer's conditional
  `prompt_cache_retention` strip is stricter and already keyed on the trio's
  declared support — does-not-affect (compatible superset).

## Acceptance criteria

Induced from the owner's scenarios (the issue's checklist items + the ASK
answers D1–D5). Frozen at triage; `ac-hash:` in the frontmatter.

- **AC1** — The Claude trio's catalog entries (MANUAL_OVERRIDES and the
  generated snapshot both) declare `compat.promptCacheKeyMode: "enabled"` in
  the existing cacheCompat block, and no other catalog entry declares the key;
  each trio note carries the ported measurement record with URL+date
  (2026-12-22, pi-nan-provider #58-bis D1 probe).
- **AC2** — Exactly `deepseek-v4-flash`, `qwen4-35b-a3b` and `qwen4-max`
  declare `compat.supportsMidConvoToolAdditions: true`; every other entry
  (including the -responses twins) leaves it absent; the declared trio carries
  the #58-bis note with URL+date; `deepseek-v4-pro` keeps its
  `supportsMidConvoSystemMessages: false` pin untouched.
- **AC3** — No entry anywhere in the catalog carries either flag beyond the
  exact sets of AC1/AC2 (red-first coverage in the catalog test asserting
  absence on the other 22 ids and absence of `promptCacheKeyMode` outside the
  trio).
- **AC4** — The kind's `refreshModels` method runs the live merge
  (`listLiveModels` → `setLiveCapabilities`) and, on a 200 merge, the kind's
  `modelsRefreshedAt` reports `refreshed {at}` with a plausible timestamp; on
  failure the snapshot fallback holds and the member stays `never`.
- **AC5** — The Settings surface carries a repo-side "models refreshed at"
  row reading the member (unit-02-style), covered by a page test.
- **AC6** — The `refreshUnsupported` composer message and the `NO_REFRESH`
  constant have no remaining consumers outside their definitions/exports
  (`rg -c` sweep = 0); their removal is counted, never silent.
- **AC7** — `bun run check` and `bun run test` exit 0 at the unit head, and a
  changeset fragment covers the consumer-visible surfaces (catalog flags,
  server method, Settings row).

## Tasks

- P1 — Commit-first: land the working tree's Bun migration (D-11) and the
  workflow bootstrap as their own commit(s) on the unit branch, gate green
  before P2 touches anything (validator: `bun run check && bun run test`
  exits 0)
  (Implements: S4)
   - Relevant files: package.json, ./bunfig.toml, scripts/local-gate.ts, scripts/patch-bun-compat.ts, test/locks-polyfill.ts, README.md, ./.gitignore, biome.json, contract.ts, ./server.ts, ./worker.ts, ./web.tsx, src/_, test/_
- P2 — Port the measured catalog declarations from pi-nan-provider onto
  `src/nan-catalog-overrides.ts` + sync `src/nan-catalog.generated.ts`: trio
  `promptCacheKeyMode:"enabled"` inside the existing cacheCompat block, three
  ids `supportsMidConvoToolAdditions:true` with the #58-bis note (URL+date)
  verbatim; nothing else changes (validator: `bun test test/catalog-prompt-cache.test.ts`
  exits 0)
  (Implements: S1, S2, S2a)
   - Relevant files: src/nan-catalog-overrides.ts, src/nan-catalog.generated.ts, test/catalog-prompt-cache.test.ts
- P3 — Implement the kind's `refreshModels` method: run the live merge
  (`listLiveModels` then `setLiveCapabilities`, snapshot fallback on failure)
  and replace `constant(NO_REFRESH)` with the refresh state; retire the
  `refreshUnsupported` message usage (replace-implies-delete, negative-capability
  pin: `rg -c refreshUnsupported` outside its definition + its test counts 0)
  (validator: `bun test test/server.test.ts` exits 0)
  (Implements: S3, S7)
   - Relevant files: server.ts, src/server/, messages.ts, src/fetch-models.ts, test/server.test.ts
- P4 — Settings "models refreshed at" row (unit-02-style web-facet row) reading
  the member, with page tests (validator: `bun test test/web-settings.test.tsx`
  exits 0)
  (Implements: S3)
   - Relevant files: src/web/usage.tsx, src/web/web-plugin.ts, test/web-settings.test.tsx
- P5 — Verification + changeset: full gate + suites green, evidence rows for
  every AC, changeset fragment for the released surface (validator:
  `bun run check && bun run test` exits 0)
  (Implements: S5, S6, S7)
   - Relevant files: .changesets/, README.md

### Planning evidence

One row per Engineering claim (closed column order: `id | claim | source | provenance | certainty`).

| id     | claim                                                                                                                                                     | source                                                                                             | provenance         | certainty |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------ | --------- |
| PE-001 | Port source flags are exactly: trio `promptCacheKeyMode:"enabled"` + `supportsMidConvoToolAdditions:true` on deepseek-v4-flash, qwen4-35b-a3b, qwen4-max  | CLAIM-004 (sources.md): pi-nan-provider manual-overrides lines + live export run                   | owner answer D2/D3 | confirmed |
| PE-002 | No sanitizer change needed: prompt_cache_key is not stripped; prompt_cache_retention already keyed on the trio                                            | CLAIM-005 (sources.md): src/openai-compat-sanitizer.ts strip block                                 | repository         | confirmed |
| PE-003 | Generated-sync is hand-to-machine (no generator); mirroring the overrides onto the snapshot follows unit 01's recorded precedent                          | CLAIM-007 (sources.md)                                                                             | repository         | confirmed |
| PE-004 | refreshModels can compose fetch-models's export pieces (listLiveModels + setLiveCapabilities + resetLiveCapabilities) from server.ts without new plumbing | INV-010/INV-011 (sources.md): exports + module-level map; listLiveModels takes baseUrl/key options | repository         | confirmed |
| PE-005 | modelProviderCases' "nothing to refresh" expectation must be updated in P3 (the kit asserts the throw today)                                              | CLAIM-009 (sources.md): test kit memory + suite listing                                            | repository         | confirmed |
| PE-006 | Settings row rides the unit-02 web-facet patterns (useWatch over the member, Rows block)                                                                  | CLAIM-010 (sources.md): test/web-settings.test.tsx + unit 02 log                                   | repository         | confirmed |
| PE-007 | modelsRefreshedAt write-side: the member is a Watchable state; `refreshed {at}` stamps an EpochMs at merge success                                        | INV-008 (sources.md): contract shape union                                                         | repository         | confirmed |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant                                                                     | phase | task | implementation-owner | validator                                                                                                          | required-evidence                                                                            | status   |
| ------------- | ---------------- | -------------------------------------------------------------------------------------------------- | ----- | ---- | -------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- | -------- |
| O1            | AC1              | promptCacheKeyMode declared exactly on the trio, nowhere else; note carries URL+date               | P2    | P2   | execute-phase        | `bun test test/catalog-prompt-cache.test.ts` exits 0                                                               | catalog test asserting the exact trio set + absence elsewhere                                | verified |
| O2            | AC2              | supportsMidConvoToolAdditions declared exactly on the 3 measured ids; v4-pro's false pin untouched | P2    | P2   | execute-phase        | `bun test test/catalog-prompt-cache.test.ts` exits 0                                                               | catalog test asserting the exact 3-id set + twins absent                                     | verified |
| O3            | AC4              | refreshModels runs the merge and stamps `refreshed {at}`; failure keeps `never`                    | P3    | P3   | execute-phase        | `bun test test/server.test.ts` exits 0                                                                             | server test run-and-stamp + fallback case                                                    | verified |
| O4            | AC5              | Settings carries the refreshed-at row                                                              | P4    | P4   | execute-phase        | `bun test test/web-settings.test.tsx` exits 0                                                                      | page test rendering the row (never → time; row hidden for none; Refresh models under Manage) | verified |
| O5            | AC6              | refreshUnsupported message and NO_REFRESH constant have no remaining consumers                     | P3    | P3   | execute-phase        | `rg -c refreshUnsupported src/ server.ts` counts 0 outside definitions; `rg -c NO_REFRESH server.ts src/` likewise | sweep output in the unit doc's Log                                                           | verified |
| O6            | AC7              | gate green at unit head; changeset fragment covers the released surfaces                           | P5    | P5   | execute-phase        | `bun run check && bun run test` exits 0                                                                            | Evidence rows + the fragment file present (`.changesets/2026-12-24-feature-857f5190.md`)     | verified |
| O7            | S7               | no request-payload change beyond the config-declared fields                                        | P2    | P2   | execute-phase        | `bun test test/sanitizer-cache.test.ts` exits 0 (sanitizer untouched)                                              | test run in Evidence                                                                         | verified |

## Triaged steps

```text
TRIAGE — 3-pi-111-parity (feature)
Steps: research, design, plan, implement, tests, evidence, review, docs, release
Tiers: research: cheap, design: strong, plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap, release: strong
Skipped: none
Profile: 1 applied, 0 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
Fused: design + plan — one investigate→orient→ask→decide pass, carriers separated (activity-fusion@1)
relay: bootstrap-needed — no packet at .agentic-workflow/relays/3-pi-111-parity
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/3-pi-111-parity/ (charter → docs/features/3-pi-111-parity/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 3-pi-111-parity P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/3-pi-111-parity/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/3-pi-111-parity", leg: "1") as the final action · legs: 6 = 5 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 3-pi-111-parity` to PASS before writing `State: Complete`
```

(triage block pastes here at the triage gate)

## Findings

| id  | S# / file:line | axis | severity | impact | class | route |
| --- | -------------- | ---- | -------- | ------ | ----- | ----- |

## Log

- **L1** — 2026-12-24, the request, verbatim: `unit-lane --from-issue #3` (lane
  invocation naming GitHub issue #3; its items are S1–S7, the owner's ASK
  answers S2a/D1–D5).
- **L2** — 2026-12-24, tier classify: `agentic-workflow ceremony tier classify`
  → standard, signals `[]`.
- **L3** — 2026-12-24, owner ASK turn 78cffa63 answered Q1–Q5 (decisions.md
  D1–D5): keep-center, port measures from pi-nan-provider, no probe run,
  commit-first, member+Settings-row.
- **L4** — 2026-12-24, `phase-lint docs/features/3-pi-111-parity/SPEC.md`
  exit 0 · PASS (5/5 phases) · fingerprint dc8f4a59.
- **G1** — 2026-12-24, GATE-RAN `unit-doc 3-pi-111-parity validate` · exit 0 ·
  ok:true (post-ledger pass recorded after P1 paste).
- **E1** — 2026-12-24, `bun scripts/local-gate.ts --json <tmp>` (tree as found,
  D4 base proof) · exit 0 · pass, 2/2 steps (check + test).
- **P1** — 2026-12-24 05:5x, D4 commit-first: Bun migration `2f78527`,
  bootstrap `323a3be`, substrate `5cb26fd`, unit docs `3601f3d` (gate green
  before each, E1's run is the receipt for the migration set) — next: relay
  bootstrap, P2.
- **E2** — 2026-12-24, relay leg 1 · red-first `test/catalog-111-flags.test.ts`
  (2 failing before the port, 6 passing after) and
  `bun run check && bun run test` exit 0 (check clean; 34 unit tests 33 pass
  1 skip, 10 page pass).
- **P2** — 2026-12-24, ported the measured catalog declarations from
  pi-nan-provider (its SPEC.md §References, #58-bis): trio
  `promptCacheKeyMode: "enabled"`, three ids `supportsMidConvoToolAdditions:
true`, each note carrying the 2026-12-22 probe record with URL+date — on
  `src/nan-catalog-overrides.ts` and the hand-synced snapshot
  (`src/nan-catalog.generated.ts`, no generator in this repo, PE-003).
  AC1–AC3 asserted by the new `test/catalog-111-flags.test.ts` (exact trio,
  exact three ids, absence on the other 22 ids, twins absent, deepseek-v4-pro
  pin untouched, overrides ≡ snapshot). Sanitizer untouched (no
  `prompt_cache_key` strip exists, PE-002). O1/O2/O7 verified. Next: P3.

- **E3** — 2026-12-24, P3 server work: `bun run test:unit` · exit 0 · 35 pass /
  1 skip / 0 fail (the two new cases in `test/server.test.ts` land beside
  the kit's refresh case, which now sees a live catalog through the suite's
  own `/v1/models` fetch stand-in); `bun run check` exit 0; `bun scripts/local-gate.ts`
  verdict pass, 2/2 steps (check + test; page 10 pass).
- **E4** — 2026-12-24, `rg -c 'refreshUnsupported|NO_REFRESH' src/ server.ts
messages.ts test/` · exit 1 (no matches) — the message and the constant are
  retired with the refresh wiring (replace-implies-delete, O5/AC6).
- **P3** — 2026-12-24, the kind's `refreshModels` runs the live merge:
  `src/server/models-refresh.ts` reads the stored key (`withSecret`, bytes
  zeroed), `listLiveModels({baseUrl, apiKey})` → `setLiveCapabilities`, stamps
  `gtrabanco.nan.refresh` (`{ at }`) on a 200 merge and refuses with
  `refreshFailed` on a failure (overlay dropped via `resetLiveCapabilities`,
  stamp left where the last merge put it). `modelsRefreshedAt` derives from
  the stamp and the credential: `none` without a key, `never` until a merge
  lands, `refreshed { at }` after; `NO_REFRESH` and `refreshUnsupported` are
  gone. Tests: run-and-stamp with a plausible timestamp, failure keeps the
  last stamp and drops the overlay, `never` for a signed-in provider that
  never merged (O3/O5 verified). Commit `51023ce`. Next: P4.

- **E5** — 2026-12-24, P4 page work: `bun run test:page` · exit 0 · 12 pass /
  0 fail (the refreshed-at row draws `never` then the merge's own time, and
  the Refresh models row draws with Manage); `bun run check` exit 0 (tsc
  clean, biome 49 files clean, `pi-roam plugin check` no findings).
- **P4** — 2026-12-24, the Settings face's models state: new
  `src/web/models-refreshed.tsx` (`ModelsRefreshedRow`: the member's three
  states — `never` → "Not yet", `refreshed {at}` → the local time,
  `none` → no row; `refresh` as an ActionRow under the Manage tick;
  `useModelsRefresh` keeps its own `useAction` apart from the usage
  Refresh so one pending never blocks the other). `web.tsx`'s `NanSettings`
  watches `held.can.read?.modelsRefreshedAt` and draws the row under the
  address; `messages.ts` gains `modelsRefreshedLabel`,
  `modelsNotRefreshedYet`, `modelsRefreshedAt`, `modelsRefresh`.
  `test/web-settings.test.tsx` gains the two cases and the stand-in's
  `modelsRefreshedAt` is now a watched `standInValue` (O4 verified).
  README's What it provides gains the Prompt cache / Models refresh lines;
  changeset `.changesets/2026-12-24-feature-857f5190.md` (feature, #3).
  Next: P5.
- **E6** — 2026-12-24, P5 verification: `bun run check` exit 0; `bun run test`
  exit 0 (35 unit, 12 page — 0 fail); `bun scripts/local-gate.ts --json <tmp>`
  verdict pass, 2/2 steps (89 s).
- **P5** — 2026-12-24, changeset fragment
  `.changesets/2026-12-24-feature-857f5190.md` (`type: feature`, `issue: 3`)
  and the README's models-refresh line land (O6 verified). Next: the
  coherence-review leg.
- **E7** — 2026-12-24, leg 4 final review re-ran the evidence at
  `51f789b`: `bun run check` exit 0, `bun run test` exit 0 (35 unit 34 pass
  1 skip, 12 page pass), `unit-doc validate` ok:true, `relay obligations`
  7/7 PASS, `test-budget --base 498ca71` silent, `secret-scan --base main`
  0 findings PASS. AC1–AC6 re-derived independently; AC7's gate + changeset
  confirmed.
- **R1** — 2026-12-24, fresh-context final review (attempt 1 of 3) at
  HEAD 51f789b0e1717b5affebd339be6a3f44ec171924: REVIEW-PASS, 0 blockers, 5
  non-blocking findings — see `docs/features/3-pi-111-parity/review.md`. AC
  hash re-derived (match, `a16068411da40650a502d1d9ebc854be49628b6c23a6d9f4c5d1bd043bebcc7c`).

## Next

All five phases landed and the final review passed (attempt 1/3). The closing
leg's duty remains: push the branch, open the PR with `Closes #3`, emit the
SHA-bound `/review-change` receipt at the PR head (`review-receipt emit --pr
<N> --head <sha> --scope-base main`), add the roadmap + feature-map rows,
and `relay check` PASS before `State: Complete`.

## References

- GitHub issue #3 (gtrabanco/pi-roam-nan-harness) — closed by the PR with `Closes #3`.
- docs/pre-spec/2026-12-24-pi-111-parity.md; sources.md (INV/CLAIM rows).
- pi-nan-provider's manual-overrides module in that package (the port
  source: trio cacheCompat + three tool-additions ids, notes with the probe
  records; CLAIM-004 in sources.md).
- pi-roam contract.d.ts:265-322; pi-ai openai-completions.js:507-518.
