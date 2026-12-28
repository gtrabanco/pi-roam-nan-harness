// The NaN catalog as Pi Roam sees it: the shipped snapshot cut into pi-ai
// models (`toModel`), the chat models' summaries for the kind's `models`
// list, and the image models apart (`NAN_TYPED_MODELS`). One catalog entry
// per documented model, from the pi-nan-provider snapshot; nothing is
// invented, an entry without a complete declaration is refused at build.

import type { ImageModel, Model } from "@earendil-works/pi-roam/v1/worker";
import { activateNanProfile, DEFAULT_NAN_BASE_URL } from "./nan-profile.ts";
import { resolveValidatedBaseUrl, withProviderAttribution } from "pi-provider-core";
import { NAN_GENERATED_MODELS } from "./nan-catalog.generated.ts";
import { baselineImageModels, type NAN_IMAGE_API } from "./nan-images-data.ts";

/** pi-ai streaming API every NaN-compatible model rides by default. */
export const NAN_COMPAT_API = "openai-completions" as const;

export { DEFAULT_NAN_BASE_URL };

// The core refuses an env read without an active profile: installing it here
// (idempotent) keeps this module's eager catalog reads self-contained.
activateNanProfile();

/**
 * Where every NaN model's requests go: the core's validated base URL for the
 * active profile, resolved once at first use (the profile installs just above,
 * so the read is safe; the base URL is cached for the process).
 */
let baseUrl: string | undefined;
export function nanBaseUrl(): string {
	return (baseUrl ??= resolveValidatedBaseUrl());
}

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

/**
 * Live endpoint IDs classified as non-chat and excluded from the registered
 * model set. Keys are model ids; values are provenance reasons citing the
 * source that designated the endpoint as non-chat — MCP-bridge territory
 * (embedding / rerank / TTS / STT / image or video generation), not chat
 * catalog models (issue #15).
 */
export const NON_CHAT_MODEL_IDS: Readonly<Record<string, string>> = {
	"qwen3-embedding":
		"embedding endpoint (https://nan.builders/docs/models, checked 2026-10-01) — not a chat model",
	rerank: "rerank endpoint (https://nan.builders/docs/models, checked 2026-10-01) — not a chat model",
	kokoro: "text-to-speech (TTS) endpoint (https://nan.builders/docs/models, checked 2026-10-01) — not a chat model",
	whisper:
		"speech-to-text (STT) endpoint (https://nan.builders/docs/models, checked 2026-10-01) — not a chat model",
	"flux-2-klein":
		"image generation endpoint (https://nan.builders/docs/models, checked 2026-10-01) — not a chat model",
	"qwen-image-2.1":
		"image-generation model (text→image; output modality image) documented in https://nan.builders/docs/models and https://nan.builders/openapi.json (checked 2026-09-29) — not a chat model, out of the static chat catalog (models.dev reports limit.output 0)",
	"minimax-h3":
		'video-generation model (output modality video): listed by the live GET https://api.nan.builders/v1/models with owned_by "nan" (checked 2026-11-10) next to flux-2-klein and qwen-image-2.1, and models.dev (vercel/minimax/minimax-h3, "MiniMax H3", https://models.dev/api.json, checked 2026-11-10) reports output video — not a chat model',
} as const;

/**
 * Measured pins that beat the wire, keyed by model id (issue #101 S6): the
 * endpoint is authoritative for limits, but it can advertise a boundary it
 * does not enforce. `mimo-v2.6-flash` reports 1,050,000 while four probes
 * (issue #73, 2026-12-11) all answered HTTP 200 with `prompt_tokens: 1,048,570`
 * and a truncated tail — the gateway clamps input at 2^20. One cell, one model,
 * with its citation: not a policy for second-guessing the endpoint.
 */
export const MEASURED_PINS: Readonly<Record<string, { contextWindow?: number; maxTokens?: number }>> = {
	"mimo-v2.6-flash": { contextWindow: 1_048_576 },
};

/** Apply a measured pin over the wire's numbers for one id. */
export function applyMeasuredPin<T extends { id: string; contextWindow?: number; maxTokens?: number }>(
	model: T,
	pinId: string = model.id,
): T {
	const pin = MEASURED_PINS[pinId];
	if (!pin) return model;
	const next = { ...model };
	if (pin.contextWindow !== undefined) next.contextWindow = pin.contextWindow;
	if (pin.maxTokens !== undefined) next.maxTokens = pin.maxTokens;
	return next;
}

/** Chat tool policy verdict for one model id (`CatalogAdapter`, issues #110/#114). */
export type ChatCompletionsToolPolicy = "keep" | "drop" | "drop-unless-effort-none";

/** Catalog ids whose chat tools are accepted only at effort `none` (issue #110). */
export function catalogToolPolicyPins(): ReadonlySet<string> {
	const ids = new Set<string>();
	for (const entry of NAN_GENERATED_MODELS) {
		if (entry.toolsRequireEffortNone === true) ids.add(entry.id);
	}
	return ids;
}

/** Catalog ids whose chat function tools are rejected at every effort (issue #110). */
export function catalogToolPolicyNeverOnChatPins(): ReadonlySet<string> {
	const ids = new Set<string>();
	for (const entry of NAN_GENERATED_MODELS) {
		if (entry.toolsNeverOnChat === true) ids.add(entry.id);
	}
	return ids;
}

/**
 * Policy with no live `/v1/models` row loaded (the session serves the catalog
 * from the persisted store cache, issue #114): the catalog pins answer for the
 * models NaN measured, everything else keeps the unmeasured `keep` fallback.
 */
export function catalogFallbackToolPolicy(modelId: string): ChatCompletionsToolPolicy {
	if (catalogToolPolicyPins().has(modelId)) return "drop-unless-effort-none";
	if (catalogToolPolicyNeverOnChatPins().has(modelId)) return "drop";
	return "keep";
}

/** Base chat id of a `-responses` twin (issue #114), else undefined. */
export function responsesTwinBaseId(modelId: string): string | undefined {
	if (!modelId.endsWith("-responses")) return undefined;
	const entry = NAN_GENERATED_MODELS.find((candidate) => candidate.id === modelId);
	return entry?.twinBaseId;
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
		baseUrl: nanBaseUrl(),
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
const SOURCE = { providerId: NAN_PROVIDER_ID, get baseUrl() { return nanBaseUrl(); } } as const;

/** The shipped chat models, as `NanModels`' definitions and the models list read them. */
export const NAN_MODELS: readonly Model<"openai-completions">[] = Object.freeze(NAN_GENERATED_MODELS.map(toModel));

/**
 * The image models beside the chat ones (`flux-2-klein`, `qwen-image-2.1`),
 * riding the images API of the request code the worker loads.
 */
export const NAN_TYPED_MODELS: readonly ImageModel<typeof NAN_IMAGE_API>[] = Object.freeze(baselineImageModels(SOURCE));
