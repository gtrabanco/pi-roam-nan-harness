// The NaN catalog as Pi Roam sees it: the shipped snapshot cut into pi-ai
// models (`toModel`), the chat models' summaries for the kind's `models`
// list, and the image models apart (`NAN_TYPED_MODELS`). One catalog entry
// per documented model, from the pi-nan-provider snapshot; nothing is
// invented, an entry without a complete declaration is refused at build.

import type { ImageModel, Model } from "@earendil-works/pi-roam/v1/worker";
import { withProviderAttribution } from "./attribution.ts";
import { resolveValidatedBaseUrl } from "./base-url.ts";
import { NAN_GENERATED_MODELS } from "./nan-catalog.generated.ts";
import { baselineImageModels, type NAN_IMAGE_API } from "./nan-images.ts";

/** pi-ai streaming API every NaN-compatible model rides by default. */
export const NAN_COMPAT_API = "openai-completions" as const;

/** Where every NaN model's requests go (validated once, at the module's read). */
export const NAN_BASE_URL = resolveValidatedBaseUrl();

/** The provider id every model carries (pi-ai's `Model.provider`). */
export const NAN_PROVIDER_ID = "nan";

/**
 * pi-ai model ids for the account's active Dedicated GPU endpoints start with
 * this prefix (`dedicated/<endpoint_uuid>`); chat with them rides the regular
 * `/v1/chat/completions` URL with the personal key, billed to the GPU
 * balance. The prefix is the ROUTE marker, not a compat key.
 */
export const DEDICATED_MODEL_PREFIX = "dedicated/" as const;

/** Whether a pi-ai model id names a dedicated GPU endpoint. */
export function isDedicatedModelId(id: string): boolean {
	return id.startsWith(DEDICATED_MODEL_PREFIX) && id.length > DEDICATED_MODEL_PREFIX.length;
}

/** `entry`, a catalog snapshot row, as pi-ai's Model (completions-typed; the runtime api field decides the route). */
export function toModel(entry: (typeof NAN_GENERATED_MODELS)[number]): Model<"openai-completions"> {
	// The declared type stays the completions model: a twin carries runtime api
	// "openai-responses" (pi-ai dispatches on that field) — the cast is the seam.
	const api = (entry.api ?? NAN_COMPAT_API) as "openai-completions";
	const model = {
		id: entry.id,
		name: entry.name,
		api,
		provider: NAN_PROVIDER_ID,
		baseUrl: NAN_BASE_URL,
		reasoning: entry.reasoning,
		input: [...entry.input],
		cost: { ...entry.cost },
		contextWindow: entry.contextWindow,
		maxTokens: entry.maxTokens,
		...(entry.compat ? { compat: { ...entry.compat } } : {}),
		...(entry.promptCache ? { promptCache: { ...entry.promptCache } } : {}),
		...(entry.thinkingLevelMap ? { thinkingLevelMap: { ...entry.thinkingLevelMap } } : {}),
	} as Model<"openai-completions">;
	return withProviderAttribution(model);
}

/** The source both catalog cuts read: the plugin's own provider id and endpoint. */
const SOURCE = { providerId: NAN_PROVIDER_ID, baseUrl: NAN_BASE_URL } as const;

/** The shipped chat models, as `NanModels`' definitions and the models list read them. */
export const NAN_MODELS: readonly Model<"openai-completions">[] = Object.freeze(NAN_GENERATED_MODELS.map(toModel));

/**
 * The image models beside the chat ones (`flux-2-klein`, `qwen-image-2.1`),
 * riding the images API of the request code the worker loads.
 */
export const NAN_TYPED_MODELS: readonly ImageModel<typeof NAN_IMAGE_API>[] = Object.freeze(baselineImageModels(SOURCE));
