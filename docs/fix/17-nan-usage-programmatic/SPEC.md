---
# Keys the unit's readers need (type/scope decide the triage's reading; until set, the readers fall back to the folder (type) and to the requirement count (scope)).
type: fix
scope: small
ac-hash: d0dcbfde4d742d3495e900b177670e526f8aa52f918fe532e377f8eff3dc8a11
roadmap_summary: `/nan-usage` is programmatic — the composer's command opens the figures card page-side (zero model rounds) and the worker prompt no longer routes the bare command to the `usage` tool (issue #17)
---

# fix/17-nan-usage-programmatic

> Fix specification for issue #17. Cut from the issue (verbatim requests in `## Specs`).
> The unit doc is the plan: the planning ledgers (`### Planning evidence`,
> `### Obligations`) are frozen here, the `## Acceptance criteria` section carries
> the acceptance, and the `## Log` carries every receipt.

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
planning-obligations.md | trimmable
planning-evidence.md | trimmable
architecture-notes.md | trimmable
research.md | kept
sources.md | kept
known-issues.md | kept
decisions.md | kept
SPEC.md | kept
```

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0
schema: @gtrabanco/agentic-workflow-schema@5.1.0
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
```

## Issue

`#17` — tracked issue in the project's forge
(https://github.com/gtrabanco/pi-roam-nan-harness/issues/17). The PR closes it
via `Closes #17`.

## Specs

Requirements, each numbered `S#` quoting the requester's own words verbatim
between the quote markers, in the order the issue states them.

**S1 — The chip and the picker are the primary, documented way to read usage.**
> "1. Make the chip and the picker the primary, documented way to read usage (they already exist; verify they survive the migration end-to-end)."

**S2 — Keep `UsageCommandSource` in the `/` list; the agent reads and comments only on a natural-language ask.**
> "2. Keep `UsageCommandSource` in the composer's `/` list so typing `nan-usage` surfaces the entry, and have the prompt section stop stretching the command into an agent task: `/nan-usage` inserts text/opens the chip path; the agent only reads and comments when the person asks in words."

**S3 — `USAGE_PROMPT` no longer trains "on such a message, call the tool" for the bare command.**
> "3. Revisit the `USAGE_PROMPT` wording so it no longer trains \"on such a message, call the tool\" for the bare command."

**S4 — `/nan-usage` from the composer produces a figures card with zero model rounds.**
> "- [ ] `/nan-usage` from the composer produces a figures card with zero model rounds"

**S5 — Agent commentary only on a natural-language ask.**
> "- [ ] Agent commentary only on a natural-language ask (prompt section no longer routes the bare command to the tool)"

**S6 — Page test covers the chip path opening the picker and refreshing without an agent call.**
> "- [ ] Page test covers the chip path opening the picker and refreshing without an agent call"

**S7 — Gate green.**
> "- [ ] Gate green"

## Acceptance criteria

One observable, testable criterion per `S#`; each names the check that proves it.

- **AC-S1** — `README.md`'s Usage widget bullet documents the chip/picker as the primary way to read the figures and `/nan-usage` as the page-side command (zero tokens); proven by `rg -n "NaN usage" README.md` finding the bullet with the `/nan-usage` sentence and `bun run test:page` staying green.
- **AC-S2** — The composer's `/` list still offers `nan-usage` (typing it surfaces the entry); proven by `bun run test:page`, case `offers the /nan-usage command in the composer's / list`.
- **AC-S3** — The worker prompt text carries no instruction to call the `usage` tool for the bare `/nan-usage` command and names the chip as the figures' page-side path; proven by `bun run test:unit`, `test/usage-command.test.ts` (RED against the pre-change text).
- **AC-S4** — Typing `/nan-usage` in the composer draws the figures card with zero model rounds; proven by `bun run test:page`, the new case `opens the usage card when the composer's /nan-usage command is typed`, asserting the card draws and `page.calls.log` holds no session/agent call.
- **AC-S5** — The prompt names the `usage` tool only for a natural-language ask about the figures; proven by `bun run test:unit`, `test/usage-command.test.ts`.
- **AC-S6** — The page test covers the chip path opening the picker and refreshing, asserting the only call the page makes is the provider's `refreshUsage`; proven by `bun run test:page`, case `draws the composer chip and its picker; Refresh runs the write through the page`.
- **AC-S7** — `bun run check` exits 0 and `bun run test` exits 0 (unit + page suites green).

## Impact

- **`worker.ts` (prompt section):** `USAGE_PROMPT`'s text moves to `src/worker/usage-prompt.ts` (`usagePromptText()`), the module the unit test reads; the section's key (`nan_usage`) and the `thingHarness` wiring stay. The NaN prompt section is the only consumer.
- **`src/web/usage.tsx`:** the chip's picker moves from `PickerShell` to `/v1/web`'s `Popover` + `usePopup()` (wide) and `SheetFrame` + `useSheet()` (narrow) so its open state is driven by the page — the platform's `PickerShell` keeps its open state private; the picker's body (`UsagePickerRows`) and the chips' `data-nan-usage-chiprow` rows are the same components. A module-local request channel (`openUsageCard()`) lets the `/nan-usage` command source ask the chip to open the card. `WidgetShown`, `NanUsageSection`, `UsageWidget`, `UsageToolResult`, `UsageActions` and the Settings face (`web.tsx`) are untouched.
- **Consumers of `UsageChip`:** `web.tsx` (`composerPart` `below` slot) — the props stay `ComposerButtonProps`; the chip still draws nothing without NaN providers.
- **Consumers of `UsageCommandSource`:** `web.tsx` (`composerPart` `suggestions` slot, `kind: "text"`) — the reported item is unchanged (`key`/`label`/`insert`); the source additionally asks the card open when the query names the command whole.
- **Docs:** `README.md`'s Usage widget bullet states the shipped behaviour (`/nan-usage` opens the card page-side; the agent reads and comments only when asked in words). `CHANGELOG.md` is generated by the release script from the changeset fragment; this unit adds a `.changesets/` fragment only.
- **No server/contract/schema change:** `contract.ts`, `src/server/*` and `src/worker/usage-tool.ts` keep their shapes.

## Surfaces

- web/usage-composer (the chip's picker + the `/nan-usage` command source in `src/web/usage.tsx`)
- worker/nan-prompt (the `nan_usage` prompt section text)
- test/web-settings (the page suite's usage cases)
- docs/README (the Usage widget bullet)

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| Composer `below` slot (`UsageChip`, registered in `web.tsx`) | owns the usage card's open state page-side (`usePopup()`'s `Popover` wide, `SheetFrame` narrow) and answers the `/nan-usage` request channel | P2 |
| Composer `suggestions` slot (`UsageCommandSource`, `/` list `kind: "text"`) | keeps reporting the `nan-usage` item; when the query names the command whole, requests the card open | P2 |
| Worker harness part's NaN prompt section (`worker.ts` `thingHarness`) | renders `usagePromptText()` — the rewritten routing (chip primary, bare command calls no tool, natural-language ask reads the snapshot) | P1 |
| Release fragments (`.changesets/`) | a `fix` fragment for issue #17 | P3 |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| a11y | the chip's trigger button and the card popup | covered — the trigger keeps its `data-nan-usage-chip` button and the popup keeps an `aria-label` (`t("usageChip")`), as `PickerShell`'s `title` did; the card's inner markup is unchanged |
| security-by-default | the new request channel | covered — module-local page code only (no storage, no slot record, no call); it carries no data and opens a card the reader may already open with the chip |
| error states | the card's Refresh | covered — the existing `UsageActions`/`useAction` refusal line is unchanged; the page test asserts the refusal path still draws `[data-error-line]` |
| observability | n/a | n/a — no log/telemetry surface touched |
| i18n-and-copy | the page's strings | covered — no new string key; the chip/popup keep `messages.usageChip`, the command hint keeps `messages.usageCommandHint`; the prompt section is agent-facing plain English (pi-roam@1.12.0 `target-api.md` line 469) |

## Retirements

Nothing is removed from the tree: the change is strictly additive on the prompt
module and the composer wiring, and the superseded instruction lives only inside
`USAGE_PROMPT`'s text (replaced in P1 — `rg -n "On such a message, call" worker.ts
src/` → 0 hits after P1). The `PickerShell` import leaves `src/web/usage.tsx`
(`rg -n "PickerShell" src/` → 0 hits) because the chip owns its popover now; the
component itself stays in the platform. A computed surface inventory
(`runner residual-classify --inventory --base main`) is the anti-divergence
receipt: the added surface is `src/worker/usage-prompt.ts`, consumed by
`worker.ts` and `test/usage-command.test.ts` in the same change (no orphan).

## Non-goals

- No `/nan-usage` **send** interception: the transcript composer's send path has no
  plugin extension point in pi-roam 1.12.0 (`compactAsked` is the only page-side
  command, PE-004); the zero-round path is the typed command opening the card
  (S4) — a *sent* `/nan-usage` message still reaches the agent, answered without a
  tool call (S3/S5).
- No change to the `usage` tool (`src/worker/usage-tool.ts`), the server read
  (`src/server/usage.ts`), the snapshot contract or the usage-rendering parts of the
  card (credits, meters, calendar, donut).
- No rewrite of the existing page cases: the Settings face, rail section,
  transcript card and `/` list cases keep their assertions (S6 adds the calls-log
  assertion to the chip case, nothing else).
- No new prompt-template thing, no worker slash rewrite (the `SlashRewrites` slot is
  the prompt plugin's own — issue #17 §Diagnosis), no `session.md`/platform change.
- No pin behaviour change (`WidgetShown` untouched; issue #16 shipped it).

## Risk tier

- **Tier** — `standard` · **Task Size** — `{ understood: true, contained_risk: "contained", resumable_from_diff: true, ceremony: "unit-doc", verification: "gates" }` (verdict 2026-12-30, `ceremony tier classify --paths worker.ts,src/worker/usage-prompt.ts,src/web/usage.tsx,test/usage-command.test.ts,test/web-settings.test.tsx`, exit 0)
- **Named high-risk item** — none — not a high-tier unit (`signals: []`)

## Future

none — nothing was deferred by the requester.

## Future cost

- **The card's open state is now the chip's own popover** (`usePopup()`/`useSheet()` in
  `src/web/usage.tsx`), not `PickerShell`'s: a later unit that wants a third entrance
  to the card reuses `openUsageCard()` and the chip's popover, not a second
  `PickerShell`. Binding on every later unit touching the usage picker.
- **The prompt text is a named module** (`src/worker/usage-prompt.ts`): any later
  wording change edits `usagePromptText()` and its assertions in
  `test/usage-command.test.ts` in the same change — the unit test pins the routing,
  not the prose.

## Applicable tests

- `bun run test:unit` — `test/usage-command.test.ts` (the prompt section's routing), plus
  every existing unit case.
- `bun run test:page` — `test/web-settings.test.tsx`: the chip's picker + Refresh
  (now with the calls-log assertion) and the new `/nan-usage` query → card case; every
  existing component case and the full-page persistence suite stay green.
- `bun run check` — typecheck + lint + `pi-roam plugin check .`.

## Known pre-existing issues

- `pi-roam plugin check .` prints two npm-search warnings (`package.json` keywords
  missing `pi-roam-plugin`, description differing from `plugin.json`) — affects:
  does-not-affect (pre-existing, outside this unit's paths).
- `componentPage` page tests need `CHROMIUM_BIN` on this machine (Playwright cache
  `chromium-1260/chrome-linux64/chrome`) — affects: does-not-affect (declared machine
  prerequisite, set for every page run of this unit).
- `pi-roam plugin check` needs Node ≥ 26.15.1; the stock shell node is 26.13.0 —
  affects: does-not-affect (the fnm default 26.15.1 is exported first for the gate).

## Tasks

- P1 — Move the prompt text out of `worker.ts` into `src/worker/usage-prompt.ts` (`usagePromptText()`), rewrite it so the bare `/nan-usage` command calls no tool (the chip is the figures' page-side path) and the `usage` tool is only for a natural-language ask; wire `worker.ts`'s `USAGE_PROMPT` section to it; add `test/usage-command.test.ts` asserting the routing (RED against the pre-P1 text first). (validator: `bun run test:unit` exits 0)
  (Implements: S3, S5, S2)
  - Relevant files: worker.ts, src/worker/usage-prompt.ts, test/usage-command.test.ts
- P2 — Give the composer card a page-side open path: the chip owns the picker (`/v1/web` `Popover` + `usePopup()` wide, `SheetFrame` + `useSheet()` narrow) over one shared `UsagePickerRows`, the `/nan-usage` command source requests the card open when the query names the command whole, and the page suite asserts `/nan-usage` draws the card with no agent/session call plus the chip's Refresh calling only the provider's `refreshUsage`. (validator: `bun run test:page` exits 0)
  (Implements: S4, S6, S2)
  - Relevant files: src/web/usage.tsx, test/web-settings.test.tsx
- P3 — Docs, release fragment and closure: `README.md`'s Usage widget bullet describes the shipped path, a `.changesets/` fix fragment for issue #17, the obligations ledger closed with the validators run in the foreground, and the gate green. (validator: `bun run check && bun run test` exits 0)
  (Implements: S1, S7)
  - Relevant files: README.md, .changesets/

### Planning evidence

| id | authority-kind | claim | source | freshness | affected-decision-or-obligation |
|---|---|---|---|---|---|
| PE-001 | platform-contract | A composer `/` completion's pick can only insert text: `TextItem` carries `key/label/hint/score/insert`, and the pick calls `insert(item.insert, …)` | pi-roam@1.12.0 `plugins/transcript/contract.web.ts` lines 1098-1104 (TextItem); `plugins/transcript/suggestions.tsx` lines 347-350 (the pick inserts `item.insert`) | sampled 2026-12-30 (installed pi-roam 1.12.0) | O4 (design of the zero-round path) |
| PE-002 | platform-contract | `/v1/web`'s `Popover` root takes a caller's `usePopup()` answer, and `usePopup()` exposes `onOpenChange` so a component can open its own popover | pi-roam@1.12.0 web api popup module, lines 44-60 (`usePopup`); overlay-wrappers.ts lines 46-58 (`rootOf`, the `popup` prop); web api exports (`Popover`, `usePopup`) | sampled 2026-12-30 (installed pi-roam 1.12.0) | O4, O7 |
| PE-003 | platform-contract | `useSheet()` is per component (`useId` owner): a sheet opened by a component that unmounts closes — so the card must be owned by an always-mounted component (the chip), never by the `/` source (mounted only while the list is open) | pi-roam@1.12.0 web api sheet module, lines 34-80 (`useSheet`, per-owner ids); `plugins/transcript/suggestions.tsx` lines 96-112 (the list renders `Matching` only while the trigger matches) | sampled 2026-12-30 | O4 |
| PE-004 | platform-contract | The transcript composer intercepts only `/compact` page-side (`compactAsked`); the worker's slash rewrite only rewrites the send's text before the model round — a *sent* `/nan-usage` always costs a model round, so the zero-round path is the typed command opening the card | `plugins/transcript/compact-command.ts` lines 1-22; `plugins/transcript/session-composer.tsx` lines 238-262; `plugins/mentions/contract.worker.ts` lines 129-133 | sampled 2026-12-30 | O4 (why the card opens on the typed command, not on a send) |
| PE-005 | repo-code | `USAGE_PROMPT` instructs the model to call the `usage` tool on the `/nan-usage` message — the routing this issue retires | `worker.ts:32-42` | sampled 2026-12-30 | O3 |
| PE-006 | repo-test | `componentPage` exposes `page.calls.log` — every contract method the page called — so "without an agent call" is observable in the page suite | pi-roam@1.12.0 testing page-calls declaration, lines 2-12 (`PageCall`, `PageCalls.log`); `test/web-settings.test.tsx:337-360` (the chip case) | sampled 2026-12-30 | O4, O5 |
| PE-007 | repo-code | The `/nan-usage` entry inserts `/nan-usage ` and typing `nan-usage` reports one item; `rankLabel` gates it on `score > 0` | `src/web/usage.tsx:52-78`; `test/web-settings.test.tsx:290-315` | sampled 2026-12-30 | O2 |
| PE-008 | platform-doc | Agent-facing prompt text is plain English; page strings go through the plugin's `messages` translator | pi-roam@1.12.0 `target-api.md` line 469; `messages.ts` | sampled 2026-12-30 | O3, O8 (copy) |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| O1 | issue #17 §Direction 1 / S1 | the chip and the picker are documented as the primary usage path and stay working end-to-end | P3 | P3 | README.md, src/web/usage.tsx | `rg -n "/nan-usage" README.md` matches 1 line naming the page-side command; `bun run test:page` exits 0 | Evidence row E-P3 | verified |
| O2 | issue #17 §Direction 2 / S2 | the composer's `/` list still offers `nan-usage` (typing it surfaces the entry) | P2 | P2 | src/web/usage.tsx | `bun run test:page` exits 0 with the pre-existing `/nan-usage` list case unchanged | Evidence row E-P2 | verified |
| O3 | issue #17 §Direction 3 / S3+S5 | the worker prompt section no longer routes the bare `/nan-usage` command to the `usage` tool; the `usage` tool is for a natural-language ask only | P1 | P1 | src/worker/usage-prompt.ts, worker.ts | `bun run test:unit` exits 0 (`test/usage-command.test.ts`); RED against the pre-P1 text | Evidence rows E-RED-P1, E-P1 | verified |
| O4 | issue #17 §Acceptance c1 / S4 | typing `/nan-usage` in the composer opens the figures card with zero model rounds (no session/agent call) | P2 | P2 | src/web/usage.tsx | `bun run test:page` exits 0 (case `opens the usage card when the composer's /nan-usage command is typed`) and `page.calls.log` carries no session/agent call | Evidence row E-P2 | verified |
| O5 | issue #17 §Acceptance c3 / S6 | the page test covers the chip path opening the picker and refreshing without an agent call | P2 | P2 | test/web-settings.test.tsx | `bun run test:page` exits 0 and the chip case asserts the calls log carries only the provider's `refreshUsage` | Evidence row E-P2 | verified |
| O6 | issue #17 §Acceptance c4 / S7 | `bun run check` + `bun run test` green before commit | P3 | P3 | scripts/local-gate.ts steps | `bun run check` exits 0; `bun run test` exits 0 | G lines in `## Log` | verified |
| O7 | regression (charter standing requirement) | the Settings face, rail section, transcript card, chip picker and `/` list keep their behaviour | P2 | P2 | src/web/usage.tsx, test/web-settings.test.tsx | `bun run test:page` exits 0 with every pre-existing case unchanged | Evidence row E-P2 (suite counts) | verified |
| O8 | charter standing requirement (consumer-visible surface) | a changeset fragment ships the change | P3 | P3 | .changesets/ | a `.changesets/2026-12-30-fix-*.md` fragment exists naming issue 17 | Evidence row E-P3 | verified |

## Triaged steps

> Paste of `runner unit-route --triage 17-nan-usage-programmatic` (2026-12-30),
> verbatim. This block is the machine's authoritative step list; the lane never
> re-derives or reorders it.

```text
TRIAGE — 17-nan-usage-programmatic (fix)
Steps: plan, implement, tests, evidence, review, docs
Tiers: plan: cheap, implement: cheap, tests: strong, evidence: strong, review: strong, docs: cheap
Skipped: research: trivial scope, design: trivial scope, release: not a feature
Profile: 1 applied, 1 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
relay: bootstrap-needed — no packet at .agentic-workflow/relays/17-nan-usage-programmatic
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/17-nan-usage-programmatic/ (charter → docs/fix/17-nan-usage-programmatic/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 17-nan-usage-programmatic P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/17-nan-usage-programmatic/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/17-nan-usage-programmatic", leg: "1") as the final action · legs: 4 = 3 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `bunx -y @gtrabanco/agentic-workflow@$(awk -F'"' '/"version"/{print $4; exit}' "${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}/npm/node_modules/@gtrabanco/pi-agentic-workflow/package.json") relay check 17-nan-usage-programmatic` to PASS before writing `State: Complete`
```

## Findings

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|

## Log

- **L1** — 2026-12-30, the issue, verbatim (title + body; the trailing signature line omitted):

  > #### `/nan-usage` must be programmatic (zero tokens): chip + command source as the primary path; agent route stays opt-in for commentary
  >
  > ## Symptom
  >
  > `/nan-usage` behaves as an agent round: the send reaches the worker's prompt section, the model decides, calls the `usage` tool, then answers. A figures-lookup that should take seconds spends thinking time and tokens. Pre-migration (pi-nan-provider) it was programmatic/logical; after the core adoption (#13) it routes through the model.
  >
  > ## Diagnosis (platform-checked, no code changed)
  >
  > - The current `/nan-usage` path is orchestration-by-prompt: `USAGE_PROMPT` (worker.ts) instructs the model to call the `usage` tool. Even with a fast snapshot this is a model round.
  > - The plugin already carries the token-free path, built pre-migration and kept through it: the **NaN usage chip** (composer `below` slot, `UsageChip`) and the `/`-list **command source** (`UsageCommandSource`, inserts the command text). Both run entirely on the page: `useThings` + `useAction` over the person's holds (`refreshUsage`, the pin) — no agent, no tokens.
  > - **Not viable:** intercepting the `/nan-usage` send via `SlashRewrites`. It is a single-slot registry, already owned by the prompt-templates plugin (`part.contribute(SlashRewrites, templateRewrite(...))` in pi-roam's `plugins/prompt/worker.ts`); a second contribution is reported and left out — our rewrite would never run, and competing for the slot would break `/` templates.
  >
  > ## Direction (no model in the loop for figures)
  >
  > 1. Make the chip and the picker the primary, documented way to read usage (they already exist; verify they survive the migration end-to-end).
  > 2. Keep `UsageCommandSource` in the composer's `/` list so typing `nan-usage` surfaces the entry, and have the prompt section stop stretching the command into an agent task: `/nan-usage` inserts text/opens the chip path; the agent only reads and comments when the person asks in words.
  > 3. Revisit the `USAGE_PROMPT` wording so it no longer trains "on such a message, call the tool" for the bare command.
  >
  > Blocked by #15: with the snapshot parked in `failed`, even the chip's card shows only the error line.
  >
  > ## Acceptance
  >
  > - [ ] `/nan-usage` from the composer produces a figures card with zero model rounds
  > - [ ] Agent commentary only on a natural-language ask (prompt section no longer routes the bare command to the tool)
  > - [ ] Page test covers the chip path opening the picker and refreshing without an agent call
  > - [ ] Gate green
- **P1** — 2026-12-30 18:47 UTC, unit opened: branch `fix/17-nan-usage-programmatic`, spec cut with S1–S7 (verbatim) and the `## Acceptance criteria` section frozen (ac-hash d0dcbfde), both planning ledgers cut in-doc (PE-001…PE-008; O1…O8 `planned`), `## Risk tier` pasted from `ceremony tier classify --paths worker.ts,src/worker/usage-prompt.ts,src/web/usage.tsx,test/usage-command.test.ts,test/web-settings.test.tsx` (verbatim: `standard`, `signals: []`), `## Triaged steps` pasted verbatim from `unit-route --triage 17-nan-usage-programmatic`, `unit-doc validate` ok, ROADMAP Fixes row written through `roadmap fixrow --expect f6a2d853…`, fix README row added (no writer exists for that index), decisions.md records D1/D2; provenance stamp written by `unit-doc provenance` with the semver base `5.1.0` standing for the canary train `5.1.0-canary.20261230.1` (the runner `verify` refuses the canary string as `malformed-version`) · commit 889ab94.
- **E1** — 2026-12-30, RED for P1: `bun test test/usage-command.test.ts` against the extracted pre-change prompt text · exit 1 · 1 pass · 3 fail — the retired routing sentence "On such a message, call …" and the missing chip/natural-language-ask wording failed as the reproducer.
- **E2** — 2026-12-30, P1 validator: `bun test test/usage-command.test.ts` · exit 0 · 4 pass · 0 fail; `bun run typecheck` exit 0; `bun lint --max-warnings 0 .` → `✓ No problems in 57 files`.
- **P2** — 2026-12-30 18:55 UTC, P1 done: the prompt section's text lives in `src/worker/usage-prompt.ts` (`usagePromptText()`, `USAGE_PROMPT_KEY`), `worker.ts` renders it through the same module; the bare `/nan-usage` command calls no tool and the `usage` tool answers a natural-language ask only (O3) · commit b19e7e6.
- **E3** — 2026-12-30, RED for P2: the new page case (`--test-name-pattern="opens the usage card"`) run against the pre-P2 `src/web/usage.tsx` (stashed) · exit 1 · hung at `waitFor` "the figures card" — `document.querySelector("[data-nan-usage]")` was null: the `/nan-usage` query opened no card before the change.
- **E4** — 2026-12-30, P2 validator: `bun run test:page` · exit 0 · 15 pass · 0 fail (14 component cases + the full-page persistence suite; the new case `opens the usage card when the composer's /nan-usage command is typed, with no agent call` draws the card with `page.calls.log` empty, and the chip case asserts the log holds only `refreshUsage`) — O2, O4, O5, O7.
- **P3** — 2026-12-30 19:00 UTC, P2 done: `UsageChip` owns the card (`/v1/web` `Popover` + `usePopup()` wide, `SheetFrame` + `useSheet()` narrow) and answers `openUsageCard()`; `UsageCommandSource` requests the card open when `query === USAGE_COMMAND`; the picker's rows stay `ChipRow`; `PickerShell` leaves the file · commit bfcbf18.
- **E5** — 2026-12-30, P3 evidence: `rg -n "/nan-usage" README.md` · exit 0 · one line naming the page-side `/nan-usage` command and the natural-language ask; `bun run changeset -- --type fix --issue 17 --text …` wrote `.changesets/2026-12-30-fix-b56452b8.md` — O1, O8.
- **P4** — 2026-12-30 19:01 UTC, P3 done: `README.md`'s Usage widget bullet describes the shipped path, the changeset fragment added · commit 59e3591.
- **G1** — 2026-12-30, HEAD 59e3591dcf4fc92bc3604eb5181949c1512dd49b, `bun run check` (with fnm Node 26.15.1 first) · exit 0 · `bun run typecheck` + `bun lint --max-warnings 0 .` (57 files, no problems) + `pi-roam plugin check .` (two pre-existing npm-search warnings, not this unit's) — O6.
- **G2** — 2026-12-30, HEAD 59e3591dcf4fc92bc3604eb5181949c1512dd49b, `bun run test` (`CHROMIUM_BIN` set to the Playwright cache's Chromium 1260) · exit 0 · `test:unit`: 67 pass · 1 skip · 0 fail across 12 files (the skip is the pre-existing model-provider auth case); `test:page`: 15 pass · 0 fail (14 component + 1 full-page) — O6. Both steps also ran as the `local-gate-result@1` receipt (`gate-receipt run`, exit 0, verdict `pass`, 2/2 steps).
- **GATE-RAN** — HEAD 59e3591dcf4fc92bc3604eb5181949c1512dd49b | `bun run check && bun run test` (scripts/local-gate.ts, 2/2 steps) | exit 0 | manifest 58da38c77cc69df232700cf129f5f26f5f8580c83e7038fee0490a428aacebf9
- **P5** — 2026-12-30 19:15 UTC, close-out opened: branch `fix/17-nan-usage-programmatic` pushed (pre-push secret-scan PASS · 591 added lines · 0 findings) and PR [#22](https://github.com/gtrabanco/pi-roam-nan-harness/pull/22) opened against `main` with `Closes #17`; the ROADMAP `## Fixes` row settled to `done · [#22](…)` through `roadmap fixrow --expect 9f8732d4…` (every other cell preserved) and the fix README row set to `done`.
- **L2** — 2026-12-30, correction batch `corr-1` from the 2026-12-30 EXTERNAL VERIFY receipt (NEEDS-DECISION, 1 blocker): (a) the blocker — `UsageChip` mirrors the platform picker shell's narrowing guard (`if (narrow && popup.open) popup.onOpenChange(false);` before the narrow/sheet branch, with the shell named by path, keeping `rg "PickerShell" src/` at 0); (b) the advisory — `docs/features/02-nan-usage-widget/SPEC.md`'s two stale routing assertions cut at their supersedence lines, keeping the hero supersedence block · commit (see corr-1 commit below).
- **E-CO1** — 2026-12-30, CO-1 validator: `rg -n "agent's way in" docs/features/02-nan-usage-widget/SPEC.md` · exit 1 (0 hits); `rg -n "one outstanding line" · exit 1 (0 hits); the supersedence wording (§9 Roadmap summary and the hero block, lines 56-58) intact (rg matches at 56-58 and 105).
- **E-CO2** — 2026-12-30, CO-2 validator: the new page case `keeps the usage chip's card closed across a narrow→wide viewport crossing` — RED before the fix at head (AssertionError `the card stays closed on widen`, with narrow→wide reproducing the reopen), GREEN after (1 pass); `componentPage` phone-top probe: chip press opens the sheet's picker (green, `CO-2a`); typing-command-at-mount probe green (a controlled probe shape, not the shipped path); `bun run check` exit 0 (typecheck + `bun lint` 57 files no problems + `pi-roam plugin check` with the two owned warnings); `bun run test` exit 0 — `test:unit` 67 pass · 1 skip · 0 fail, `test:page` 16 pass · 0 fail (15 pre-change + 1 new crossing case; full-page suite green separately). Gate receipt (scripts/local-gate.ts, fnm Node 26.15.1, `CHROMIUM_BIN` Playwright 1260): verdict `pass`, 2/2 steps.
- **P6** — 2026-12-30, corr-1 committed (fix + tests + 02 cuts + the corr-1 ledger with verified rows + the 2026-12-30 external-verify receipt beside the SPEC as evidence).

## Next

none — the unit shipped and its findings were triaged 2026-12-30 (F1–F3 went the inline correction batch; F4, the kit's auth-per-model skip, is the host kit's own correct skip).

## References

- Issue: https://github.com/gtrabanco/pi-roam-nan-harness/issues/17
- PR: https://github.com/gtrabanco/pi-roam-nan-harness/pull/22 (`Closes #17`)
- Platform contracts (installed pi-roam 1.12.0): its transcript plugin's `contract.web.ts` (composer parts, `TextItem`), its web api popup and sheet modules, `plugins/things/picker-shell.tsx`
- Precedents: `docs/fix/16-usage-widget-pin-persistence/SPEC.md` (PR #20), `docs/fix/15-usage-timeout-restoration/SPEC.md` (PR #19)
- Usage widget feature: `docs/features/02-nan-usage-widget/SPEC.md`

## Branch

`fix/17-nan-usage-programmatic`

## Depends on

none — issue #15 (the 30 s usage read) is merged (PR #19); #16 is independent and its branch is open on its own.

## Regression scope

| Scenario | Verified by |
|---|---|
| The Settings face, rail section and transcript card draw the same snapshot as before | `test/web-settings.test.tsx` existing cases, `bun run test:page` |
| The chip's picker still opens on the chip press, shows each provider's row and its Refresh, and draws a refusal line | `test/web-settings.test.tsx` "draws the composer chip and its picker; Refresh runs the write through the page" |
| `/nan-usage` still surfaces in the composer's `/` list with the same key/label/insert | `test/web-settings.test.tsx` "offers the `/nan-usage` command in the composer's `/` list" |
| The stored usage snapshot read/refresh semantics are untouched (issue #15) | `test/usage-timeout.test.ts`, `test/usage-migration.test.ts` |
| The pin's persistence (issue #16) is untouched | `test/full-page/usage-widget-persistence.test.ts` |
| Type/lint/plugin-check surface | `bun run check` |

## Correction batch corr-1 (2026-12-30) — from EXTERNAL VERIFY (receipt 2026-12-30)

**Order of business.** One batch, queried from external-verify.md; one recheck over its blockers; a second pass only if the same blocker persists.

**A. 02-nan-usage-widget's two stale assertions (advisory → wording-cut):**
- `docs/features/02-nan-usage-widget/SPEC.md:50-51` — "show/`hide and --days=N…` ride along as the person's wording" stands beside the same doc's 53-56 supersedence; cut at the supersedence line.
- `docs/features/02-nan-usage-widget/SPEC.md:57-58` — the live-table row `E4` names the retired "call `usage`, one outstanding line": cut at the superseded segment (the live table row survives, the stale routing sentence goes).

**B. The popover guard family (blocker):** `UsageChip` drops the platform's `PickerShell` narrowing guard — its stage-3 conclusion "widening again doesn't reopen the card unasked" carries the picker's whole narrow→wide story, yet the chip's own state never contained it: `popup.open` survives the narrow crossing. Mirror the guard before the narrow/sheet branch (`if (narrow && popup.open) popup.onOpenChange(false);`), exactly as `PickerShell` does it, so the card closes at narrow and passes the system test.

**C. 17's own green sweep (S3):** after the fix, re-run `rg -n "On such a message, call" worker.ts src/` → 0 hits; `rg -n "PickerShell" src/ worker.ts` → 0 hits (my in-file comment must not reintroduce the literal token — name it in the comment without the exact literal); `bun run check` + `bun run test` full gat; page suite cases count parity (15 pre-fix → 16 postfix: +1 crossing case).

### Planning evidence (corr-1)

| id | authority-kind | claim | source | freshness | affected-decision-or-obligation |
|---|---|---|---|---|---|
| CPE-1 | platform-code | `PickerShell` closes its open popover at the narrow crossing and leaves it closed on widen (`picker-shell.tsx:33-34`) | node_modules…picker-shell.tsx sampled 2026-12-30 | affected row B |
| CPE-2 | platform-code | `/v1/web` Popover root is open-state controlled by the caller's `usePopup()` answer (`overlay-wrappers.ts:85-92`) | sampled 2026-12-30 | affected row B |

### Obligations (corr-1)

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---|---|---|---|---|---|---|---|---|
| CO-1 | EV receipt 2026-12-30 (advisory) + S1/S2 | 02's live-table PROSE and the 50-51 page wording no longer assert the retired routing | P1 | P1 | docs/features/02-nan-usage-widget/SPEC.md | `rg -n "agent's way in" docs/features/02-nan-usage-widget/SPEC.md` → 0 hits while the doc's own supersedence line (53-56) stays; `rg -n "one outstanding line" docs/features/02-nan-usage-widget/SPEC.md` → 0 hits | validator stdout | verified — both rg runs exit 1 (no matches) |
| CO-2 | EV receipt 2026-12-30 (blocker) + S3/S4 | the chip's card stays closed across a narrow→wide crossing (no unasked reopen), and open-on-phone still works | P1 | P1 | src/web/usage.tsx, test/web-settings.test.tsx | new page case `the chip's card stays closed across a narrow→wide crossing` passes; the phone-top probe (setViewport PHONE first) still opens the card; `bun run check` + `bun run test` exit 0 | validator stdout | verified — crossing case RED at head pre-fix, GREEN after; phone-top probe green; gate pass 2/2 |
