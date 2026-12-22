# pre-spec — nan-prompt-cache-compat (2026-12-22)

Source: GitHub issue #1 (gtrabanco/pi-roam-nan-harness) — "Adopt pi-ai 1.11.0
prompt-cache compat in the NaN catalog (cache warming + retention UI) and probe
the remaining 1.11.0 compat flags", plus the owner's same-turn instruction:
"don't upgrade versión because it is not published package, first published
version will be 1.11.0".

## Checklist (evidence-only, no verdicts)

- [x] pi-ai 1.11.0 compat levers exist and are read by pi-ai code:
      `node_modules/@earendil-works/pi-ai/dist/providers/compat-schema.d.ts`
      (`cacheControlFormat: "anthropic"`, `supportsLongCacheRetention`,
      `promptCacheKeyMode`, `sendSessionAffinityHeaders`,
      `sessionAffinityFormat`, `supportsMidConvoToolAdditions`),
      `node_modules/@earendil-works/pi-ai/dist/api/openai-completions.js`
      (`getCompatCacheControl` gates `cache_control` blocks + `ttl:"1h"`;
      `prompt_cache_retention` sent when long + retention support).
- [x] Pi Roam Settings retention UI reads each model's `promptCache` from the
      kind's `definition`:
      `node_modules/@earendil-works/pi-roam/plugins/providers/prompt-cache-tiers.ts`
      (`tiersIn` over `model.promptCache?.[retention]`); retention choice rides
      `PromptCacheSettings` → held provider → pi-ai `cacheRetention`.
- [x] The Claude trio's generated notes already record NaN's documented
      caching statement ("Prompt caching with cache_control content blocks
      (5-minute default, or ttl 1h)", https://nan.builders/docs/models,
      checked 2026-12-11) — documented evidence for `cacheControlFormat`,
      `short: 300` and `long: 3600`.
- [x] This repo carries no catalog generator (`scripts/` has only release +
      changeset helpers); `src/nan-catalog.generated.ts` is the shipped
      runtime snapshot and `MANUAL_OVERRIDES` the declared source of truth.
      Neither `src/nan-catalog.ts` nor `src/fetch-models.ts` `toModel` copies
      `promptCache` onto the pi-ai model today.
- [x] The sanitizer (`src/openai-compat-sanitizer.ts`) rebuilds assistant
      text parts (`sanitizeAssistantContentPart`) and drops schema-silent
      top-level fields (`store`, and `stream_options` unless opted in, #4);
      `cache_control` and `prompt_cache_retention` meet exactly that pattern.
- [x] No NaN API key is available in this session → the issue's live probe
      (step 1) cannot run here; it ships as a ready-to-run script for the
      owner (`scripts/probe-prompt-cache.ts`) and stays recorded as owed.
- [x] Catalog cost is 0 per the 2026-11-17 credit-pool decision → pi-ai's
      cache-warming economics (`evaluateCacheWarming`) answer `stop`; the
      request-time cache-read savings are unaffected. Recorded, not hidden.
- [x] `package.json` / `plugin.json` are already `1.11.0` and the package is
      unpublished; the owner's instruction fixes the first published version
      there → no version bump, no changeset fragment (a `feature` fragment
      would move the version at the next `release` run).

## Open questions

- none — no questions (the issue scopes the work: primary levers, Claude
  family first, secondary probes explicitly gated on measurement; the owner's
  instruction resolves the versioning question).
