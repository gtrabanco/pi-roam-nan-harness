```text
pre-spec@1
id | 2026-12-28-usage-timeout-restoration
request | "nan-usage: restore the 30 s usage timeout lost in the core migration (intermittent failed snapshots, no charts)"
shape | fix
elicitor | glm (z.ai GLM family — qdiv0/unlimited:z.ai/glm-5.3-flash)
implementer | glm (qdiv0/unlimited:z.ai/glm-5.3-flash — this session's tier; exception-ladder tier-1 binding currently selects glm (router probe 2026-12-28); family declared per the observed run)
same-family | one family available in this session's router config; degradation recorded here instead of hiding it
questions | Q1 — the fix must restore what the migration lost; my probes show that is three things (timeout, base URL, attribution header), not the one the issue names; scope of the fix's acceptance rests on it
```

Checklist — one row per applicable bank row (family `fix` + `any`):

| field | value | provenance | receipt |
|---|---|---|---|
| reproducer | The migrated call builds a relative URL and every real read fails: `bun` probe of `fetchUsageReport({apiKey, window})` → URL `/usage?start_date=…&end_date=…&limit=1`, real fetch → `fetch() URL is invalid`; stored snapshot `{"status":"failed","at":1798170187492,"days":30}` | repository | probe 2026-12-28 (bun 1.5.0, core dist-bun `Ve` URL-template read); issue #15 store evidence |
| expected-behaviour | After the fix, `refreshUsage` answers the endpoint's report (`ok` warm, `ok` cold ≥30 s) and never regresses the noKey/failed shapes | request | issue #15 §Root cause + §Acceptance |
| blast-radius | Only the usage read: `refreshUsage` (server.ts:150) → `src/server/usage.ts:102`. Sibling callers of the core's `fetchUsageReport`: none (rg 1 hit). `src/nan-usage-data.ts`'s own client is retired — its test imports moved to `test/media.test.ts` asserting baseline behaviour only | repository | rg "fetchUsageReport" src/ → src/server/usage.ts only; git show 1c4cd8c:src/nan-usage.ts (pre-migration client) |
| reproducibility | Reversible by reverting its own diff | request | single-file production change + one test file |
| lane-collision | No other unit occupies `src/server/usage.ts`; unit 13 is done (merged PR #14) | repository | workflow-status 2026-12-28: features 01/02/3/13 all done; docs/fix/README.md Active table empty |
| test-scope | Unit suite (`bun run test:unit`) + typecheck; page suite untouched (no web surface change) | repository | package.json scripts; issue #15 §Acceptance names `bun run check` + unit suite |
| held-constant | The snapshot's stored shape (ok/noKey/failed + migration) must not change — `test/usage-migration.test.ts` pins it | repository | test/usage-migration.test.ts (11 assertions, green at HEAD) |

Open question — recorded in `docs/fix/15-usage-timeout-restoration/decisions.md` as Q1:

- **Q1 (scope of the fix)** — my probes show the migration lost three things on the same call:
  1. **timeout** — the core's default is 10 s (`USAGE_TIMEOUT_MS = 10000` verified); the issue's bug.
  2. **base URL** — the core injects `baseUrl` via options (`baseUrl ?? ""` in the URL template); the migrated call passes none, so the URL is relative (`/usage?…`) and `fetch() URL is invalid` — every read fails, not just the cold ones. The pre-migration client resolved it (`options.baseUrl ?? resolveValidatedBaseUrl()`, `git show 1c4cd8c:src/nan-usage.ts:112`).
  3. **attribution header** — the core's `FetchUsageOptions` takes `attribution?: Record<string,string>`; the pre-migration client sent `PROVIDER_ATTRIBUTION_HEADER` when enabled (INV-011's identity surface, `gtrabanco/pi-roam-nan-harness@<core version>`). The migrated call drops it.

  The issue's §Fix names only the timeout. Fixing only that leaves the widget 100% broken (the URL is invalid on every call). Recommended: fix all three in this unit (restore the pre-migration behaviour through the core's options); alternative: strictly the timeout + base URL (attribution is a separate surface). "Explain the options" available.

Measurements pinned: cold path 9.3–9.7 s, warm ~0.2 s (measured 2026-12-25, log in issue #7); core default 10 000 ms (imported and printed from the pinned `pi-provider-core@1.12.1` dist 2026-12-28).
