---
# Uncomment and set the keys the unit needs; until type/scope are set, the readers fall back to the folder
# (type) and to the requirement count (scope).
type: fix
scope: xs
ac-hash: 8b01ec381c1f206e413db5f0aa66a265591ac57f6382e37a7ce0ec8706580683
roadmap_summary: restore the 30 s usage read (timeout + resolved base URL + attribution header) lost in the pi-provider-core migration (issue #15)
---

# fix/15-usage-timeout-restoration

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0-canary.20261227.2
schema: @gtrabanco/agentic-workflow-schema@5.1.0-canary.20261227.2
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi (pi-coding-agent)","model":{"name":"GLM 5.3 Flash","version":"qdiv0/unlimited:z.ai/glm-5.3-flash"},"reasoning_effort":"max"}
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
review-findings.md | trimmable · no reader requires one (a post-re-cut unit's findings live in the doc's ## Findings)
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

## Issue

`#15` — tracked issue in the project's forge (GitHub, `gtrabanco/pi-roam-nan-harness`). The PR closes it via `Closes #15`.

## Specs

**S1 — Restore the 30 s usage read the core migration lost.**
> nan-usage: restore the 30 s usage timeout lost in the core migration (intermittent failed snapshots, no charts)

**S2 — The timeout must not silently regress to a value below the endpoint's cold path.**
> Optionally assert the intent in a unit test (the core's 10 s default must not silently return).

(S2 is the issue's own test suggestion, promoted to a requirement: the core's 10 s default must not silently return — the pin persistence and the `/nan-usage` programmatic path are separate issues, per the issue's §Notes.)

## Impact

What the fix touches beyond its own lines:

- **Callers of what changes** — `refreshUsage` is the kind's method (`server.ts:150`, `refreshUsage` member via `useAction` from the widget chip and the settings page). One caller; its signature and stored shape stay unchanged.
- **Consumers** — the web widget (`src/web/usage.tsx`) reads the snapshot through the kind's state: with `status: "failed"` it draws only the error line, so charts, credits and calendar never render (issue #15 §Notes). The fix restores `ok` snapshots; no widget code changes.
- **Claims that stop being true** — none: no doc names the migrated call's missing options. `src/nan-usage-data.ts`'s header comment ("recycled from pi-nan-provider's src/usage.ts … Rate limit: 30 requests/min") stays true; its client `fetchUsageReport`/`USAGE_TIMEOUT_MS=30_000` is retired machinery the executor must not confuse with the core's module of the same names.
- **Live-on-the-other-side** — none: a pull-plugin, no hosted service; the stored row `gtrabanco.nan.usage` v2 validates the same values.

## Surfaces

- server-usage-read

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| `pi-provider-core/pi-roam`'s `fetchUsageReport` (`FetchUsageOptions` naming surfaces) | the host call passes the resolved base URL, the 30 s timeout and the attribution header, restoring the pre-migration client's behaviour through the core's options | P1 |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| observability | every surface | covered: `refreshUsage` keeps the snapshot contract — `ok`/`noKey`/`failed` never throws; the endpoint's words never reach state (deliberate, since unit 02) |
| security-by-default | the usage read | covered: the key stays in Secrets (`withSecret` zeroes the bytes; the key never leaves the server); the attribution header carries the identity the core resolves, no key material |
| error states | the usage read | covered: a read that fails (timeout, non-2xx) stores `failed` and the widget keeps its error line — no silent partial state |
| a11y | n/a — no UI change (web reads the same stored shape) | n/a |
| i18n-and-copy | n/a — no user-facing copy changes | n/a |

## Retirements

none — the fix restores behaviour through the core's options; it removes nothing. The retired `src/nan-usage-data.ts` client functions were retired by feature 13 and no consumer of theirs remains (rg `fetchUsageReport` in src/ → `src/server/usage.ts` only; `test/media.test.ts` asserts the core's baseline behaviour through the same import, which stays).

## Non-goals

- No timeout constant export or naming surface (`USAGE_TIMEOUT_MS` stays the retired module's own constant; the fix inlines the 30 s the issue names, or a named local if the design prefers) — the unit fixes the server call, not the retired client.
- No widget, contract or stored-schema change: `UsageSnapshot` stays v2 as-is; optional new members keep the 02-D2 rule (optional members need no version bump).
- No fix for the pin persistence or the `/nan-usage` programmatic path (the issue's own §Notes: separate issues).
- No core patch: the fix is host-side (`src/server/usage.ts`); filing upstream against `pi-provider-core` for the 10 s default is a recorded Future row, not this unit.

## Risk tier

```json
{"contract":"risk-tier-verdict@1","tier":"standard","reason":"2 path(s) carry executable content: src/server/usage.ts, test/usage-timeout.test.ts","reason_kind":"executable-content","task_size":{"understood":true,"contained_risk":"contained","resumable_from_diff":true,"ceremony":"unit-doc","verification":"gates"},"signals":[],"paths":{"changed":["src/server/usage.ts","test/usage-timeout.test.ts"],"escalating":[],"inert":[]}}
```

- **Tier** — standard · **Task Size** — understood / contained / resumable-from-diff (paths verdict above)
- **Named high-risk item** — none — not a high-tier unit

## Future

- (open, 2026-12-28) Upstream: `pi-provider-core`'s `fetchUsageReport` default `timeoutMs: 10_000` is below its own `DEFAULT_USAGE_DAYS`-scale windows for a cached endpoint; the pre-migration fix (`1c4cd8c`) paid this exact cost once already. Filing upstream is the owner's call; this unit restores host-side.
- (open, 2026-12-28) The issue's §Notes names two sibling failures sharing the user report (pin persistence, `/nan-usage` programmatic path) — tracked separately in their own issues.

## Future cost

- The usage read's options must be passed explicitly from the host; the core's defaults are not safe for this endpoint (cold path ~9.5 s vs the core's 10 s timeout default; the core injects `baseUrl` via options). Who it binds: any future unit touching `src/server/usage.ts`.

## Applicable tests

The unit suite (`bun run test:unit`) carries the fix's regression test (`test/usage-timeout.test.ts`), plus `test/usage-migration.test.ts` and `test/media.test.ts` as the held-constant neighbours in the same suite run. The page suite is unaffected (no web surface change) and runs only as part of the full gate (`bun run test`).

## Known pre-existing issues

- NaN `/usage` cold path (~9.3–9.7 s) sits just under a 10 s client timeout — **does-not-affect** after this fix (the read waits 30 s); it is the same measured surface issue #7 recorded.
- The widget's `failed`-snapshot-only rendering is the stored row's consequence, not a defect of the web code — **does-not-affect** this unit (no web change).

## Tasks

- P1 — Restore the usage read's options in `src/server/usage.ts`: pass the resolved NaN base URL, `timeoutMs: 30_000` (cold path 9.3–9.7 s + headroom, S2's floor) and the attribution header when enabled, through the core's `FetchUsageOptions` — the three things the migration lost on the same call. (validator: `bun run typecheck` exits 0)
  (Implements: S1)
  - Relevant files: src/server/usage.ts
- P2 — Pin the restore with a regression suite `test/usage-timeout.test.ts` over `fetchImpl` injection, no network: the host call carries `timeoutMs ≥ 30_000` (S2's own words: the core's 10 s default must not silently return), the built URL is absolute (`https://…/usage?…`, never a relative `/usage`), and the attribution header lands when enabled. (validator: `bun test test/usage-timeout.test.ts` exits 0)
  (Implements: S2, S1)
  - Relevant files: test/usage-timeout.test.ts
- P3 — Verification: the full verification gate and the unit suite, the held-constant neighbours included. (validator: `bun run check && bun run test:unit` exits 0)
  (Implements: S1, S2)
  - Relevant files: src/server/usage.ts, test/usage-timeout.test.ts
- P4 — Release settle after the PR exists: settle the fix row via `runner roadmap fixrow` (status `done · [#N](<pr-url>)`, every other cell preserved). (validator: `runner roadmap-settle` exits 0)
  (Implements: S1)
  - Relevant files: docs/fix/README.md, docs/ROADMAP.md

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| O1 | AC1 (D1 full restore) | the host call passes all three restored options — timeout, base URL, attribution | P1 | P1 | src/server/usage.ts | rg the call names the three options | the AC1 rg row in Evidence | verified |
| O2 | AC3 (S2's own words) | the core's 10 s default must not silently return — the suite pins `timeoutMs ≥ 30_000` | P2 | P2 | test/usage-timeout.test.ts | `bun test test/usage-timeout.test.ts` exits 0 | the P2 test run in Evidence | verified |
| O3 | AC4 (held-constant) | the snapshot's stored shape, the v1→v2 migration and the noKey/failed paths do not change | P3 | P3 | test/usage-migration.test.ts (existing suite stays green) | `bun run test:unit` exits 0 | the P3 gate run in Evidence | verified |

## Triaged steps

> Paste of `runner unit-route --triage 15-usage-timeout-restoration` (2026-12-28), verbatim. This block is the machine's authoritative step list; the lane never re-derives or reorders it.

```text
TRIAGE — 15-usage-timeout-restoration (fix)
Steps: plan, implement, tests, evidence, review, docs
Tiers: plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: research: trivial scope, design: trivial scope, release: not a feature
Profile: 1 applied, 1 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
relay: bootstrap-needed — no packet at .agentic-workflow/relays/15-usage-timeout-restoration
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/15-usage-timeout-restoration/ (charter → docs/fix/15-usage-timeout-restoration/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 15-usage-timeout-restoration P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/15-usage-timeout-restoration/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/15-usage-timeout-restoration", leg: "1") as the final action · legs: 5 = 4 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 15-usage-timeout-restoration` to PASS before writing `State: Complete`
```

## Findings

OPEN rows only: a row a review persisted as fix-now work and no fold has closed yet.

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|

## Log

- **L1** — 2026-12-28, the issue, verbatim:
  ```
  nan-usage: restore the 30 s usage timeout lost in the core migration (intermittent failed snapshots, no charts)

  ## Symptom
  The usage widget draws no charts: the stored snapshot is `status: "failed"`.

  Evidence, local store (store.sqlite, doc `gtrabanco.nan.usage`, version 2):
  { "status": "failed", "at": 1798170187492, "days": 30 }

  ## Root cause
  The pi-provider-core adoption (#13) replaced the hand-rolled usage read with the core's fetchUsageReport, which defaults to USAGE_TIMEOUT_MS = 10000 (verified by importing pi-provider-core/pi-roam). src/server/usage.ts calls it without timeoutMs:
  const outcome = await fetchUsageReport({ apiKey, window });

  NaN's GET /v1/usage keeps a ~60 s server cache; a cold hit answers in 9.3–9.7 s (measured 2026-12-25, log in #7), warm ~0.2 s. A 10 s timeout races the cold path — the same race PR #8 already fixed pre-migration (USAGE_TIMEOUT_MS 10 s → 30 s in the retired src/nan-usage.ts). The fix was lost in the migration.

  ## Fix
  Pass the timeout explicitly in src/server/usage.ts:
  const outcome = await fetchUsageReport({ apiKey, window, timeoutMs: 30_000 });

  Optionally assert the intent in a unit test (the core's 10 s default must not silently return).

  ## Acceptance
  - [ ] src/server/usage.ts passes timeoutMs (≥ 30 s) on the fetchUsageReport call
  - [ ] Gate green (bun run check; bun run test unit suite)

  ## Notes
  Everything else on the widget depends on this: with a failed snapshot the card draws only the error line — charts, credits and calendar never render. Part of the same user report as the pin persistence and the /nan-usage programmatic path (separate issues).

  Automated writed using a AI
  ```

- **E1** — 2026-12-28, `rg -n "timeoutMs|baseUrl|attribution" src/server/usage.ts` · exit 0 · `115: const attribution = providerAttributionEnabled() ? providerAttributionHeaderValue() : undefined;` · `119: baseUrl: resolveValidatedBaseUrl(),` · `120: timeoutMs: USAGE_TIMEOUT_MS,` · `121: ...(attribution ? { attribution: { [PROVIDER_ATTRIBUTION_HEADER]: attribution } } : {}),` — AC1 validator (O1), all three options on the `fetchUsageReport` call.
- **E2** — 2026-12-28, `bun run typecheck` · exit 0 · `$ bunx tsc -p .` (P1 validator).
- **E3** — 2026-12-28, `bun run lint` · exit 0 · `✓ No problems in 52 files [84.66ms]`.
- **E4** — 2026-12-28, `bun test test/usage-timeout.test.ts` · exit 0 · `4 pass, 0 fail, Ran 4 tests across 1 file` — the P2 validator (O2): timeout `≥ 30_000` (asserted `≠ 10_000`), absolute `https://…/usage?…` URL with `limit=1` and both dates, attribution header present when enabled / absent when disabled (`configureProviderAttribution`), `ok` snapshot stored for the asked window. Red-check: dropping `timeoutMs` from `src/server/usage.ts` turns the suite red (3 pass · 1 fail), restore returns it green.
- **E5** — 2026-12-28, `bun run typecheck` · exit 0 · `$ bunx tsc -p .` — P2/P3 validator.
- **E6** — 2026-12-28, `bun run lint` · exit 0 · `✓ No problems in 53 files [99.73ms]`.
- **E7** — 2026-12-28, `bun scripts/local-gate.ts --json /tmp/gate-p3.json` (PATH with fnm Node v26.15.1) · exit 0 · `local-gate: pass (359397 ms, 2/2 steps passed)` — check step 11 205 ms exit 0, test step 348 191 ms exit 0 (unit suite `63 pass · 1 skip · 0 fail` across 11 files; page suite `13 pass · 0 fail`). P3 validator (O3): the held-constant neighbours `test/usage-migration.test.ts` and `test/media.test.ts` stay green; the gate ran whole, not truncated.
- **E8** — 2026-12-28, `bun run test:unit` · exit 0 · `63 pass · 1 skip · 0 fail, Ran 64 tests across 11 files` — the P3 unit-suite half, run independently of the gate receipt.
- **P1** — 2026-12-28 22:25, P1 done: the host `fetchUsageReport` call passes `baseUrl: resolveValidatedBaseUrl()`, `timeoutMs: USAGE_TIMEOUT_MS` (30 s, named local) and the attribution header when `providerAttributionEnabled()` — both branches as the pre-migration client did; typecheck + lint green · ee73a32.
- **P2** — 2026-12-28, P2 done: `test/usage-timeout.test.ts` lands as the offline regression pin for the restore (4 cases over `refreshImpl`/`secrets.get` seams: 30 s floor, absolute URL, attribution on/off, `ok` snapshot); create recorded as a `path-protection-records@1` row in `decisions.md` (pre-freeze create). `bun test test/usage-timeout.test.ts` green (E4) and red-checked against a `timeoutMs`-dropped copy; typecheck + lint green (E5/E6).
- **P3** — 2026-12-28, P3 done: full verification gate + unit suite green with the held-constant neighbours (E7/E8): gate receipt 2/2 steps passed (unit 63 pass · 1 skip · 0 fail, page 13 pass), `bun run test:unit` independently 63 pass · 1 skip · 0 fail. Next gap: P4 (release settle after the PR exists) and the final coherence review.
- **E9** — 2026-12-28 22:43, `bun test test/usage-timeout.test.ts` · exit 0 · 4 pass, 0 fail
- **E10** — 2026-12-28, `agentic-workflow roadmap fixrow docs/ROADMAP.md '{"issue":15,"url":"https://github.com/gtrabanco/pi-roam-nan-harness/issues/15","topic":"usage-timeout-restoration","status":"done · [#19](https://github.com/gtrabanco/pi-roam-nan-harness/pull/19)","notes":"restore the 30 s usage read …"}'` · exit 0 · `EDIT roadmap.fixRowUpsert — docs/ROADMAP.md · Receipt: pass · Before: 9844a87f · After: 88d1548b`; `agentic-workflow roadmap-settle --root .` · exit 0 · `Roadmap-settle: 5 unit docs checked · 0 fix docs skipped` · `verdict: PASS` · `violations: 0`; `agentic-workflow roadmap check docs/fix/15-usage-timeout-restoration/SPEC.md` · exit 0 · `verdict: PASS` — the P4 validator.
- **P4** — 2026-12-28, P4 done: branch `fix/15-usage-timeout-restoration` pushed and PR [#19](https://github.com/gtrabanco/pi-roam-nan-harness/pull/19) opened against `main` with `Closes #15`; the `## Fixes` table header was repaired from the scaffold's feature-shaped `| NN | Slug | Status | Depends on | Summary |` (refused by the writer: `Roadmap Fixes table has no issue-keyed column … expected one cell named 'Issue' or '#'`) to the issue-keyed `| Issue | Topic | Status | Depends on | Notes |`, the settled row written through `roadmap fixrow` and the scaffold placeholder row removed. `roadmap-settle` PASS (E10). Next: the final coherence-review leg and its close-out ladder.

## Acceptance criteria

Formalized from the owner's decision D1 (full restore — the issue's symptom is only fixed when the read works at all; probes and receipts in `sources.md` INV-001…INV-012) — frozen at triage; `ac-hash:` recorded.

- **AC1 — The usage read is restored (full restore, D1).** `refreshUsage`'s call to the core's `fetchUsageReport` passes the resolved NaN base URL, `timeoutMs ≥ 30_000` and the attribution header when enabled — the three things the migration lost on the same call (INV-004/005/006/008). Validator: `rg -n "timeoutMs|baseUrl|attribution" src/server/usage.ts` names all three options on the `fetchUsageReport` call; no network needed.
- **AC2 — The read answers an absolute URL, not a relative one.** A real-shape read (real fetchImpl, injected base) issues the request against `https://…/usage?start_date=…` — never a relative `/usage` (INV-004: the relative URL fails on every read with `fetch() URL is invalid`).
- **AC3 — The regression suite pins the three restores and stays offline.** `test/usage-timeout.test.ts` asserts (a) `timeoutMs ≥ 30_000` reaches the call (S2: the core's 10 s default must not silently return), (b) the built URL is absolute, (c) the attribution header lands when enabled — all through `fetchImpl` injection, no network. Validator: `bun test test/usage-timeout.test.ts` exits 0.
- **AC4 — The stored contract is held constant and the gate is green.** The snapshot's shape and migration are unchanged (`test/usage-migration.test.ts` stays green), the noKey/failed paths keep their behaviour, and the full verification gate + unit suite exit 0. Validator: `bun run check && bun run test:unit` exits 0.

## Next

P1–P4 are done and PR #19 is open against `main` with `Closes #15`. Remaining: the relay's final coherence-review leg — fresh-context review of the whole relay result against the charter, then the close-out ladder (gate receipt at the settle head, SHA-bound `/review-change` receipt at the PR head, `runner relay check` PASS before `State: Complete`).

## References

- Closes #15
- PR: https://github.com/gtrabanco/pi-roam-nan-harness/pull/19
- Branch: `fix/15-usage-timeout-restoration`
- Issue #15 (forge): the tracked issue; PR `Closes #15`
- Issue #7 + PR #8: the pre-migration measurement and fix (`1c4cd8c`) the migration lost
- `docs/features/13-pi-provider-core-adoption/SPEC.md`: the adoption's C5/D2 records (attribution identity, engine swap)
- `docs/fix/_TEMPLATE/SPEC.md`: the template this doc was cut from

## Branch

`fix/15-usage-timeout-restoration`

## Depends on

none — independent of every other fix (the only call-site change is this file).

## Regression scope

- The snapshot's stored shape and v1→v2 migration — `test/usage-migration.test.ts` (green at HEAD, must stay green).
- The core baseline behaviour via the retired module's import surface — `test/media.test.ts` asserts `fetchUsageReport` answers totals/credits and maps a refused endpoint; must stay green.
- The noKey path and the kind's method wiring — `test/web-settings.test.tsx` names `refreshUsage`; untouched.
