---
# Keys the unit's readers need (type/scope decide the triage's reading; until set, the readers fall back to the folder (type) and to the requirement count (scope)).
type: fix
scope: xs
ac-hash: 6aab69cd9fbee027f1c4bae5b3b7629b4cfb9fccc66f3bfa3a8b25ca9598509b # sha256 of the ## Specs section (S1–S4 carry the acceptance; `unit-doc section-hash`, frozen at open)
roadmap_summary: the usage widget's rail pin survives a reload — `WidgetShown` declares `stored` (version 1, `bool()`), proven by the repo's first full-page reload test (issue #16)
---

# fix/16-usage-widget-pin-persistence

> Fix specification — the usage widget's pin does not survive a reload. Cut from
> issue #16 (verbatim requests in `## Specs`); route and test-tier decision in
> `decisions.md` (Q1→D1: the reload arm is a full-page test). Registered in the
> `## Fixes` table of `docs/ROADMAP.md` and `docs/fix/README.md`.

```text
doc-provenance@1
written_by: agentic-workflow@5.0.3
schema: @gtrabanco/agentic-workflow-schema@5.0.3
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi (pi-web session)","model":{"name":"glm-5.3-flash","version":"unlimited:z.ai/glm-5.3-flash"},"reasoning_effort":"medium"}
```

```text
retention-declaration@1
path | disposition
TASKS.md | trimmable · legacy carrier
PLAN.md | trimmable
progress.md | trimmable
ACCEPTANCE.md | trimmable · legacy carrier
testing.md | trimmable
CHECKLIST.md | trimmable
BRIEF.md | trimmable
pr-body.md | trimmable
external-verify.md | trimmable
review-findings.md | trimmable
planning-findings.md | trimmable
planning-obligations.md | trimmable
planning-evidence.md | trimmable
architecture-notes.md | trimmable
research.md | kept
sources.md | kept
known-issues.md | kept
decisions.md | kept
SPEC.md | kept
```

## Issue

`#16` — tracked issue in the project's forge. The PR closes it via `Closes #16`.

## Specs

Requirements, each numbered `S#` and quoting the requester's own words verbatim
between the quote markers. Cut one requirement per distinct ask, in the order the
issue states them.

**S1 — Persist the pin: declare `stored` on the `WidgetShown` slot.**
> "Add storage to the slot:
>
> ```ts
> import { bool } from "@earendil-works/pi-roam/v1";
>
> export const WidgetShown = nanProviderWeb.pageSlot<boolean>("widget-shown", {
> 	initial: false,
> 	stored: { version: 1, schema: bool() },
> });
> ```
>
> … a slot without `stored` lives in page state only — every reload resets it to `initial` (`false`)."

**S2 — The pin switch's choice must survive a reload, and unpinning must too.**
> "The coding-rail usage widget cannot stay pinned: the person pins it ("Show-in-the-sidebar" switch on the card/chip), it shows, and on the next page load it is gone. Pinning and unpinning do not survive a reload."

**S3 — The reload arm is proven by a full-page test (owner decision D1: option (a)).**
> "Extend the page test: toggle on, reload the page stand-in, assert the rail widget still draws."
>
> Correction per D1 (owner, ask form `963d3318`): the reload arm runs on the **full-page tier** — an `openPage` suite over the real chrome with a literal `browser.reload()` — because this repo's `componentPage` stand-in has no reload primitive and clears origin storage between cases; the component suite keeps its existing rail cases.

**S4 — Acceptance (the issue's own list; the gate is `bun run check` + `bun run test`).**
> "- [ ] `WidgetShown` declares `stored` with its own version
> - [ ] Page test: pin → reload → widget still in the rail; unpin → reload → gone
> - [ ] Gate green"

## Impact

- **Callers/consumers of `WidgetShown`** (`rg WidgetShown src/ test/` → definition, `NanUsageSection`, `UsageCard` — all `src/web/usage.tsx`; assertions in `test/web-settings.test.tsx`): none change — the slot's name, initial and type stay; only its storage class changes. Existing rail cases keep passing.
- **Records:** the first write creates `pi.page-slot:<person>:gtrabanco.nan.widget-shown:` (`{version:1, lastUse, value}`) per person and device; no migration concerns (no record ever existed — the bug is the absence).
- **Platform mechanics in force** (issue's own caveat + `page.md` §page slots): before the page knows its person a `set` is **queued, not saved** (`ready()` false) — the pin switch is a person's deliberate choice, so no `ready()` wait is added anywhere; the full-page test waits for the person as the real page does (`Me` answers after first paint).
- **Consumers outside the widget:** none — the rail section reads the slot; the chip picker's switch writes the same slot (identical fix path); the transcript card passes `pin={false}` and never touches storage.
- **New test tier:** the repo's first `openPage` suite lands (test file + its `// roam-test:` server declaration). No production code carries it.

## Surfaces

- web/usage-widget (the slot declaration in `src/web/usage.tsx`)
- test/full-page (the new suite in `test/`)

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| `pi.page-slot` browser-storage records (per person, per part) | the pin's `set` writes through `bool()` at version 1; a later page load reads it back through the same declaration | P1 |
| Coding rail's usage section (`CodingRailSections` body slot, `data-nan-usage-section`) | unchanged draw path (`shown && listed ready && rows.length > 0`); now fed by the persisted record after a reload | P2 (asserted) |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| a11y | the pin switch | n/a — the switch's markup, roles and labels are unchanged (`SwitchRow` with the same label/description) |
| security-by-default | the stored value | covered — the record goes through pi-roam's schema trust boundary (`bool()` refuses foreign shapes → `initial`); no new secret, no raw storage use (platform rule: "Every piece of browser state is a page slot… never `localStorage` of your own") |
| error states | storage refused/full | covered by the platform (`set` answers, `usePageSlot`'s setter ignores it; a page load finds it gone) — no new branch owed in this repo |
| observability | n/a | n/a — no log/telemetry surface touched |
| i18n-and-copy | n/a | n/a — no strings added or changed |

## Retirements

Nothing is removed: the change is strictly additive on the slot's options and the
test tree. The superseded claim "pin lives in page state only" is replaced by the
slot's own declaration (the doc comment on `WidgetShown` already says "per
device" — with `stored` it becomes true; no prose edit is owed;
`rg "page state" src/web/usage.tsx` stays empty). No surface is orphaned by this
unit; `residual-classify --inventory` whitespace: no added surface (one option
added to an existing declaration; a new test file is not a product surface).

## Non-goals

- No version migration, no `evict` option, no per-part slots (the part is `""`).
- No change to the picker's switch, the transcript card, the rail section's draw conditions, or any server/worker surface.
- No rewrite of the existing `componentPage` cases — the component tier keeps its role (draw states, tick gating); S3's owner decision moves only the reload arm to the full-page tier.
- No general full-page test harness work beyond what this suite needs (shared server helpers are added only if `server()` requires it per `// roam-test:`).

## Risk tier

- **Tier** — `standard` · **Task Size** — `{ understood: true, contained_risk: "contained", resumable_from_diff: true, ceremony: "unit-doc", verification: "gates" }` (verdict 2026-12-29, `runner ceremony tier classify --paths src/web/usage.tsx,test/web-settings.test.tsx`, exit 0)
- **Named high-risk item** — none — not a high-tier unit (`signals: []`)

The full-page suite adds `test/*.test.tsx` paths whose executable content class is the one already classified (`standard`); the tier is read again at triage on the branch's own diff.

## Future

none — nothing was deferred by the requester. (Option (c)'s follow-up issue was
offered and not chosen; no open row.)

## Future cost

- The pin now has a **stored version** (`version: 1`): any future change to the slot's value shape must either keep `boolean` under this version or take a **new version** (a newer declaration retires every older one permanently, incl. after rollback — `page.md` page slots) or a **new name** if it stops being stored. Binding on every later unit touching `WidgetShown`.
- The repo now owns a **full-page test tier**: later page tests needing reload/multi-page follow this suite's server setup pattern.

## Applicable tests

- `bun run test:page` — the new full-page suite (`pin → reload → in the rail; unpin → reload → gone`) and the existing page cases stay green.
- `bun run test:unit` + `bun run check` — unchanged suites stay green (no server/worker change).

## Known pre-existing issues

- The `usage` read behind the card can race the endpoint's cold path historically; `test/usage-timeout.test.ts` pins the 30 s restore (issue #15, PR #19). affects: does-not-affect (this unit touches no read path; the full-page test seeds the snapshot server-side via `seedUsage` and never calls refresh).
- `componentPage` page tests run a real Chromium on this machine (`CHROMIUM_BIN` verified 2026-12-29); a machine without Chromium skips the whole page suite by `BROWSER_SKIP` — affects: does-not-affect (declared platform behaviour; the gate receipt records the skip if it happens).

## Tasks

- P1 — Declare `stored` on `WidgetShown` (`stored: { version: 1, schema: bool() }`, importing `bool` from `@earendil-works/pi-roam/v1`); nothing else in `src/web/usage.tsx` changes; the red evidence for the bug (no `pi.page-slot:*widget-shown` record written at all) lands with P2's first run before any production edit. (validator: `bun run typecheck` exits 0)
  (Implements: S1)
  - Relevant files: src/web/usage.tsx
- P2 — Full-page suite for the reload arm: a real `openPage` page signed in as the owner; seed a NaN provider thing with a stored usage snapshot (server-side writes as the page-suite server does, `test/web-settings.node.ts` helpers); drive the real chrome to the coding rail with the widget pinned (pin path: open the provider's usage card / the chip picker and toggle the real switch); assert the rail widget draws (`[data-nan-usage-section]`, `[data-nan-usage-widget]`); `browser.reload()`; assert it still draws. Second arm: pin on, `reload()` (draws), unpin via the same switch, `reload()`, assert gone. Named-route fallbacks in order, each recorded in Evidence if used: the provider's Settings face hosts the same card and switch (`web.tsx` `NanSettings` — `thingPage` target address), then the picker chip; the rail section itself is reached through the coding app (`?app=pi.coding.app`, platform's own tour pattern). (validator: `bun run test:page` exits 0 with the two new cases, red against the pre-P1 tree)
  (Implements: S3, S4, S2)
  - Relevant files: test/usage-widget-persistence.test.tsx, test/web-settings.node.ts
- P3 — Gate: `bun run check` and `bun run test` green (the page suite runs with `CHROMIUM_BIN` from the playwright cache when the shell has none); record the Evidence rows and close. (validator: `bun run check && bun run test` exits 0)
  (Implements: S4, S2)
  - Relevant files: package.json

### Planning evidence

| claim | evidence | phase |
|---|---|---|
| A stored slot's set writes a per-person `localStorage` record before readers are told (the reload contract S2 relies on) | `page-slot.js` `#write`/`set` — "Stored before the readers are told"; record name `pi.page-slot:<person>:<slot>:<part>` (`recordName`), value passes `parsedBy(stored, …)` = the `bool()` schema; `page-slot.d.ts` `SlotHandle.set` | P1 |
| A `set` before the person is known is queued, not saved (no `ready()` wait needed for a deliberate switch) | `page-slot.js` `#write` (`person === undefined → true` = queued) + `#known` flush; issue #16 caveat; `page.md` "a person's deliberate choice needn't wait" | P1 |
| `boolean` qualifies as `StoredSlotValue`; `bool()` is re-exported from `@earendil-works/pi-roam/v1` | `page-slot.d.ts` (`StoredSlotValue` union) ; `v1/index.js:7,15` re-exports `bool` from `@earendil-works/chord` (runtime export, not type-only) | P1 |
| The current code has no storage on the slot (the reproduced bug) | `src/web/usage.tsx:55-58` — options carry only `initial`; `rg stored src/web/usage.tsx` → hits only in unrelated contexts | P2 (red) |
| The full-page harness reloads really and clears nothing the test needs | `browser.d.ts` `reload()` ("Reloads the page and waits for its new document"); `open-page.js` signs the page in by a real sign-in token in `localStorage` (`SIGN_IN_STORAGE`), the same storage the slot records live in | P2 |
| Driving the real chrome to the rail is reachable with the platform's own selectors | `plugins/coding/rail-view.tsx` (`data-coding-rail`, `data-coding-section`), `coding-app.tsx` (`data-coding-app`), tour.ts's `?app=` pattern; this repo's section draws `data-nan-usage-section`/`data-nan-usage-widget` (`src/web/usage.tsx`); Settings face alternative (`web.tsx` `thingPage`) | P2 |
| The provider thing + stored snapshot can be seeded server-side as the page suite already does | `test/web-settings.node.ts` `seedUsage`/`seedCredential`/`seedRefreshed` (used by `web-settings.test.tsx` via `// roam-test: server`); page-world/open-page server writes (`storeWrites`, `thingsStore`) | P2 |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| O1 | issue #16 §Acceptance c1 / S1 | `WidgetShown` declares `stored` with its own version (1) | P1 | P1 | src/web/usage.tsx declaration | `rg -n "stored" src/web/usage.tsx` shows the stored options on WidgetShown; `bun run typecheck` exit 0 | Evidence row E-P1 | verified |
| O2 | issue #16 §Acceptance c2 / S2+S3+D1 | pin → reload → widget still in the rail; unpin → reload → gone (full-page, literal reload) | P2 | P2 | test/usage-widget-persistence.test.tsx | `bun run test:page` exit 0 with the two new cases; red before P1 (recorded) | Evidence rows E-P2 (red run + green run) | verified |
| O3 | charter standing requirement (gate) / S4 | `bun run check` + `bun run test` green before commit | P3 | P3 | scripts/local-gate.ts steps | `bun run check` exit 0; `bun run test` exit 0 | G-lines in `## Log` | verified |
| O4 | platform slot-contract invariant (page.md) | no other slot, draw state or tick gate changes; the component suite's existing cases stay green | P2 | P2 | test/web-settings.test.tsx (untouched) | `bun run test:page` — the pre-existing cases pass unchanged | E-P2 output line (suite count) | verified |

## Triaged steps

> Paste of `runner unit-route --triage 16-usage-widget-pin-persistence` (2026-12-29), verbatim. This block is the machine's authoritative step list; the lane never re-derives or reorders it.

```text
TRIAGE — 16-usage-widget-pin-persistence (fix)
Steps: plan, implement, tests, evidence, review, docs
Tiers: plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: research: trivial scope, design: trivial scope, release: not a feature
Profile: 1 applied, 1 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
relay: bootstrap-needed — no packet at .agentic-workflow/relays/16-usage-widget-pin-persistence
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/16-usage-widget-pin-persistence/ (charter → docs/fix/16-usage-widget-pin-persistence/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 16-usage-widget-pin-persistence P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/16-usage-widget-pin-persistence/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/16-usage-widget-pin-persistence", leg: "1") as the final action · legs: 4 = 3 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 16-usage-widget-pin-persistence` to PASS before writing `State: Complete`
```

## Findings

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|
| F1 | — | review-code | SUGGESTION | blocking | source | fold |
| F2 | — | review-security | SUGGESTION | blocking | source | fold |
| F3 | — | review-design | SUGGESTION | blocking | source | fold |
| F4 | — | review-a11y | SUGGESTION | blocking | source | fold |
| F5 | — | review-brand | SUGGESTION | blocking | source | fold |
| F6 | — | review-seo | SUGGESTION | blocking | source | fold |
| F7 | — | review-perf | SUGGESTION | blocking | source | fold |

## Log

- **L1** — 2026-12-29, the issue, verbatim (title + body minus the signature; the body's TS snippets indented so the quote block stays one fence):

  > #### Usage widget pin does not persist: WidgetShown page slot has no stored record (pin lost on every reload)
  >
  > ## Symptom
  >
  > The coding-rail usage widget cannot stay pinned: the person pins it ("Show-in-the-sidebar" switch on the card/chip), it shows, and on the next page load it is gone. Pinning and unpinning do not survive a reload.
  >
  > ## Root cause
  >
  > `src/web/usage.tsx` declares the widget's visibility as a plain page slot:
  >
  >     export const WidgetShown = nanProviderWeb.pageSlot<boolean>("widget-shown", {
  >     	initial: false,
  >     });
  >
  > Per `@earendil-works/pi-roam` page-slot semantics, a slot without `stored` lives in page state only — every reload resets it to `initial` (`false`). The platform supports persistence for JSON-able values: `stored: { version, schema }` (`StoredSlotValue`; `boolean` qualifies).
  >
  > ## Fix
  >
  > Add storage to the slot:
  >
  >     import { bool } from "@earendil-works/pi-roam/v1";
  >
  >     export const WidgetShown = nanProviderWeb.pageSlot<boolean>("widget-shown", {
  >     	initial: false,
  >     	stored: { version: 1, schema: bool() },
  >     });
  >
  > Caveats from the slot contract:
  > - Before the page knows its person, a `set` on a stored slot is queued, not saved — the pin switch is a deliberate person action, so no `ready()` wait is needed, but the page-test tallies must account for it.
  > - Extend the page test: toggle on, reload the page stand-in, assert the rail widget still draws.
  >
  > ## Acceptance
  >
  > - [ ] `WidgetShown` declares `stored` with its own version
  > - [ ] Page test: pin → reload → widget still in the rail; unpin → reload → gone
  > - [ ] Gate green
- **D1 correction note** — the acceptance's "page test" reads as the **full-page tier** per the owner's answer (decisions.md D1): this repo's `componentPage` stand-in cannot reload; S3 records the correction appended to the issue's words.
- **P1** — 2026-12-29 00:00 UTC, unit opened: pre-spec written (Q1), issue read via forge-read, spec cut with S1–S4, decisions.md (Q1→D1, owner answer), triage block pasted verbatim, phase-lint PASS (6/6 ×3, fingerprint fe748564), unit-doc validate ok, ac-hash recorded (sha256 of `## Specs`), indexes registered (ROADMAP § Fixes + fix README), baseline gate green (E1, E2) · commit bce215d · next: owner choice — relay legs or inline `/execute-phase --fix 16 P1`.
- **E1** — 2026-12-29, `bun run check` · exit 0 · typecheck + lint (53 files) + plugin check green; two npm-search warnings pre-exist (package.json keywords/description), not this unit's.
- **E2** — 2026-12-29, `bun run test:page` · exit 0 · 13 tests, 13 pass, 0 fail, 68726 ms — the baseline the unit must hold (CHROMIUM_BIN set to the playwright cache's Chromium 161).
- **E3** — 2026-12-29, red run of the new full-page suite against the pre-P1 tree (`stored` absent from `WidgetShown`): `node --import @earendil-works/pi-roam/v1/testing/register --test test/full-page/usage-widget-persistence.test.ts` with `PI_ROAM_BROWSER_TESTS=1` and `CHROMIUM_BIN` · exit 1 (test timeout at the wait) · `stopped waiting in the browser for: (() => { const found = Object.entries(localStorage).find(([key]) => key.startsWith("pi.page-slot:") && key.includes(":gtrabanco.nan.widget-shown:")); return found !== undefined && JSON.parse(found[1]).value === true; })()` — the pin writes no record before P1 (O2 red evidence; the switch toggled, storage stayed empty).
- **E4** — 2026-12-29, `rg -n "stored" src/web/usage.tsx` · exit 0 · `58: stored: { version: 1, schema: bool() },` (the `WidgetShown` declaration; `rg "page state" src/web/usage.tsx` empty) · `bun run typecheck` exit 0 — the P1 validator (O1).
- **E5** — 2026-12-29, `bun run test:page` · exit 0 · 14 tests, 14 pass, 0 fail — the 13 existing component cases unchanged plus the new full-page case `pins the widget: reload keeps it in the rail; unpinning and reloading drops it` (`test/full-page/usage-widget-persistence.test.ts`): pin, stored record written (`version: 1`, `value: true`), `Browser.reload()` → switch reads on and the rail's usage section+widget draw; unpin, record `value: false`, `Browser.reload()` → switch reads off and the rail widget is gone — P2 validator (O2, O4). The page suite runs with `PI_ROAM_BROWSER_TESTS=1` (full-page tier) and `CHROMIUM_BIN` from the Playwright cache.
- **E6** — 2026-12-29, `bun run check` · exit 0 · `bun run typecheck` (`tsc -p .`) + `bun lint --max-warnings 0 .` (`✓ No problems in 55 files`) + `pi-roam plugin check .` (the two pre-existing npm-search warnings: package.json keywords/description, not this unit's).
- **E7** — 2026-12-29, `bun run test` · exit 0 · `test:unit`: 63 pass · 1 skip · 0 fail across 11 files; `test:page`: 14 pass · 0 fail (13 component + 1 full-page) — the P3 validator (O3).
- **P1** — 2026-12-29, P1 done: `WidgetShown` declares `stored: { version: 1, schema: bool() }` (importing `bool` from `@earendil-works/pi-roam/v1`); nothing else in `src/web/usage.tsx` changed (O1, E4).
- **P2** — 2026-12-29, P2 done: the repo's first full-page suite lands at `test/full-page/usage-widget-persistence.test.ts` + `test/full-page/usage-widget-persistence.node.ts` (the provider thing + stored usage snapshot seed); the provider thing lives at Pi (the rail root, `path[0]` of the address) and is made by the owner person so the card draws its pin switch (the Widget tick lives on Manage); the card's real switch toggles the slot, `Browser.reload()` proves pin→reload→in the rail and unpin→reload→gone (O2, O4; E3 red, E5 green). `package.json`'s `test:page` now sets `PI_ROAM_BROWSER_TESTS=1` and runs `test/full-page/*.test.ts` beside the component suite — `test:unit`'s `./test/*.test.ts` glob does not load the full-page file. `path-protection-records@1` rows for both new files recorded in `decisions.md`.
- **P3** — 2026-12-29, P3 done: the gate green — `bun run check` (E6) and `bun run test` (E7, unit 63 pass · 1 skip · 0 fail, page 14 pass). S1–S4 satisfied; next gaps are the final review (fresh leg) and the close-out ladder (push, PR `Closes #16`, review receipt, `runner relay check` PASS).
- **V1** — 2026-12-29, `review-verify` (isolated subsession) — the acceptance run for real at 79b5f45: `bun run test:page` exit 0 (14 pass · 0 fail, 272 s, full-page persistence case 80 s with CHROMIUM_BIN from the Playwright cache), `bun run check` exit 0 (fnm Node 26.15.1), `bun run test:unit` exit 0 (63 pass · 1 skip · 0 fail); S1–S4 per-criterion table all met; only finding: the pre-existing npm-search warning (already E1/E6) — PASS.
- **R1** — HEAD 79b5f456446b, cycle 1, review-change standard-tier (fused-inline + review-verify isolated, subagent isolation degraded to fresh-context fallback per the report), verdict: PASS
  - findings: 7 axis rows, all no-finding coverage records (F1–F7, SUGGESTION, classed source/route ignore — nothing to fold)
  - manual checks: 1 — visual: pin the widget in a real build, reload, confirm the rail widget draws with expected styling (DOM assertions automated; visual quality is human-only)
- **REVIEW-RAN** — HEAD 79b5f456446bcd2f1efefd934c13c059e11ac481 | n/a | n/a | review-mark | n/a | n/a
- **GATE-RAN** — HEAD 99a0a64b63d84172f6a50b26757b1a266b56392a | bun run check && bun run test (scripts/local-gate.ts, 2/2 steps) | exit 0 | manifest 2708522e065d36311cfc9faf731a333671cf60fc4c50ad903b78a29ee956de53
- **P4** — 2026-12-31 — close-out completion recorded: PR #20 merged 2026-12-29 (forge-verified); relay packet State: Complete; relay check PASS (fingerprint 5da06ed29fd30424). The stale Next section was refreshed through the direct (typed) Next replace — gate green.

## Next

Review passed (R1, cycle 1, PASS at 79b5f45). The close-out ladder ran end to end: branch pushed (42a240d), PR [#20](https://github.com/gtrabanco/pi-roam-nan-harness/pull/20) opened with `Closes #16` and merged 2026-12-29 with the `/review-change` receipt at the PR head; the relay closed with packet `State: Complete` and `relay check` PASS (fingerprint 5da06ed29fd30424, re-verified 2026-12-31). Nothing pending on this unit.

## References

- Issue: https://github.com/gtrabanco/pi-roam-nan-harness/issues/16
- Pre-spec: `docs/pre-spec/2026-12-29-usage-widget-pin-persistence.md` (Q1 → answered)
- Platform contracts: `node_modules/@earendil-works/pi-roam/dist/src/api/v1/web/page-slot.d.ts`; `docs/page.md` §page slots (installed pi-roam 1.12.0)
- Precedent for the fix family: `docs/fix/15-usage-timeout-restoration/SPEC.md` (PR #19, merged)

## Branch

`fix/16-usage-widget-pin-persistence`

## Depends on

none — independent of every open unit (feature 13's branch is fully merged into `main`; the fix index is empty).

## Regression scope

| Scenario | Verified by |
|---|---|
| The rail section draws only when pinned (initial `false`) and the card's switch toggles it | `test/web-settings.test.tsx` "draws the coding rail's usage card once the widget is pinned, and hides it unpinned" (untouched); plus P2's unpin→reload arm on the full page |
| The picker's Refresh/picker pin path and the transcript card (`pin=false`) keep their behaviour | `test/web-settings.test.tsx` "draws the composer chip…", "draws the usage tool's card…"; run in the same suite |
| The stored usage snapshot read/refresh semantics (issues #15, #6) | `test/usage-timeout.test.ts`, `test/usage-migration.test.ts` — `bun run test:unit` |
| Type/lint/build surface | `bun run check` (`bun run typecheck` + `bun lint` + `pi-roam plugin check .`) |

n/a rows: none — the fix can regress the pin's UI behaviour, so the rows above carry it.
