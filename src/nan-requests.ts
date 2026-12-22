/**
 * The NaN request pipeline (recycled from pi-nan-provider's factory, issues
 * #21/#63/#73/#116 guard, #3/#34/#49 classifier, #52/#69/#89 sanitizer) wired
 * to Pi Roam's provider shape: one composition that wraps pi-ai's request code
 * of an API with the shared defense chain. Composition order (outermost →
 * classifier rewrites errors, middle → reasoning-only guard watches raw
 * chunks, innermost → sanitizer rewrites outgoing payloads) mirrors
 * pi-nan-provider's factory exactly; the plugin's worker facet wraps each
 * streaming API factory with this once.
 */

import type { ProviderStreams } from "@earendil-works/pi-roam/v1/worker";
import { withContextOverflowClassification } from "./context-overflow-classifier.ts";
import { chatCompletionsToolPolicyFor, isDedicatedModelId, responsesTwinBaseId } from "./fetch-models.ts";
import { sanitizeOpenAICompatPayload } from "./openai-compat-sanitizer.ts";
import { REASONING_ONLY_BREAKER_THRESHOLD, withReasoningOnlyStreamGuard } from "./reasoning-only-stream-guard.ts";
import { isObject } from "./value-utils.ts";

/** pi-ai streaming API used by the Responses route models. */
const RESPONSES_API = "openai-responses";

/** Whether the model's effective compat asks pi-ai for streaming usage. */
function modelSupportsUsageInStreaming(model: unknown): boolean {
	if (!isObject(model)) return false;
	const compat = model.compat;
	return isObject(compat) && compat.supportsUsageInStreaming === true;
}

/** Whether the model's effective compat sends `max_completion_tokens` (#34). */
function modelSendsMaxCompletionTokens(model: unknown): boolean {
	if (!isObject(model)) return false;
	const compat = model.compat;
	return isObject(compat) && compat.maxTokensField === "max_completion_tokens";
}

/** Whether the model's effective compat declares the Anthropic cache-control format (#1). */
function modelDeclaresCacheControlFormat(model: unknown): boolean {
	if (!isObject(model)) return false;
	const compat = model.compat;
	return isObject(compat) && compat.cacheControlFormat === "anthropic";
}

/** Whether the model's effective compat honors the 1h cache ttl (#1). */
function modelSupportsLongCacheRetention(model: unknown): boolean {
	if (!isObject(model)) return false;
	const compat = model.compat;
	return isObject(compat) && compat.supportsLongCacheRetention === true;
}

/**
 * The chat tool policy the model's live row and catalog pin ask for (#101
 * addendum, #110, #114): pi-ai's `openai-completions` speaks
 * `/v1/chat/completions` only, and a row whose `function_calling_endpoints`
 * omits it answers 400 `param=tools` there. A model on the responses route
 * never takes the chat policy; a dedicated endpoint id drops tools for good.
 */
export function modelToolDropOptions(model: unknown): {
	dropTools: boolean;
	dropToolsUnlessEffortNone: boolean;
} {
	if (!isObject(model) || typeof model.id !== "string") return { dropTools: false, dropToolsUnlessEffortNone: false };
	if (model.api === RESPONSES_API) return { dropTools: false, dropToolsUnlessEffortNone: false };
	if (isDedicatedModelId(model.id)) return { dropTools: true, dropToolsUnlessEffortNone: false };
	const policy = chatCompletionsToolPolicyFor(model.id);
	return {
		dropTools: policy === "drop",
		dropToolsUnlessEffortNone: policy === "drop-unless-effort-none",
	};
}

/**
 * Rewrites the outgoing payload through the strict-schema sanitizer, chains a
 * caller-supplied `onPayload` after it, and rewrites a `-responses` twin's
 * `model` field to its base id (#114: the upstream only knows the base id).
 */
export function wrapApiForStrictSanitization(api: ProviderStreams): ProviderStreams {
	const withSanitizer = <TOptions extends object | undefined>(options: TOptions, model: unknown): TOptions => {
		const userOnPayload = isObject(options) ? (options.onPayload as unknown) : undefined;
		return {
			...((options ?? {}) as Record<string, unknown>),
			onPayload: async (payload: unknown) => {
				const modelId = isObject(model) && typeof model.id === "string" ? model.id : "";
				const dedicated = isDedicatedModelId(modelId);
				let sanitized = sanitizeOpenAICompatPayload(payload, {
					preserveStreamOptions: modelSupportsUsageInStreaming(model),
					preserveMaxCompletionTokens: modelSendsMaxCompletionTokens(model),
					preserveCacheControl: modelDeclaresCacheControlFormat(model),
					preservePromptCacheRetention: modelSupportsLongCacheRetention(model),
					...modelToolDropOptions(model),
					...(dedicated ? { dedicated: true } : {}),
				});
				if (isObject(sanitized) && typeof sanitized.model === "string") {
					const base = responsesTwinBaseId(sanitized.model);
					if (base && base !== sanitized.model) {
						sanitized = { ...sanitized, model: base };
					}
				}
				if (typeof userOnPayload === "function") {
					const userResult = await (userOnPayload as (p: unknown, m: unknown) => unknown)(sanitized, model);
					return userResult ?? sanitized;
				}
				return sanitized;
			},
		} as TOptions;
	};

	return {
		...api,
		stream: (model, context, options) => api.stream(model, context, withSanitizer(options, model)),
		streamSimple: (model, context, options) => api.streamSimple(model, context, withSanitizer(options, model)),
	};
}

/**
 * The full defense chain for one API's request code, in pi-nan-provider's
 * composition order (classifier outermost, reasoning-only guard middle,
 * sanitizer innermost; the guard reads raw response chunks via
 * `onProviderStreamEvent`, never `onPayload`).
 */
export function nanGuardedApi(api: ProviderStreams): ProviderStreams {
	return withContextOverflowClassification(
		withReasoningOnlyStreamGuard(wrapApiForStrictSanitization(api), {
			threshold: REASONING_ONLY_BREAKER_THRESHOLD,
			providerId: "nan",
		}),
	);
}
