/**
 * The NaN runtime profile for `pi-provider-core`: the single parameter surface
 * the core reads (env families, sidecar names, log tag, measured gateway
 * signals, the attribution identity). A leaf module of its own — it imports no
 * catalog data — so any module that reads the core at load can import it
 * first and find the profile active.
 */

import { activateProfile } from "pi-provider-core";

/** The documented NaN inference base (models.dev provider "nan", NaN docs). */
export const DEFAULT_NAN_BASE_URL = "https://api.nan.builders/v1";

/** The core's runtime profile for this package (measured signals, no fork). */
export function nanProfile() {
	return {
		id: "nan",
		name: "NaN",
		envPrefix: "NAN",
		sidecarPrefix: "nan",
		logTag: "[pi-roam-nan-provider]",
		settingsFile: "nan-provider.json",
		defaultBaseUrl: DEFAULT_NAN_BASE_URL,
		/**
		 * The identity the core's attribution header answers (INV-011): the repo
		 * name as the retired attribution module spelled it (npm scope included).
		 * The core appends its own package version the header value.
		 */
		packageName: "gtrabanco/pi-roam-nan-harness",
		signals: {
			// Measured gateway facts this package's own classifiers key on.
			genericBadRequest: "Invalid request. Check your request parameters.",
			coldCacheCeilingTokens: 200_000,
			truncationMarker: "nan_truncation",
		},
	} as const;
}

/** Install the profile (idempotent: the caller may install it again). */
export function activateNanProfile(): void {
	activateProfile(nanProfile());
}
