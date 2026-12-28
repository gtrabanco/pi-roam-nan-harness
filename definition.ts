// The NaN provider's `ProviderDefinition` — the one integration surface
// `pi-provider-core` validates at build time: the profile (env families,
// sidecar names, log tag, measured signals — `nan-profile.ts`), the auth
// strategy, the default base URL and the catalog baseline. Every facet and
// the contract all compose from it through the core's `pi-roam` kit.

import type { ProviderDefinition } from "pi-provider-core";
import { NAN_GENERATED_MODELS } from "./src/nan-catalog.generated.ts";
import { activateNanProfile, nanProfile } from "./src/nan-profile.ts";

// Reading the core's env families needs the profile active.
activateNanProfile();

/** The NaN provider definition (plain data, validated by the core kit). */
export const nanDefinition: ProviderDefinition = {
	profile: nanProfile(),
	auth: "stored-credential-env",
	defaultBaseUrl: nanProfile().defaultBaseUrl,
	apiKeyEnvSuffix: "API_KEY",
	catalog: {
		baseline: NAN_GENERATED_MODELS,
		loadBaseline: () => NAN_GENERATED_MODELS,
	},
	reportEndpoint: {
		envSuffix: "FEEDBACK",
		path: "/v1/feedback",
	},
};
