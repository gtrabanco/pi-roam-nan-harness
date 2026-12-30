---
type: feature
scope: small
roadmap_summary: A NaN-styled usage widget (credit meter, spend bar, cache rate, per-model donut) replacing the plain rows, plus a pinable rail widget and `/nan-usage widget` toggle
---

# 02 — nan-usage-widget

> One-line: rebuild the usage widget after nan.builders' usage cards — credit meter with allowance, segmented spend
> bar, cache hit rate, per-model donut and tokens — pinned permanently to the coding rail behind a toggle, and
> `/nan-usage widget [show|hide] [--days=N]` as the composer's command.

```text
doc-provenance@1
written_by: pi-web
schema: unit-doc@2
format: unit-doc@2
```

## Specs

**S1 — The widget becomes the NaN-styled card, adapted to Pi Roam.**
> El comando de pi-roam `/nan-usage` funciona pero aunque se ve, no es un widget html guapo con un gráfico tipo a lo
> que se ve en la web (la captura que te paso)… it shouldn't be exactly the same, adapted to pi-roam but can be
> similar, with nan style colors.

**S2 — The widget can be shown permanently (toggle) from the command and the card.**
> Would be nice also to support to be a widget optionally permanently viewed if possible (hide & show with
> `/nan-usage widget` default toggle and show/hide extra param optional.

## Design

- Same data, richer shape: the snapshot keeps two new facts (both optional, schema-evolved in place — the stored
  value schema is `UsageSnapshot`, a kind state member whose schema widening is additive): `credits.periodStart` /
  `periodEnd` (the billing period's bounds, for "renews" wording) and `byModel` (per-model totals from the usage
  report's `totals.by_model`: model, credits, tokens — the donut's food). The endpoint already answers both; the
  snapshot only dropped them.
- The widget is page code only: React + one CSS module with Elanor tokens (no fixed colours), the pie a plain SVG
  ring (`pathLength=100`, dasharray offsets), the spend bar a flex row of divs — no canvas, no chart library, no
  HTML-widget frame.
- Credits block: used / allowance with an Elanor `Meter` (semantic neutral < 80%, warning < 95%, negative at 95%+),
  pack credits row, the renew line from the period's end, frozen warning stays.
- Breakdown block: cache hit rate with its own thin meter, then a segmented spend bar (new input / from cache /
  responses — the shares cut from the tokens' shares of the window's credits), then the credits-per-model donut
  with its legend, the top 5 by credits and the rest folded as "Other (n)".
- Pin: `nanProviderWeb.pageSlot("widget-shown", { initial: false })` — page state per person and device (the
  chat-mode precedent; not persisted server-side). The card carries the **Show in the sidebar** switch, drawn only
  for a reader with the kind's `widget` tick; the rail section reads the same slot and draws nothing while hidden.
  `/nan-usage` (no args) draws the card; `/nan-usage widget` teaches the agent, through the kind's prompt section,
  to point at the card's switch (an agent cannot write a person's page slot — the page owns that write); `show`/
  `hide` and `--days=N` in the typed text ride along as the person's wording.
- Programmatic and token-free: the composer's `below` row gains a **NaN usage** chip (`UsageChip`), opening a
  `PickerShell` over the NaN providers held at the composer's workspace. Each row draws the provider's card from
  its live `usage` member, and carries the same Refresh (`refreshUsage` through `useAction`, the `refresh` tick)
  and pin switch (`widget` tick) — everything the page can do alone. No agent round participates, so reading,
  refreshing and pinning cost **zero tokens**; the command now opens the card page-side (issue #17) and the
  agent's `usage` read stays opt-in for commentary (issue #17's routing).
- The agent-facing text of `/nan-usage` keeps its meaning: a bare command calls nothing — the card is the page's.

## Non-goals

- No 24h/30d window switcher in the widget (the Refresh action keeps `days`; a fuller window picker stays open).
- No live endpoint call from the page (the snapshot stays a person-refreshed read).
- No new dependency, no chart library.

## Tasks

- P1 — Contract: widen `UsageSnapshot` (`credits.periodStart/periodEnd`, `byModel`), add the `widget` tick (v1
  declaration, replacing none), snapshot the new fields server-side, keep old snapshots valid (validator: `tsc` +
  unit tests green).
- P2 — Web: the styled widget + CSS module (tokens only), the pin slot (`WidgetShown`), the card switch gated by
  the `widget` tick, the rail section honouring it (validator: `npm run test:page` green).
- P3 — Command + prompt section wording for `widget`; messages for every new string (validator: page test for the
  suggestions list stays green).
- P4 — Gates: `npm run check && npm test` (validator: all green; `pi-roam plugin check` gate passes with the
  pre-existing README-heading warning only).

## Log

- **L1** — 2026-12-23, the request, verbatim (joined):
  `El comando de pi-roam /nan-usage funciona pero aunque se ve, no es un widget html guapo con un gráfico… It
  shouldn't be exactly the same, adapted to pi-roam but can be similar, with nan style colors. Would be nice also
  to support to be a widget optionally permantly viewed if possible (hide & show with /nan-usage widget default
  toggle and show/hide extra param optional`.
- **D1** — 2026-12-23 — the pin is a page slot (`gtrabanco.nan.widget-shown`, per person and device), written by
  the card's switch; the rail section only reads it. An agent never writes a person's page state, so
  `/nan-usage widget` asks the agent to point at the card's switch (the kind's prompt section says so).
- **D2** — 2026-12-23 — no version bump: `UsageSnapshot`'s new members are optional (older stored rows validate),
  the `widget` tick joins the kind's v1 declaration (verified: `NanModels.evolve` refuses a duplicate tick, the
  v1-with-widget declaration installs; the page kernel re-admits on first use). Version stays 1.11.0 with the
  unpublished-package note from 01's S6 still standing.
- **D3** — 2026-12-23 — charts are React + CSS only: Elanor's `Meter` for the two meters, a flex bar of divs for
  the spend, a plain SVG ring (`pathLength=100`) for the donut. No canvas, no chart library, no HTML-widget frame.
- **E1** — 2026-12-23, `tsc -p .` · exit 0 · the widened snapshot and the new-byModel rows type-check across both
  `toModel`-independent modules (contract, server snapshot, web card).
- **E2** — 2026-12-23, `biome check --error-on-warnings .` · exit 0 · 49 files clean.
- **E3** — 2026-12-23, `npm run test:unit` · exit 0 · 27 pass / 0 fail / 1 skipped (the pre-existing skip).
- **E4** — 2026-12-23, `npm run test:page` · exit 0 · 8 pass / 0 fail on `test/web-settings.test.tsx`: the styled
  card draws (credits head, kinds, cache meter), a refused refresh keeps the stored card, the Make form is intact,
  the pin switch hides without the `widget` tick and returns with it, the tool card draws pinless, `/nan-usage`
  still inserts from the composer, and the rail draws the widget when pinned and nothing when not.
- **E5** — 2026-12-23, `pi-roam plugin check .` · exit 0 · the pre-existing README-heading warning only.
- **E7** — 2026-12-23, `npm run test:page` (chip case added) · exit 0 · 9 pass / 0 fail: the composer chip draws,
  its picker opens over the provider rows, and the picker's Refresh (a refused read) lands its error line —
  page-driven, no tool call. (`PickerShell` was the picker's shell until issue #17 moved the chip to its own
  `Popover`/`SheetFrame`.)
- **E8** — 2026-12-23, `tsc -p .` + `biome check --error-on-warnings .` · exit 0 · clean after the chip landed.
