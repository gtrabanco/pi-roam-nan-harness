# NaN provider

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Built with NaN](https://nan.builders/badge/built-with-nan-compact.svg)](https://cloud.nan.builders/r/7GK06FX8)

[NaN Builders](https://cloud.nan.builders/r/7GK06FX8) (api.nan.builders) as a [Pi Roam](https://github.com/earendil-works/pi-roam) model provider plugin: `gtrabanco.nan` (title "NaN provider").

## 🚀 Quick Start

### 1. Install

From git (any machine with Pi Roam ≥ 1.10.0 — the peer range the consumed `pi-provider-core` 1.12.2 release is verified against; the core peers on `^1.11.0`, so the range covers it):

```bash
pi-roam plugin install git:github.com/gtrabanco/pi-roam-nan-harness
```

_Pin a tag to control updates: `git:github.com/gtrabanco/pi-roam-nan-harness@<tag>` (releases are cut from npm's registry — the npm `latest` dist-tag, currently `1.12.0`, names the version a tag would carry; the forge has no git tags yet, so pin after the first tagged release)._

> [!IMPORTANT]
> **npm sources are not an option yet.** On most Pi Roam installations (command-line installs via `curl | sh`), the Node runtime does not ship `npm`, so `npm:pi-roam-nan-harness` will be refused with "npm isn't available to this Pi" ([ERNDL-1375](https://linear.app/earendil/issue/ERNDL-1375)). Use the **git source** above.

### 2. Setup

1. **Get a key** from the [NaN platform](https://cloud.nan.builders/r/7GK06FX8) (user settings → API Keys).
2. **Add the provider** in Pi Roam — the make form takes the address, then the key through the kind's own sign-in flow (`api_key`).
3. **Authorize roles**: `use` (chat/models), `audio` (transcribe/speak), and `refresh`/`widget` (the Usage widget: refresh and pin it to the sidebar).

---

## ✨ What it provides

- **Chat models** — A full catalog of NaN models with measured limits, compat flags, thinking-level maps, and per-route tool pins.
- **Image models** — `flux-2-klein` and `qwen-image-2.1` via a custom `nan-images` API.
- **Dedicated GPU endpoints** — Model IDs prefixed `dedicated/<endpoint_uuid>`, billed to your GPU balance.
- **Audio tools** — `transcribe` (Whisper) and `speak` (Kokoro) as worker-side tools, and `usage` (the provider's stored usage snapshot).
- **Inline media** — pictures and sounds a reply names (a generated image, a spoken audio file) show inline under the answer: a thumbnail grid that opens a full-screen viewer, or a player.
- **Usage widget** — the connection's Settings face, the coding rail's own section and the composer's **NaN usage** chip, which opens a picker with each provider's card: the balance against the allowance with a meter, the renew line, pack credits, the cache hit rate, tokens by kind, the window's spend as a bar and the credits-per-model donut — styled after the NaN console's cards. **It is the primary, programmatic way to read the figures**: the chip's Refresh calls the provider's `refreshUsage` and its pin writes the sidebar switch from the page itself, so reading the figures, refreshing them and pinning the widget cost **zero tokens**; typing `/nan-usage` in the composer's `/` list opens that same card from the page (no agent round). The agent reads the stored snapshot and comments only when the person asks in words — the `usage` tool; a sent `/nan-usage` message points at the chip instead of calling it — and `/nan-usage widget` points at the chip's pin.
- **Defensive request chain** — OpenAI-compatible payload sanitization, reasoning-only stream guards, context-overflow classification, mid-conversation repair and the evidence taps come from the `pi-provider-core` engine (the NaN profile adds the measured gateway signals).
- **Prompt cache** — `cache_control` / `prompt_cache_retention` passthrough (e.g., for Claude models), and `prompt_cache_key` for the Claude trio (measured 2026-12-22).
- **Models refresh** — `refreshModels` runs the live `/v1/models` merge against the gateway and stamps the time, so the Settings face shows a **Models last refreshed** row ("Not yet" until a merge lands, hidden while the provider has no live catalog) with a **Refresh models** action for a reader holding Manage; `modelsRefreshedAt` reports `none` / `never` / `refreshed { at }` and a failed merge keeps the shipped catalog.
- **Provider attribution** — Adds an `X-Pi-Provider` identity header (`gtrabanco/pi-roam-nan-harness@<pi-provider-core version>`) to outgoing requests.

## ⚙️ Configuration

| Variable                          | Default                       | Meaning                                                              |
| --------------------------------- | ----------------------------- | -------------------------------------------------------------------- |
| `NAN_API_KEY`                     | —                             | The NaN `sk-` key for tests and scripts.                             |
| `NAN_BASE_URL`                    | `https://api.nan.builders/v1` | Inference base for **every NaN surface**.                            |
| `NAN_REASONING_BREAKER_THRESHOLD` | `2`                           | Consecutive reasoning-only cuts before the circuit breaker triggers. |
| `NAN_MIDCONVO_SYSTEM`             | catalog value                 | `0` turns off mid-conversation system-messages compatibility.        |
| `NAN_NO_ATTRIBUTION`              | —                             | Set (truthy) to drop the `X-Pi-Provider` attribution header.         |

_Note: Compat escape hatches (e.g. `promptCacheKeyMode`) are applied per-model through the catalog or a `models.json` override._

## 🛡️ Security

Requests stream from the session's worker, but **the key never leaves the server**. The `authorize` step answers authentication in memory for the specific request. Values carry no secret; `withSecret` zeroes the bytes it hands out; the key never reaches an error, a log, or the worker.

The base URL is validated by `pi-provider-core`'s `resolveValidatedBaseUrl` (the NaN profile carries the default): `https://` only (`http://` is accepted solely for loopback).

The request chain — OpenAI-compatible payload sanitization, reasoning-only stream guards, context-overflow classification, mid-conversation repair and the evidence taps — is `pi-provider-core`'s engine, composed over the NaN profile `src/nan-profile.ts` installs; this package keeps the NaN catalog, voices, images, usage table and prompt sections.

## 🛠️ Development

**Requirements:** Bun (the dev runtime), Node ≥ 26.15.1 (the test's second runtime and Pi Roam's plugin check).

```bash
bun install
bun run check    # tsc + bun lint + pi-roam plugin check
bun run test     # bun test over test/*.test.ts[x] (the bunfig preload covers Bun's missing Web Locks)
bun run test:node  # the same suites on Node: both runtimes stay green
bun run format   # bun fmt --write .
```

Tests hold two rules, in stone: the test code stays at most 15% of the package's source (now ~9%), and the suites
cover at least 85% of the meaningful paths with useful cases (duplicates, do-nothing and irrelevant tests are cut) —
no exceptions without a stated, proven reason.

### Live prompt-cache probe

```bash
bun run probe-prompt-cache --help
```

With `NAN_API_KEY` set, this probes the gateway for `cache_control` / `ttl: "1h"` support on the Claude trio and writes a note-ready JSON record.

### Changesets and release

```bash
bun run changeset   # add a changeset fragment
bun run release     # cut the release from merged fragments
```

## 📂 Layout

- `contract.ts`: The kind definition (object, connection, usage).
- `plugin.ts`: The plugin names (`gtrabanco.nan.<name>`).
- `nan-code.ts`: Guarded request implementation.
- `server.ts`: The server facet (sign-in, model definitions).
- `worker.ts`: The worker facet (thingHarness + audio tools).
- `web.tsx`: The web facet (make form, Settings, usage widget).
- `src/`: Catalog (`nan-catalog*.ts`), the NaN profile and engine seams (`nan-profile.ts`, `nan-engine.ts`), images, audio, usage, credentials and the facet internals (`src/server`, `src/worker`, `src/web`). The request chain (sanitizer, stream guard, overflow classifier) lives in `pi-provider-core`.

## 📜 License

MIT (declared in `package.json`).
