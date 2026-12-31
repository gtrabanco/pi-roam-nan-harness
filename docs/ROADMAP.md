# Roadmap

The single source of truth for feature **numbering, ordering, and dependencies**.
Every feature folder under `docs/features/<NN>-<slug>/` must have a row here, and
every row must have a folder (or be explicitly marked "scheduled").

Numbering: new units are named by their **GitHub issue** — folder
`docs/features/<issue#>-<slug>/`, and the roadmap's NN column carries the issue
number. Legacy units (`01`, `02`) predate this rule and keep their numbers.

## Features

| NN | Slug | Status | Depends on | Summary |
|----|------|--------|------------|---------|
| 01 | nan-prompt-cache-compat | done | — | Pi-ai 1.11.0 prompt-cache passthrough kept by the NaN request sanitizer and declared on the Claude trio |
| 02 | nan-usage-widget | done | 01 | NaN-styled usage widget, per-model breakdown, the pinable rail widget and the programmatic chip |
| 3 | pi-111-parity | done | 01 | pi-ai 1.11.0 parity — the Claude trio's `promptCacheKeyMode`, three measured `supportsMidConvoToolAdditions` ids, live `refreshModels` merge stamping `modelsRefreshedAt`, and the Settings "Models last refreshed" row |
| 13 | pi-provider-core-adoption | done | 01 | Swap the hand-maintained provider engine for the exact-pinned `pi-provider-core` 1.12.2 (catalog + injected NaN data stay here), fold the 2026-12-28 credit-rate deltas into the catalog notes, retire the pi-line publish inputs and the peer-law row; the pin moved to 1.12.2 with the 2026-12-30 parity bump (issue #21) |

## Fixes

| Issue | Topic | Status | Depends on | Notes |
|----|------|--------|------------|---------|
| [#21](https://github.com/gtrabanco/pi-roam-nan-harness/issues/21) | pin-bump-core-1-12-2 | done · [#24](https://github.com/gtrabanco/pi-roam-nan-harness/pull/24) |  | the engine pin moves to pi-provider-core 1.12.2 (issue #21); the catalog/usage data stays here |
| [#17](https://github.com/gtrabanco/pi-roam-nan-harness/issues/17) | nan-usage-programmatic | done · [#22](https://github.com/gtrabanco/pi-roam-nan-harness/pull/22) |  | `/nan-usage` is programmatic — the composer command opens the figures card page-side (zero model rounds); the worker prompt no longer routes the bare command to the `usage` tool (issue #17) |
| [#15](https://github.com/gtrabanco/pi-roam-nan-harness/issues/15) | usage-timeout-restoration | done · [#19](https://github.com/gtrabanco/pi-roam-nan-harness/pull/19) |  | restore the 30 s usage read (timeout + resolved base URL + attribution header) lost in the pi-provider-core migration (issue #15) |
| [#16](https://github.com/gtrabanco/pi-roam-nan-harness/issues/16) | usage-widget-pin-persistence | done · [#20](https://github.com/gtrabanco/pi-roam-nan-harness/pull/20) |  | the usage widget's rail pin survives a reload — `WidgetShown` declares `stored` (version 1, `bool()`), proven by the repo's first full-page reload test (issue #16, owner decision D1) |

## Objectives and phases (optional)

A project that wants to state its arc fills this block; a single-objective
project leaves it empty and the `## Features` table stays the whole roadmap.
