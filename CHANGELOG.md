# Changelog

## [1.12.0] - 2026-12-28

### Added

- The provider engine is now pi-provider-core 1.12.1: the NaN catalog, voices, images, usage and prompt sections stay here, while the defensive request chain, host adapters and factory come from the core; the pi-line version policy and the pi_align publish inputs are retired. (#13)

## [1.11.3] - 2026-12-25

### Fixed

- The bun-compat postinstall patch no longer breaks bun 1.5.0 installs: inlined imports moved to the module top so existsSync resolves on CI and consumer installs. (#10)

## [1.11.1] - 2026-12-25

### Added

- # 2026-12-22 usage-widget-media-tools - The kind's Settings face: a usage widget (credits, tokens in/cache share/out, requests) fed by `GET /v1/usage` with the stored key, and a Manage **Refresh** (`refreshUsage({ days })`) writing the snapshot per provider thing. - The kind's acting half: `pi__nan__nan__transcribe` (an audio file of the session's machine, its text via Whisper) and `pi__nan__nan__speak` (text spoken by Kokoro into a file of the session's uploads), behind the kind's `audio` tick; audio rides the call as bytes, the key never leaves the server. - Typed image models (`flux-2-klein`, `qwen-image-2.1`) are listed beside the chat models and ride `generate_images` through the provider's own code (`generateImages` wired to the shared defense chain); preview is the transcript card, as the model tools'. - The make form (address + key via the kind's own flow) and the Settings part (`web.tsx`), the kind registered as configuration with the interface's heading.
- Inline media under replies (pictures as a thumbnail grid with the full-screen viewer, sounds as players) from the local paths an answer names; transcript cards for the NaN tools (`speak`'s audio player, `transcribe`'s text, `usage`'s rows); a NaN usage section in the coding rail with Refresh; and `/nan-usage` in the composer's list feeding the `usage` tool's card — plus the audio tools' declared names fixed to the harness's verb form (they were refused as "no kebab-case verb", so `transcribe`, `speak` and the new `usage` tool now install). *(Superseded 2026-12-30, issue #17: typing `/nan-usage` in the composer now opens the figures card page-side with zero model rounds; the agent answers from the stored snapshot only when asked in words.)*
- The NaN usage goes programmatic: a **NaN usage** chip under the composer opens a picker over the provider's live card (balance meter, cache rate, tokens by kind, spend bar, per-model donut) whose Refresh calls `refreshUsage` and whose switch pins the widget to the coding rail — all page-side, so reading, refreshing and pinning cost zero tokens. The agent reads the stored snapshot and comments when the person asks for it in words.
- The NaN usage widget rebuilt after the NaN console's usage cards: the balance against the allowance with a warning meter, the renew line, pack credits, the cache hit rate with its own meter, tokens by kind, the window's spend as a segmented bar and the credits-per-model donut with its legend (Elanor tokens only; no chart library). The snapshot now also keeps the billing period's bounds and the per-model rows from the endpoint, and `/nan-usage widget` asks for the card with its pin: the card's **Show in the sidebar** switch keeps the widget pinned in the coding rail on that device until it is switched off.
- pi-ai 1.11.0 parity: the Claude trio declares promptCacheKeyMode "enabled" and three measured ids declare supportsMidConvoToolAdditions (ported from pi-nan-provider's on-record probe), refreshModels runs the live /v1/models merge stamping modelsRefreshedAt, and the Settings face shows a "Models last refreshed" row with Refresh models. (#3)

### Fixed

- Lower the Pi Roam peer range from `^1.11.0` to `^1.10.0`; keep server-only modules out of the web facet's bundle (the Make form named the flow through `src/server/sign-in.ts`, pulling `pi-roam/v1/server` into a bundle that refuses it); import `useState` in `web.tsx` (the web facet crash "Can't find variable: useState" on opening the provider's page); fix the Settings face's two dead readings — the window row calling `t.usageWindowDays(...)` (now `t("usageWindowDays", n)`), and the Refresh action bound to a non-existent `edit` tick (now the Usage tick's own `refreshUsage`), plus the missing `usageRefreshing` message; add the page stand-in e2e suite (`test/web-settings.test.tsx`, run by `npm test` through `test:page`) and include `*.tsx` in the tsconfig so `tsc` checks the web facet; the Make form proposes the provider's default name `NaN Builders`.

## [1.11.0] - 2026-12-22

### Added

- NaN Builders as a Pi Roam model provider: the shipped catalog with measured
  facts, the strict-schema sanitizer, the reasoning-only stream guard and the
  overflow classifier, and the two image models. MAJOR.MINOR aligned with Pi
  Roam 1.11.0, the release line this plugin is verified against.
