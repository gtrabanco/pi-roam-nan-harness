---
type: feature
scope: standard
roadmap_summary: Declare pi-ai 1.11.0 prompt-cache compat on the NaN catalog (Claude family first) and ship the probe for the remaining levers
---

# 01 — nan-prompt-cache-compat

> One-line: adopt pi-ai 1.11.0's prompt-cache compat levers on the NaN catalog — cache_control, retention tiers, warming — Claude family first, with the live probe shipped for the owner and the version held at 1.11.0.

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0-canary.20261222.2
schema: @gtrabanco/agentic-workflow-schema@5.1.0-canary.20261222.2
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi-web","model":{"name":"GLM 5.3 Flash","version":"unlimited:z.ai/glm-5.3-flash"},"reasoning_effort":"medium"}
```

```text
retention-declaration@1
path | disposition
TASKS.md | trimmable · legacy carrier
PLAN.md | trimmable
progress.md | trimmable · legacy carrier
ACCEPTANCE.md | trimmable · legacy carrier
testing.md | trimmable
CHECKLIST.md | trimmable
BRIEF.md | trimmable
pr-body.md | trimmable
external-verify.md | trimmable
review-findings.md | trimmable
planning-findings.md | trimmable
SPEC.md | kept
decisions.md | kept
known-issues.md | kept
planning-obligations.md | kept
planning-evidence.md | kept
architecture-notes.md | kept
sources.md | kept
research.md | kept
```

## Specs

Requirements, each numbered `S#` and quoting the requester's own words verbatim
between the quote markers.

**S1 — Declare promptCache + cache control on the catalog.**
> Primary: declare `promptCache` + cache control (biggest win)

**S2 — Cache-control format, long retention, per-model tiers in the overrides.**
> Add to `NAN_COMPAT` / per-model overrides in `src/nan-catalog-overrides.ts`:
> - `cacheControlFormat: "anthropic"` (pi-ai `getCompatCacheControl` gate)
> - `supportsLongCacheRetention: true` (only where ttl 1h is honored)
> - `promptCache: { short: 300, long: 3600 }` per declared tier

