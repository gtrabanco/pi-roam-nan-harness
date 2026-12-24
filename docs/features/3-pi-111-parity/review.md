# review — 3-pi-111-parity (Relay leg 4 · fresh-context final review)

- Reviewed head: 51f789b0e1717b5affebd339be6a3f44ec171924 (base `498ca71` = the P1 receipt commit; the unit's own diff is `498ca71..51f789b`: 12 files, 626 insertions, 23 deletions)
- Scope: the whole relay result against `charter.md` and `docs/features/3-pi-111-parity/SPEC.md` (unit doc = the plan and the only acceptance source), per relay-runner's final review
- Topology: `review-topology@1` — tier standard, mode fused-inline, isolated axis: review-verify. Cycle 1 (0 of 3 attempts used before this one → attempt 1 of 3).
- Workspace precondition: tree clean at review start (`git status --short` empty; packet ignored via `.git/info/exclude`).
- Frozen acceptance: `ac-hash: a16068411da40650a502d1d9ebc854be49628b6c23a6d9f4c5d1bd043bebcc7c` re-derives with `scaffold-contract`'s own `acceptanceState` (match) and the charter names the same hash — the `## Acceptance criteria` section is unaltered since triage.
- `verify docs/features/3-pi-111-parity/SPEC.md` refuses on two pre-existing items only: `provenance-invalid: written_by must be <tool>@<semver>` (`written_by: pi-web`) and `receipt-malformed-head: receipt entry without a HEAD sha` on the **G1** line. Both were recorded as carrying in from the unit doc's creation (P1 leg log) — neither is this diff.
- Sanitizer, wire, dependency surface: untouched by this diff (`src/openai-compat-sanitizer.ts` outside the delta).

## Evidence reproduced (review-verify, ran in this context)

- `bun run check` exit 0 — `tsc -p .` clean, `biome` "No problems in 49 files", `pi-roam plugin check .` "no findings" (Node 26.15.1 via fnm on PATH).
- `bun run test` exit 0 — unit 35 tests: 34 pass / 1 skip / 0 fail; page 12 pass / 0 fail.
- `bun scripts/local-gate.ts --json <tmp>` (leg 3 receipt E6): pass 2/2; re-run by the successor legs.
- `agentic-workflow unit-doc 3-pi-111-parity validate` → ok:true, no violations.
- `agentic-workflow relay obligations 3-pi-111-parity` → 7 rows, 7 verified, 0 open → PASS.
- `agentic-workflow test-budget --base 498ca71` → silent: no added production LOC counted (the unit adds `src/server/models-refresh.ts`, `src/web/models-refreshed.tsx`, `messages.ts`/`server.ts`/`web.tsx`/catalogs) — the ladder does not apply.
- `agentic-workflow test-obligation-tags` → FAIL, estate-empty (`tests/` — no suite under the declared legs) — pre-existing repo shape before this unit (suites live in `test/`), unchanged by the diff.
- `agentic-workflow audit-pr-gate evaluate` / `review-receipt verify --pr` — n/a: no PR exists yet (the PR is the closing leg's duty, triage `relay-next`).
- `bash .agentic-workflow/hooks/secret-scan.sh --base main` → 8453 added lines scanned · 0 findings · PASS.
- AC1–AC3 re-derived independently: `MANUAL_OVERRIDES` and `NAN_GENERATED_MODELS` carry `promptCacheKeyMode: "enabled"` on exactly `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5` and `supportsMidConvoToolAdditions: true` on exactly `deepseek-v4-flash`, `qwen4-35b-a3b`, `qwen4-max`; `deepseek-v4-pro` keeps `supportsMidConvoSystemMessages: false`; every declared note carries `#58-bis, owner-approved live probe 2026-12-22`; `test/catalog-111-flags.test.ts` asserts the sets and absence elsewhere.
- AC4–AC6 re-derived: `test/server.test.ts` run-and-stamp (200 → `refreshed { at }` plausible) and the 503 case (stamp held, overlay dropped); `test/web-settings.test.tsx` never → refreshed transition and the Refresh models row under Manage; `rg 'refreshUnsupported|NO_REFRESH' src/ server.ts messages.ts test/` → no match (exit 1; the only hits tree-wide are docs prose describing the retirement).
- AC7: gate and suites exit 0 at this head; changeset `.changesets/2026-12-24-feature-857f5190.md` (`type: feature`, `issue: 3`) covers the consumer-visible surfaces; README's Prompt cache / Models refresh lines land.

## Findings (synthesized; applicable axes: review-code, review-security, review-verify, review-perf, API ergonomics)

| # | Finding | Axis | Sev | Evidence | Suggested fix |
|---|---|---|---|---|---|
| 1 | `messages.ts` `modelsRefreshing: "Refreshing models…"` has no consumer: the Refresh models ActionRow shows the plain label while pending (disabled), unlike the usage Refresh button which swaps to `usageRefreshing` | review-code | Low | messages.ts:27 vs src/web/models-refreshed.tsx:62-67 (`label={t("modelsRefresh")}` unconditional) | either use it in the ActionRow when `actions.pending` or delete the key |
| 2 | `docs/ROADMAP.md` `## Features` has no row for unit `3-pi-111-parity` (rows: 01, 02 only) | review-code (project docs convention: every feature folder has a roadmap row) | Low | docs/ROADMAP.md:11-16 vs docs/features/3-pi-111-parity/ | add the row when the PR lands (docs step) |
| 3 | `docs/workflow/FEATURE_MAP.md` has no row for the models-refresh flow the unit adds (a user-facing flow: the Settings row + Refresh models action) | review-code (project docs convention) | Low | docs/workflow/FEATURE_MAP.md:14-23 vs src/web/models-refreshed.tsx | add a row pointing at `test/web-settings.test.tsx` |
| 4 | `modelsRefreshedAt` reports `none` without a key, so the Settings row is hidden for a signed-out provider — the same three-state contract as the built-in providers, deliberate (D5) | review-code | Info | server.ts:125-128, src/server/models-refresh.ts:44-50 | none — contract-conformant |
| 5 | `test-obligation-tags` FAIL is pre-existing (suites live under `test/`, the sensor reads `tests/`) | review-verify | Info | command output above | none this unit |

Skipped axes: review-design, review-a11y, review-brand, review-seo — the diff's UI footprint is one repo-side row inside an existing Settings face that follows the built-in providers' own row pattern (`ValueRow` + `ActionRow` + `ErrorLine`, labels from `messages.ts`), no new page/route/public copy, and the project declares no design/brand doc to judge against.

## Classified decisions (fused-inline session; classifier pass)

| # | Finding | Class | Route / decision |
|---|---|---|---|
| 1 | unused `modelsRefreshing` message | proposal | non-blocking (a dead string in the message table, no user-visible outcome changes); revisit when the pending label changes |
| 2 | roadmap row missing | report-note | recorded so the closing leg adds the row with the PR (the roadmap is a docs-step surface; the unit doc's `## Log` already records the release docs) |
| 3 | feature-map row missing | report-note | same as 2 |
| 4 | `none` hides the row | ignore | contract-conformant, matches the built-in providers |
| 5 | pre-existing obligation-tag sensor gap | ignore | pre-existing repo shape, unchanged by this diff |

## Verdict

```text
review-mark@1 (review-change pass — cycle 1, all applicable axes ran)
reviewed: 51f789b0e1717b5affebd339be6a3f44ec171924
scopes: catalog 1.11.0 compat flags, refreshModels / modelsRefreshedAt wiring, Settings Models last refreshed row, changeset + README
attempt: 1 of 3
verdict: REVIEW-PASS (attempt 1 / 3)
blockers: none — 0 fix-now, 0 decision-required; 5 non-blocking findings routed to proposals/report-notes/ignores (table above)
manual-items: PR open with Closes #3 (not yet done — the closing leg's duty); `runner review-receipt emit --pr <N> --head 51f789b…` after the PR exists; Pi Roam Settings row end-to-end in a live host
```

REVIEW-PASS. The result implements the charter's goal; no concrete in-scope blocker remains. The remaining work is the PR (with `Closes #3`), the SHA-bound `/review-change` receipt at the PR head, the roadmap/feature-map doc rows, and `relay check` PASS before `State: Complete`.
