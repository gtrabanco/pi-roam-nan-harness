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
import { setCatalogAccess, setCatalogMeta } from "pi-provider-core";
import { chatCompletionsToolPolicyFor } from "./fetch-models.ts";
import { GENERATED_CATALOG_META, NAN_GENERATED_MODELS } from "./nan-catalog.generated.ts";
import {
	isDedicatedModelId,
	MEASURED_PINS,
	NON_CHAT_MODEL_IDS,
	responsesTwinBaseId,
} from "./nan-catalog.ts";
import { activateNanProfile, nanProfile } from "./nan-profile.ts";

export { nanProfile };

/** Install every core seam this package owns (idempotent). */
export function installNanEngine(): void {
	activateNanProfile();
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
