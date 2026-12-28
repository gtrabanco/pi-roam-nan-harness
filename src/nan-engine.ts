/**
 * The NaN engine seams installed through `pi-provider-core` at module load.
 *
 * One import of this module is the provider's whole registration with the
 * core: the runtime profile (env families, sidecars, settings, measured
 * gateway signals), the catalog access (the shipped snapshot rows plus the
 * measured accessors the core's request chain asks for) and the catalog meta
 * (source, fetch date, model count) the debug report renders.
 *
 * The core never imports this package's generated snapshot or its measured
 * facts: every answer travels through the installed seams. `activateProfile`
 * is the single parameter surface — the core throws loudly when a module
 * reads env or a sidecar without an active profile, so the profile installs
 * here, before any facet reads the core.
 */

import type { GeneratedModelEntry } from "pi-provider-core";
import { activateProfile, setCatalogAccess, setCatalogMeta } from "pi-provider-core";
import { DEFAULT_NAN_BASE_URL } from "./base-url.ts";
import { chatCompletionsToolPolicyFor } from "./fetch-models.ts";
import { GENERATED_CATALOG_META, NAN_GENERATED_MODELS } from "./nan-catalog.generated.ts";
import {
	isDedicatedModelId,
	MEASURED_PINS,
	NON_CHAT_MODEL_IDS,
	responsesTwinBaseId,
} from "./nan-catalog.ts";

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
		/** The identity the core's attribution header answers (INV-011). */
		packageName: "pi-roam-nan-harness",
		signals: {
			// Measured gateway facts this package's own classifiers key on.
			genericBadRequest: "Invalid request. Check your request parameters.",
			coldCacheCeilingTokens: 200_000,
			truncationMarker: "nan_truncation",
		},
	} as const;
}

/** Install every core seam this package owns (idempotent). */
export function installNanEngine(): void {
	activateProfile(nanProfile());
	setCatalogAccess({
		// The shipped snapshot is field-compatible with the core's entry shape
		// (INV-006); the one narrowing is `promptCache.short`, which the emitted
		// trio rows always carry numerically.
		generatedModels: NAN_GENERATED_MODELS as readonly GeneratedModelEntry[],
		nonChatModelIds: () => NON_CHAT_MODEL_IDS,
		isDedicatedModelId,
		responsesTwinBaseId,
		chatCompletionsToolPolicyFor,
		measuredPins: new Map(Object.entries(MEASURED_PINS)),
	});
	setCatalogMeta({
		source: GENERATED_CATALOG_META.source,
		fetchedAt: GENERATED_CATALOG_META.fetchedAt,
		modelCount: GENERATED_CATALOG_META.modelCount,
	});
}

// Extension load: every facet that imports this module gets the profile, the
// catalog access and the meta installed before its first core read.
installNanEngine();
