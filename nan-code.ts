// The NaN kind's request code on a session's worker: a provider whose chat
// streams ride pi-ai's openai-completions / openai-responses request code,
// each behind the shared NaN defense chain (sanitizer, reasoning-only stream
// guard, overflow classifier). It lists no models and resolves no auth of its
// own — the held provider gives both (its `authorize`); the key travels as
// the request's `apiKey`, in memory, for that request only.

import type { Api, Model, Provider } from "@earendil-works/pi-roam/v1";
import { openAICompletionsApi, openAIResponsesApi, type ProviderStreams } from "@earendil-works/pi-roam/v1/worker";
import { createNanImagesApi } from "./src/nan-images.ts";
import { nanGuardedApi } from "./src/nan-requests.ts";

/** The APIs the kind's models ride, both behind the defense chain. */
const GUARDED: Record<"openai-completions" | "openai-responses", ProviderStreams> = {
	"openai-completions": nanGuardedApi(openAICompletionsApi()),
	"openai-responses": nanGuardedApi(openAIResponsesApi()),
};

/** The request code a model of `api` rides (refused for one no NaN model carries). */
function streamsOf(api: Api): ProviderStreams {
	const made = GUARDED[api as "openai-completions" | "openai-responses"];
	if (made === undefined) throw new Error(`nan-provider: no request code for the API ${api}`);
	return made;
}

/**
 * The provider the harness's request code registry holds for the kind: its
 * streams go through the APIs' guarded code; pi-ai's `Models` lays the held
 * provider's auth (`apiKey.resolve`) and the model's endpoint (its `baseUrl`)
 * over each request before dispatch.
 */
export function nanProvider(): Provider {
	return {
		id: "nan",
		name: "NaN",
		auth: { apiKey: { name: "NaN API key", resolve: async () => undefined } },
		chatApis: ["openai-completions", "openai-responses"],
		getModels: (): readonly Model<Api>[] => [],
		stream: (model, context, options) => streamsOf(model.api).stream(model, context, options),
		streamSimple: (model, context, options) => streamsOf(model.api).streamSimple(model, context, options),
		// The image models the kind lists (`typed` on the server): the session's `generate_images`
		// fetches one for the call and dispatches here; the key travels as the request's `apiKey`,
		// laid over the options by pi-ai's `Models` (the request auth of the held provider).
		generateImages: createNanImagesApi().generateImages,
	};
}
