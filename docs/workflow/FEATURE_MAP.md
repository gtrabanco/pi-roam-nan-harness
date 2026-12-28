# Feature map

> **Seeded at bootstrap (2026-12-24), maintained by the lane's docs step.** Every
> unit that adds, changes or removes a user-facing flow updates its row in the
> same change (owner: `skills/unit-lane/references/DOCS.md`). A row whose
> evidence cell would be empty is written `none — <why>`, never a placeholder.

## The map

```text
feature-map@1
```

| flow | what-exists | how-a-user-reaches-it | evidence | status |
|---|---|---|---|---|
| Install the NaN provider | the plugin's catalog, models and tools available inside Pi Roam | `pi-roam plugin install git:github.com/gtrabanco/pi-roam-nan-harness` | `none — no install test; README § Quick Start is the documented path` | shipped |
| Sign in and authorize roles | the NaN kind's API-key sign-in, then the `use` / `audio` / `refresh` / `widget` role holds | Pi Roam make form → NaN kind sign-in → the connection's role authorizations | `test/server.test.ts` (the sign-in/credential chain) | shipped |
| Chat with NaN models | chat models with measured limits, compat flags, thinking-level maps, per-route tool pins | pick a `gtrabanco.nan` model in Pi Roam's composer | `bun run test:unit` (sanitizer + catalog suites) | shipped |
| Generate images | `flux-2-klein` and `qwen-image-2.1` via the `nan-images` API, shown inline | an image prompt naming the picture | `test/media.test.ts`, `test/inline-media.test.ts` | shipped |
| Transcribe / speak audio | the `transcribe` (Whisper) and `speak` (Kokoro) worker tools | grant the `audio` role, use the tools | `none — audio tools not covered by a suite yet` | shipped |
| Read NaN usage | balance/allowance meter, renew line, cache hit rate, tokens by kind, spend bar, per-model donut | the connection's Settings face, the coding rail's usage section, or `/nan-usage` | `test/web-settings.test.tsx` | shipped |
| Refresh and pin usage (zero tokens) | Refresh calls `refreshUsage`; the pin writes the sidebar switch — the agent is not involved | the composer's **NaN usage** chip → Refresh / **Show in the sidebar** | `test/web-settings.test.tsx` (chip, picker, refused refresh) | shipped |
| Refresh NaN models | live `/v1/models` merge stamping `modelsRefreshedAt`; the Settings face shows "Models last refreshed" (a stamp once one ran) with a **Refresh models** action | the connection's Settings face, the Manage section | `test/web-settings.test.tsx` (the row's never → refreshed transition), `test/server.test.ts` (run-and-stamp, held stamp on refusal) | shipped |
| Dedicated GPU endpoints | model ids prefixed `dedicated/<endpoint_uuid>` billed to the GPU balance | address the prefixed model id | `none — no dedicated-endpoint suite yet` | shipped |
| Provider engine | the request chain (sanitizer, stream guards, overflow classification, mid-conversation repair, evidence taps) comes from `pi-provider-core` over the NaN profile, with the NaN catalog / voices / images / usage table injected through the core's seams | transparent: the same `gtrabanco.nan` kind, sign-in, models and tools | `test/nan-engine-seams.test.ts`, `test/sanitizer-cache.test.ts`, `test/server.test.ts`, `test/web-settings.test.tsx` | shipped |
