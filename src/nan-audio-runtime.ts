// The server half of the NaN audio contract: the core's audio engine
// (`pi-provider-core/pi-roam`'s `defineRoamAudioEngine`) over the NaN
// configuration in `src/server/audio.ts`. Kept out of that data module so the
// worker facet's server-safe path can read the config without resolving the
// engine's Node-facing root (the browser page build bundles the facets).

import { PROVIDER_ATTRIBUTION_HEADER, providerAttributionHeaderValue } from "pi-provider-core";
import { defineRoamAudioEngine } from "pi-provider-core/pi-roam";
import { nanAudioConfig } from "./server/audio.ts";

/** The NaN audio engine: the core's `transcribe`/`speak` over the NaN config. */
export const nanAudioEngine = defineRoamAudioEngine({
	...nanAudioConfig(),
	attribution: { [PROVIDER_ATTRIBUTION_HEADER]: providerAttributionHeaderValue() ?? "" },
});
