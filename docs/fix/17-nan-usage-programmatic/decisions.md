open-questions@1
id | date | type | question | blocks | search-receipt | options | route

## Recorded decisions (agent-taken, with reason)

- **D1 — 2026-12-30 — how `/nan-usage` yields the figures card with zero model rounds.**
  The platform has no page-side send interception and a `/` completion's pick only inserts text
  (`plugins/transcript/contract.web.ts:1098`; `plugins/transcript/suggestions.tsx:347-350`;
  `plugins/transcript/compact-command.ts` is the only page-side command), so the zero-round
  path is the **typed command**: `UsageCommandSource` asks the usage card open when the query
  names the command whole (`query === "nan-usage"`). The card is owned by the always-mounted
  `UsageChip` (a `useSheet()`/`usePopup()` owner is per component, so a source-owned card
  would close when the `/` list closes — `src/api/v1/web/sheet.ts:34-80`), and the request
  travels over a module-local `openUsageCard()` channel (no page slot: a boolean slot could
  stay `true` on a page where no chip is mounted and open the card unasked later). The chip's
  picker moves from the platform's `PickerShell` (private open state) to `/v1/web`'s
  `Popover`/`usePopup()` + `SheetFrame`/`useSheet()` mirroring `PickerShell`'s wide/narrow
  behaviour. Discarded: a second `showModal`/router route (not part of the platform's surface),
  a page slot as the open state (staleness), and owning the card in the source component
  (unmounts with the list).
- **D2 — 2026-12-30 — the prompt section's new routing.**
  The bare `/nan-usage` command names no tool call: the prompt says the figures card is the
  page's chip (zero tokens) and that a bare `/nan-usage` answer points at it in one line;
  the `usage` tool is reserved for a natural-language ask about the figures/commentary. The
  prompt text moves to `src/worker/usage-prompt.ts` (`usagePromptText()`) so the unit test
  can read it without loading the worker facet. Discarded: keeping the text inline in
  `worker.ts` (tests would have to load the worker facet and scrape the section).
