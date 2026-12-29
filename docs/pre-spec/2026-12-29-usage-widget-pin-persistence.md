```text
pre-spec@1
id | 2026-12-29-usage-widget-pin-persistence
request | "Usage widget pin does not persist: WidgetShown page slot has no stored record (pin lost on every reload)"
shape | fix
elicitor | glm (z.ai GLM family — qdiv0/unlimited:z.ai/glm-5.3-flash)
implementer | glm (qdiv0/unlimited:z.ai/glm-5.3-flash — this session's tier; exception-ladder tier-1 binding selects glm per the router)
same-family | one family available in this session's router; degradation recorded here instead of hiding it
questions | Q1 — answered 2026-12-29: option (a), the full-page literal reload (the owner's selection, ask form `963d3318-e627-457a-a0be-569e5b72d035`); see the unit folder's decisions.md D1
```

Checklist — one row per applicable bank row (family `fix` + `any`):

| field | value | provenance | receipt |
|---|---|---|---|
| reproducer | The pin writes no storage record: `src/web/usage.tsx:55` declares the slot with `initial` and no `stored`, and `SlotStorage` semantics (`page-slot.d.ts`) keep an unstored slot in page state only, so every reload resets to `initial=false`. Observable in the real Chromium the page suite runs in: after the switch is toggled, `localStorage` holds no `pi.page-slot:…widget-shown` record (today); the acceptance's red test asserts it does | repository | `src/web/usage.tsx:55-58` · `node_modules/@earendil-works/pi-roam/dist/src/api/v1/web/page-slot.d.ts` (PageSlotOptions, StoredSlotValue) · issue #16 §Root cause |
| expected-behaviour | The slot declares `stored: { version: 1, schema: bool() }` (the issue's own §Fix, verbatim); the pin switch's set writes the per-person record (`pi.page-slot:<person>:gtrabanco.nan.widget-shown:`, `{version:1,…,value:true|false}`) through the real `bool()` schema before readers are told; a later page load reads the record and the rail draws the widget; unpin writes `false` (a record, not absence). Nothing else changes: the slot's consumers (`NanUsageSection`, the card's switch wiring), the chip picker, the transcript card (`pin=false`) | request | issue #16 §Fix + §Acceptance (the `stored` snippet and caveats are the issue's own words) |
| blast-radius | One declaration change in `src/web/usage.tsx` + the page test in `test/web-settings.test.tsx`. `WidgetShown` consumers: `rg WidgetShown src/ test/` → definition + `NanUsageSection` + `UsageCard` (same file), asserted by `test/web-settings.test.tsx` (rail section test). No server/worker surface, no messages, no contract change (`boolean` already qualifies as `StoredSlotValue`, `page-slot.d.ts`) | repository | `rg -n "WidgetShown" src/ test/` (4 hits, one file each side) · issue #16 §Root cause names the same one declaration |
| reproducibility | Reversible by reverting its own diff (one declaration + one test) | request | shape of the fix: an options addition to one `pageSlot` call and test additions |
| lane-collision | Free: feature 13's branch is fully merged into `main` (`git log main` carries commit 61cdd9e "issue #13 (#14)"; `git diff main...feat/13-adopt-pi-provider-core` is empty); no open branch or worktree touches `src/web/usage.tsx` or the page suite | repository | `git branch -a` · `git worktree list` (none) · `git diff --name-only $(git merge-base main feat/13-adopt-pi-provider-core) feat/13-adopt-pi-provider-core` (empty) · docs/ROADMAP.md Fixes table has no row for #16 |
| test-scope | Page suite (`bun run test:page`, real Chromium via `componentPage`) + full gate; unit suite untouched (no server change) | repository | `package.json` scripts (test:page = node --import @earendil-works/pi-roam/v1/testing/register … 'test/*.test.tsx') · test/web-settings.test.tsx is the page suite's only file |
| held-constant | The unstored semantics elsewhere, the picker's pin switch, the rail section's draw conditions (`shown && listed ready && rows>0`), and the transcript card (`pin=false`) — pinned by `test/web-settings.test.tsx` rail/chip/tool cases (green at HEAD 552bdda) | repository | `test/web-settings.test.tsx` rail + chip + tool-card cases · `src/web/usage.tsx` (pin=false path) |

Known mechanic to respect (issue's own caveat, `page.md` page slots): before the page knows its person, a `set` on a stored slot is **queued, not saved** (`ready()` false) — a person's deliberate switch needs no wait, and the page-test tallies keep accounting for nothing new (the set makes no server call).

Open question — Q1, asked this turn (answer recorded in the unit folder's `decisions.md` when the unit is cut):

- **Q1 (test tier for the reload arm)** — the issue's acceptance says "Page test: pin → reload → widget still in the rail; unpin → reload → gone". The tree cannot answer which tier carries it:
  1. **(a) full-page test** — `openPage` + real chrome (sign-in token in localStorage, `browser.reload()`): drive to the pin switch, reload, assert the rail. The only literal "reload"; but this repo has no full-page suite yet (no `openPage` in `test/`), the chrome driving surface is heavy, and it re-proves rail drawing the component tier already covers.
  2. **(b) storage-record page test** — extend the existing `componentPage` suite: after the switch is toggled, assert the real `localStorage` record exists (`{version:1,…,value:true}`, written through the real `bool()` schema) and turns `false` on unpin — the record a page load reads; the reload-read itself stays pi-roam's own stored-slot regression. Catches the bug exactly (today: no record at all).
  3. **(c) (b) now + tracked follow-up** — (b) in this unit; the literal reload arm filed as a tracked issue for the full-page tier.

Recorded measurements: Chromium 161 present (`CHROMIUM_BIN=$HOME/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome`, runs); risk tier of `src/web/usage.tsx,test/web-settings.test.tsx` = `standard` (risum verdict 2026-12-29, `runner ceremony tier classify --paths …`, exit 0).
