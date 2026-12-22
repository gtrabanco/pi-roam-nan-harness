// The NaN model provider kind (data only): one configurable model provider
// kind carrying its connection and a finished sign-in, in the providers
// plugin's compatible kind's shape (`implements: ModelProvider`), held with
// `use` by the agents that may send models through it. Every facet imports
// this file.

import { bool, editor, map, method, nul, obj, oneOf, opt, str, union, unknown } from "@earendil-works/pi-roam/v1";
import { AttemptId } from "@earendil-works/pi-roam/v1/auth";
import { ModelProvider } from "@earendil-works/pi-roam/v1/providers";
import { nanProviderPlugin } from "./plugin.ts";

/** One request header's value, or none (`null` clears it). */
const HeaderValue = union([str({ max: 2000 }), nul()]);

/** A partial connection change: each field given is set, `null` clears it, one left out stays. */
export const ConnectionPatch = obj({
	baseUrl: opt(union([str({ min: 1, max: 2000 }), nul()])),
	api: opt(union([oneOf("openai-completions", "openai-responses"), nul()])),
	headers: opt(union([map(HeaderValue), nul()])),
	authHeader: opt(union([bool(), nul()])),
});

/** A partial connection change (see `ConnectionPatch`). */
export type ConnectionPatch = {
	baseUrl?: string | null;
	api?: "openai-completions" | "openai-responses" | null;
	headers?: Record<string, string | null> | null;
	authHeader?: boolean | null;
};

/**
 * The NaN model provider (`gtrabanco.nan-provider.nan`): its connection (the
 * documented inference endpoint by default), whether its credential needs
 * sign-in again, and the Manage methods the settings face shows. Its models
 * are the shipped catalog; its image models are listed beside the chat ones.
 */
export const NanModels = nanProviderPlugin.thing("nan", {
	implements: ModelProvider,
	version: 1,
	make: { atLeast: editor, for: "people" },
	state: {
		baseUrl: str({ min: 1, max: 2000 }),
		api: oneOf("openai-completions", "openai-responses"),
		authHeader: bool(),
	},
	methods: {
		/** Changes the connection's address (Manage's): an https URL (the key travels only over TLS). */
		setConnection: method(ConnectionPatch, unknown()),
	},
	ticks: {},
	input: obj({
		baseUrl: opt(str({ min: 1, max: 2000 })),
		api: opt(oneOf("openai-completions", "openai-responses")),
		attempt: opt(AttemptId),
	}),
});

/** A NaN model provider's id: a thing of `NanModels`. */
export type NanProviderId = string;