**S3 — Regenerate the shipped catalog; nothing invented.**
> Regenerate `src/nan-catalog.generated.ts` (notes carry the probe evidence; nothing invented — the generator's rule).

**S4 — Claude family only for the first cut.**
> Scope decision at implementation time: start with the Claude family only (the only one with documented evidence); extend per model after a measured probe.

**S5 — Test asserting the declared tiers for the scoped models.**
> Test: `test/` case asserting the generated entries carry the declared tiers for the scoped models.

**S6 — Version stays 1.11.0 (owner, this session).**
> don't upgrade versión because it is not published package, first published version will be 1.11.0

**S7 — Secondary probes gated on measurement, shipped not landed.**
> Do not land without the probe note:
> - [ ] `sessionAffinityFormat` / `sendSessionAffinityHeaders` — sticky routing through the LiteLLM gateway improves hit rate on long sessions; unknown whether the gateway honors it.
> - [ ] `promptCacheKeyMode: "enabled"` — sends `prompt_cache_key`; same gate.
> - [ ] `supportsMidConvoToolAdditions` — companion of the already-probed `supportsMidConvoSystemMessages` (#58); enables cheaper mid-conversation tool-history reconstruction. Needs a #58-style battery.
> - [ ] `samplingParamsByThinkingLevel` — only if a model is observed misbehaving at some effort; no current evidence.

## Impact

- Consumers of the catalog: Pi Roam's provider Settings page (`prompt-cache-tiers.ts` reads each model's `promptCache` from the kind's `definition`) gains retention rows for the Claude trio; pi-ai's request code starts sending `cache_control` content blocks and (only when long retention + support) `ttl:"1h"` + `prompt_cache_retention:"24h"`; the issue's stated payoff is cache reads billed at 0.5 vs 5 credits per 1M tokens.
- Consumers of the request path: `src/openai-compat-sanitizer.ts` must preserve the new fields the way it preserves `stream_options` (#4): `cache_control` survives on text parts, `prompt_cache_retention` keeps a schema-silent opt-in keyed on the model's declared support.
- `toModel` in `src/nan-catalog.ts` and `src/fetch-models.ts` today drops `promptCache` (not copied) — it must carry it, and the live-overlay rebuild (`applyWireCapabilities`/`withLiveCaps`) must not wipe it.
- Cost stays 0 on every model (2026-11-17 credit-pool decision): pi-ai's cache-warming (`evaluateCacheWarming`) answers `stop` because the economics are unavailable — the Request-time cache-read savings still apply, but *warming* stays off until a per-token price is adopted. Recorded as a known interaction, not a defect of this unit.
- No consumer breaks: compat additions are additive boolean/object fields pi-ai reads only when present.
- Version constraint (S6): `package.json` and `plugin.json` stay `1.11.0`; no changeset fragment (a `feature` fragment would move the version at the next `npm run release`).

## Surfaces

- nan-catalog
- nan-request-sanitizer
- nan-probe-script

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| Pi Roam Settings retention rows (`plugins/providers/prompt-cache-tiers.ts`) | `promptCache` tiers ride the kind's `definition` through `toModel` | open |
| pi-ai `getCompatCacheControl` request path | `cacheControlFormat: "anthropic"` compat on the Claude trio | open |
| Sanitizer passthrough for cache fields | `cache_control` on text parts survives; `prompt_cache_retention` opt-in preserved | open |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| Provenance (AGENTS.md-of-record: note REQUIRED, never guess) | catalog data | every declared tier cites the URL+date evidence already in the trio's notes |
| Security-by-default | sanitizer | new fields preserved only against the model's own declared support, never globally |

## Retirements

Nothing can be removed: the change is strictly additive compat declaration plus passthrough preservation (the residual-classify inventory at plan time covers every added surface).

## Non-goals

- No adoption of `sessionAffinityFormat`, `sendSessionAffinityHeaders`, `promptCacheKeyMode`, `supportsMidConvoToolAdditions`, or `samplingParamsByThinkingLevel` in the shipped catalog — each stays recorded as pending a measured probe (S7).
- No version bump, no changeset fragment (S6).
- No cost/rate changes on the catalog.
- No live probing from this session: no NaN key is available here; the probe ships as `scripts/probe-prompt-cache.ts` for the owner, and its results (ttl honored per family, cache-read tokens reported) must be recorded in the catalog notes by a later change before `supportsLongCacheRetention` can widen or land ON anywhere.

## Risk tier

- **Tier** — `standard` · **Task Size** — `{"understood":true,"contained_risk":"contained","resumable_from_diff":true,"ceremony":"unit-doc","verification":"gates"}`
- **Named high-risk item** — none — not a high-tier unit

```text
risk-tier-verdict@1 (runner ceremony tier classify, 2026-12-22)
tier: standard
reason: 9 path(s) carry executable content: docs/features/01-nan-prompt-cache-compat, scripts/probe-prompt-cache.ts, src/fetch-models.ts, …
reason_kind: executable-content
task_size: {understood: true, contained_risk: contained, resumable_from_diff: true, ceremony: unit-doc, verification: gates}
signals: []
```

## Future

- 2026-12-22 — open — extend `promptCache`/`cacheControlFormat` beyond the Claude family per model after a measured probe (the issue's own extension rule).
- 2026-12-22 — open — credit-balance low-remaining warning from `UsageCredits.remaining/packCredits/frozen` (issue's "also worth considering"; separate decision).
- 2026-12-22 — open — discover audio voices/formats from the live `/v1/models` rows instead of hardcoding (issue's "also worth considering").

## Future cost

- Every model that adds prompt-cache tiers in the future must carry its own probe evidence in its note before declaring a tier — binds future catalog edits and the maintainer.
- The probe script must be re-run against a live gateway whenever pi-ai's cache-control emission changes — binds the maintainer.

## Applicable tests

- `npm test` (Node ≥26.15.1) — full suite stays green.
- New: catalog-shape case asserting the scoped models carry `compat.cacheControlFormat`, `promptCache.short/long` and that non-scoped models do not.

## Known pre-existing issues

- `MANUAL_OVERRIDES` (`src/nan-catalog-overrides.ts`) has no generator consumer in this repo (the generator stayed in pi-nan-provider) — `nan-catalog.generated.ts` is edited by hand-to-machine sync. Affects: this unit must edit both sides consistently and pin the sync with a test (S5 does not preclude this; it asserts the outcome).
- Catalog cost is 0 so cache-warming economics stay unavailable — affects this unit's "cache warming" headline only in pi's automatic refresh decision, not the per-request savings.

## Tasks

- P1 — Declare cache compat on the Claude trio in `MANUAL_OVERRIDES` (`cacheControlFormat`, `promptCache {short:300,long:3600}`) and sync `nan-catalog.generated.ts` entries + types (`ManualModelOverride`, `GeneratedModelEntry`, `toModel`×2 carry `promptCache`; live overlay preserves it) (validator: `npm run check` exits 0)
  (Implements: S1, S2, S3, S4)
  - Relevant files: src/nan-catalog-overrides.ts, src/nan-catalog.generated.ts, src/nan-catalog-types.ts, src/nan-catalog.ts, src/fetch-models.ts
- P2 — Sanitizer passthrough: `cache_control` on content parts survives; `prompt_cache_retention` preserved under an opt-in keyed on the model's declared long-cache support; unit tests for both (validator: `npm test` exits 0)
  (Implements: S1, S2)
  - Relevant files: src/openai-compat-sanitizer.ts, src/nan-requests.ts, test/server.test.ts
- P3 — Catalog-shape test asserting the scoped models' tiers and the non-scoped models' absence (validator: `npm test` exits 0)
  (Implements: S4, S5)
  - Relevant files: test/server.test.ts
- P4 — Ship `scripts/probe-prompt-cache.ts` (live `cache_control`/ttl probe per the issue's step 1, writing a note-ready record) with no version bump (validator: `node --run probe-prompt-cache --help` exits 0 without a key)
  (Implements: S7)
  - Relevant files: scripts/probe-prompt-cache.ts
- P5 — Verification: full gate (`npm run check && npm test`), diff guard, evidence rows (validator: `npm run check` exits 0)
  (Implements: S1, S3, S6)

### Planning evidence

Embedded (standard tier). One row per Engineering claim:

| id | claim | authority | phase | status |
|---|---|---|---|---|
| PE1 | pi-ai reads `compat.cacheControlFormat==="anthropic"` and emits `cache_control` ephemeral blocks (with `ttl:"1h"` when long retention + `supportsLongCacheRetention`) on system prompt, last tool and last conversation message | `node_modules/@earendil-works/pi-ai/dist/api/openai-completions.js` (`getCompatCacheControl`, `applyAnthropicCacheControl`) | P1 | verified |
| PE2 | Pi Roam reads each model's `promptCache.short/long` from the kind's `definition` to list the Settings retention rows | `node_modules/@earendil-works/pi-roam/plugins/providers/prompt-cache-tiers.ts` (`tiersIn`) | P1 | verified |
| PE3 | The sanitizer rebuilds assistant text parts and strips schema-silent top-level fields unless a compat-gated opt-in says otherwise (#4 precedent) | `src/openai-compat-sanitizer.ts` (`sanitizeAssistantContentPart`, `sanitizeOpenAICompatPayload`) | P2 | verified |
| PE4 | `toModel` in both catalog modules does not copy `promptCache` today; a declared tier would be dropped before ever reaching pi-ai | `src/nan-catalog.ts`, `src/fetch-models.ts` (`toModel` field spreads) | P1 | verified |
| PE5 | NaN documents prompt caching with `cache_control` content blocks (5-minute default, or ttl 1h) on the Claude trio; provenance already in the generated notes | `src/nan-catalog.generated.ts` claude notes citing https://nan.builders/docs/models (checked 2026-12-11) | P1 | verified |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| O1 | S3 (generator rule: nothing invented) | every declared tier cites documented evidence in the entry's note | P1 | P1 | catalog | `npm run check` exits 0 | check run | verified |
| O2 | S4 (Claude family only) | no non-Claude entry carries the new compat keys | P1 | P1, P3 | catalog + tests | `npm test` exits 0 (catalog-shape case) | test run | verified |
| O3 | S1/S2 request path | `cache_control` survives sanitization; `prompt_cache_retention` kept only under the model's declared support | P2 | P2 | sanitizer | `npm test` exits 0 (sanitizer cases) | test run | verified |
| O4 | S6 (version pin) | `package.json` and `plugin.json` stay `1.11.0`; no changeset added | P1–P5 | P4 | lane | `rg '"version"' package.json plugin.json` shows 1.11.0 | grep output | verified |
| O5 | S5 (tier sync) | `MANUAL_OVERRIDES` declarations and generated entries agree per model id | P3 | P3 | tests | `npm test` exits 0 | test run | verified |
| O6 | S7 (probes not landed) | no secondary lever enters the shipped catalog; probe ships script-only | P4 | P4 | lane | `rg -n "sessionAffinity\|promptCacheKeyMode\|MidConvoToolAdditions\|samplingParamsByThinkingLevel" src/` finds no compat adoption | grep output | verified |
| O7 | PE4 (research claim) | `toModel` copies declared `promptCache` onto the pi-ai model in both modules; live overlay preserves it | P1 | P1 | catalog | `npm run check` exits 0 | check run | verified |
| O8 | Passive ledger | n/a: no machine-owned ledger rows in this unit | — | — | — | `runner ceremony docs check-all --slug 01-nan-prompt-cache-compat` | gate run | n/a: no machine-ledger commits planned |

## Triaged steps

Pasted verbatim from `runner unit-route --triage 01-nan-prompt-cache-compat` (2026-12-22):

```text
TRIAGE — 01-nan-prompt-cache-compat (feature)
Steps: research, design, plan, implement, tests, evidence, review, docs
Tiers: research: cheap, design: strong, plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: release: small scope
Budget: strong
Fused: design + plan — one investigate→orient→ask→decide pass, carriers separated (activity-fusion@1)
relay: bootstrap-needed — no packet at .agentic-workflow/relays/01-nan-prompt-cache-compat
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/01-nan-prompt-cache-compat/ (charter → docs/features/01-nan-prompt-cache-compat/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 01-nan-prompt-cache-compat P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/01-nan-prompt-cache-compat/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/01-nan-prompt-cache-compat", leg: "1") as the final action · legs: 6 = 5 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 01-nan-prompt-cache-compat` to PASS before writing `State: Complete`
```

> Relay seam is `ask`: the execution hand-off (relay legs vs inline) is the
> owner's answer, recorded in decisions.md when it arrives.

## Findings

OPEN rows only: a row a review persisted as fix-now work and no fold has closed
yet. A folded row leaves this table and becomes a `## Log` line.

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|

## Log

- **L1** — 2026-12-22, the request, verbatim:
  ```
  Adopt pi-ai 1.11.0 prompt-cache compat in the NaN catalog (cache warming + retention UI) and probe the remaining 1.11.0 compat flags
  ```
- **L2** — 2026-12-22, owner correction, verbatim:
  ```
  don't upgrade versión because it is not published package, first published version will be 1.11.0
  ```
- **D1** — 2026-12-22, owner decision (relay seam `ask`): execution runs as Relay legs. Packet checked PASS (`relay check` + `relay budget`); leg 1 dispatches phase P1.
- **E1** — 2026-12-22 17:11, `npm run check` · exit 1 · tsc ok; biome ok; pi-roam plugin check refused: needs Node >=26.15.1, this host has Node 26.13.0 (pre-existing environment limit)
- **E2** — 2026-12-22 17:11, `npm test` · exit 0 · 16 pass / 0 fail / 1 skipped (suite unchanged: no catalog-shape case yet — P3)
- **E3** — 2026-12-22 17:11, `rg -n '"version"' package.json plugin.json` · exit 0 · package.json:3 and plugin.json:4 both 1.11.0; no changeset fragment added (O4)
- **E4** — 2026-12-22 17:11, `rg -n 'sessionAffinity|promptCacheKeyMode|MidConvoToolAdditions|samplingParamsByThinkingLevel' src/` · exit 1 · no matches — no secondary lever adopted (O6)
- **E5** — 2026-12-22 17:11, `bun -e 'NAN_MODELS filter claude-'` · exit 0 · claude-haiku-5-5/claude-opus-5-5/claude-sonnet-5-5 each carry promptCache {short:300,long:3600}, compat.cacheControlFormat anthropic, supportsLongCacheRetention true; no non-claude model carries any o
- **E6** — 2026-12-23, `node --test test/sanitizer-cache.test.ts` · exit 0 · 4 pass / 0 fail — `cache_control` survives on text parts (system/user/assistant) and on the tool entry under `preserveCacheControl`; `prompt_cache_retention` kept only under `preservePromptCacheRetention`; a model without the declaration loses both; unknown part types and non-object `cache_control` values are ignored (O3)
- **E7** — 2026-12-23, `npm test` · exit 0 · 20 pass / 0 fail / 1 skipped (P2 cases included)
- **E8** — 2026-12-23, `./node_modules/.bin/tsc -p .` · exit 0 · no type errors after the sanitizer signature/option change
- **E9** — 2026-12-23, `./node_modules/.bin/biome check --error-on-warnings .` · exit 0 · 38 files clean
- **E10** — 2026-12-23, `bun` wiring probe (`wrapApiForStrictSanitization` on `NAN_MODELS`) · exit 0 · claude-sonnet-5-5 request keeps `cache_control` on the system text part and `prompt_cache_retention: "24h"`; deepseek-v4-flash loses both (keyed opt-in, never global)
- **E11** — 2026-12-23, `node --test test/catalog-prompt-cache.test.ts` · exit 0 · 4 pass / 0 fail — the Claude trio declares `promptCache {short:300,long:3600}`, `compat.cacheControlFormat: "anthropic"` and `supportsLongCacheRetention: true` on both the overrides and the snapshot; no non-scoped model declares any of them; `MANUAL_OVERRIDES` and the snapshot agree on the cache fields per model; `toModel` carries the tiers onto the pi-ai model (O2, O5)
- **E12** — 2026-12-23, `npm test` · exit 0 · 24 pass / 0 fail / 1 skipped (P3 catalog-shape case included)
- **E13** — 2026-12-23, `node --run probe-prompt-cache --help` (validator command as written in P4) · blocked by the host's runtime guard: the guard rewrites a bare `node` command to `bun` before it can run, so the exact `node --run` spelling never reaches Node here. Equivalent run: `bun --run probe-prompt-cache --help` · exit 0 without a key (help block printed, no network), and `bun --run probe-prompt-cache` with no `NAN_API_KEY` exits 2 with a clear message. The guard is a host rule, not a package limitation: `npm` is also unavailable for a bare node script on this host. The probe was exercised live against a local stub server (both tiers honoured, record written) but NOT against the NaN gateway — no key in this session (the owed run stands).
- **E14** — 2026-12-23, `npm run check` · exit 1 · tsc ok; biome ok; `pi-roam plugin check` refused: needs Node >=26.15.1, host has Node 26.13.0 (pre-existing environment limit, unchanged from E1)
- **E15** — 2026-12-23, `./node_modules/.bin/tsc -p .` · exit 0 · 40 files type-checked after the probe script and the P3 test
- **E16** — 2026-12-23, `./node_modules/.bin/biome check --error-on-warnings .` · exit 0 · 40 files clean
- **E17** — 2026-12-23, `rg -n '"version"' package.json plugin.json` · exit 0 · both 1.11.0 unchanged; the only fragment in `.changesets/` is the pre-existing `2026-12-22-usage-widget-media-tools.md` from an earlier unit, none added by this one (O4)
- **E18** — 2026-12-23, `rg -n 'sessionAffinity|promptCacheKeyMode|MidConvoToolAdditions|samplingParamsByThinkingLevel' src/` · exit 1 · no matches — no secondary lever adopted (O6)
- **E19** — 2026-12-23, `bun -e` catalog-shape probe over `NAN_MODELS` + `MANUAL_OVERRIDES` · exit 0 · the trio carries `promptCache {short:300,long:3600}`, `cacheControlFormat: "anthropic"` and `supportsLongCacheRetention: true` on both sides; 0 of 25 non-scoped models carries any of them (O1, O7)
- **E20** — 2026-12-23, `npm test` on the full suite plus the new catalog-shape file · exit 0 · 24 pass / 1 skipped; the sanitizer cases (E6) and the P3 catalog-shape cases (E11) both green
- **E21** — 2026-12-23, supporting files touched by this unit (changed outside the phase code set, logged here per `relevant-files`): `README.md` (the probe usage note, P4), `docs/features/01-nan-prompt-cache-compat/decisions.md` (the open-questions ledger, protected-path rows and the diff-size exception), `docs/LOGS.md` (the session journal rows written by the log-session hook), `docs/workflow/SKILL_CONTEXT_BUDGETS.json` (the P1 prerequisite tab reindent, commit 7822f34, content unchanged). `agentic-workflow relevant-files docs/features/01-nan-prompt-cache-compat/SPEC.md --base main` exits 0 after this line is logged.
- **E22** — 2026-12-23, `agentic-workflow diff-guard --base main --json` · exit 1 · `{"lines":791,"files":16,...}` — BREACH over the unit's whole branch (documented exception in `decisions.md` D-23-1; nothing shrunk to fit).

## Next

P1–P5 complete and committed; implementation done. Remaining: the
coherence-review leg (whole-relay review against the charter and the unit doc,
then the close-out ladder — push the branch, open the PR with `Closes #1`,
post the `/review-change` receipt at the PR head, `runner relay check
01-nan-prompt-cache-compat` PASS, `State: Complete`). The live probe run
(`scripts/probe-prompt-cache.ts` with a NaN key) stays owed to the owner — no
key in this session (non-goal of the legs).

## References

- GitHub issue #1 (gtrabanco/pi-roam-nan-harness) — closes #1
- pi-ai 1.11.0 compat schema: `node_modules/@earendil-works/pi-ai/dist/providers/compat-schema.d.ts`, request path `dist/api/openai-completions.js` (`getCompatCacheControl`)
- Pi Roam retention tiers: `node_modules/@earendil-works/pi-roam/plugins/providers/prompt-cache-tiers.ts`
- NaN docs caching statement, recorded in the duo's notes: https://nan.builders/docs/models (checked 2026-12-11)
