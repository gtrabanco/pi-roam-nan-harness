// The NaN model provider kind (data only): one configurable model provider
// kind carrying its connection and a finished sign-in, in the providers
// plugin's compatible kind's shape (`implements: ModelProvider`), held with
// `use` by the agents that may send models through it. Every facet imports
// this file.

import {
	arr,
	bool,
	bytes,
	EpochMs,
	editor,
	int,
	map,
	method,
	nul,
	num,
	obj,
	oneOf,
	opt,
	type Static,
	str,
	union,
	unknown,
	viewer,
} from "@earendil-works/pi-roam/v1";
import { AttemptId } from "@earendil-works/pi-roam/v1/auth";
import { ModelProvider } from "@earendil-works/pi-roam/v1/providers";
import { messages } from "./messages.ts";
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

/** The usage snapshot the kind keeps per thing, as the widget reads it. */
export const UsageSnapshot = obj({
	/** `ok` after a read the endpoint answered; the others say why not. */
	status: oneOf("ok", "noKey", "failed"),
	/** When the read landed (0: never). */
	at: EpochMs,
	/** The window read, inclusive days (30 by default). */
	days: int({ min: 1, max: 90 }),
	/** The window's totals (`ok` only). */
	totals: opt(
		obj({
			promptTokens: int(),
			cachedTokens: int(),
			completionTokens: int(),
			apiRequests: int(),
			credits: num(),
		}),
	),
	/** The billing period (`ok` only; left out when it is not billed in credits). */
	credits: opt(
		obj({
			allowance: num(),
			used: num(),
			remaining: num(),
			packCredits: num(),
			frozen: bool(),
			/** The period's first day, `YYYY-MM-DD` (optional: older stored rows name none). */
			periodStart: opt(str()),
			/** The period's last day, `YYYY-MM-DD` (optional: older stored rows name none). */
			periodEnd: opt(str()),
			/** The period's per-model limits, where the account sets any (optional; optional rows). */
			modelLimits: opt(
				arr(
					obj({
						model: str(),
						usedCredits: num(),
						limitCredits: num(),
						limitReached: bool(),
					}),
				),
			),
		}),
	),
	/** The window's usage per model (`ok` only), heaviest first, at most 24 — the breakdown's food. */
	byModel: opt(
		arr(
			obj({
				model: str(),
				promptTokens: int(),
				cachedTokens: int(),
				completionTokens: int(),
				apiRequests: int(),
				credits: num(),
			}),
		),
	),
	/** The window's usage per day (`ok` only), the window's days in order — the calendar's food. */
	byDay: opt(
		arr(
			obj({
				date: str(),
				credits: num(),
				promptTokens: int(),
				cachedTokens: int(),
				completionTokens: int(),
				apiRequests: int(),
			}),
		),
	),
});

/** The usage snapshot the kind keeps per thing (see `UsageSnapshot`). */
export type UsageSnapshot = Static<typeof UsageSnapshot>;

/** The snapshot's per-model row (see `UsageSnapshot.byModel`). */
export type UsageSnapshotModel = Static<typeof UsageSnapshot>["byModel"] extends readonly (infer M)[] | undefined
	? M
	: never;

/** The snapshot's per-day row (see `UsageSnapshot.byDay`). */
export type UsageSnapshotDay = Static<typeof UsageSnapshot>["byDay"] extends readonly (infer M)[] | undefined
	? M
	: never;

/** One per-model limit of the period (see `UsageSnapshot.credits.modelLimits`). */
export type UsageSnapshotLimit = NonNullable<Static<typeof UsageSnapshot>["credits"]>["modelLimits"] extends
	readonly (infer M)[] | undefined
	? M
	: never;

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
		usage: UsageSnapshot,
	},
	methods: {
		/** Changes the connection's address (Manage's): an https URL (the key travels only over TLS). */
		setConnection: method(ConnectionPatch, unknown()),
		/** Reads NaN's usage now (Usage's): the totals of the last `days`, and the credits. */
		refreshUsage: method(obj({ days: opt(int({ min: 1, max: 90 })) }), UsageSnapshot),
		/** Transcribes `audio` (Whisper): its text, or the verbose JSON. */
		transcribe: method(
			obj({
				audio: bytes({ max: 25 * 1024 * 1024 }),
				name: str({ min: 1, max: 200 }),
				language: opt(str({ min: 2, max: 20 })),
				verbose: opt(bool()),
			}),
			obj({ text: str({ max: 500_000 }) }),
		),
		/** Speaks `text` (Kokoro): the audio's bytes and its container. */
		speak: method(
			obj({
				text: str({ min: 1, max: 10_000 }),
				voice: opt(str({ min: 2, max: 40 })),
				format: opt(oneOf("mp3", "wav", "flac", "aac", "pcm", "opus")),
				speed: opt(num()),
			}),
			obj({
				audio: bytes({ max: 25 * 1024 * 1024 }),
				mimeType: oneOf("mp3", "wav", "flac", "aac", "pcm", "opus"),
			}),
		),
	},
	ticks: {
		refresh: {
			label: messages.message("tickUsage"),
			gives: ["read", "refreshUsage"],
			for: "people",
			atLeast: editor,
		},
		// The widget's pinned card and its pin switch (a person's own page choice): who reads the usage may pin it.
		widget: {
			label: messages.message("tickWidget"),
			gives: ["read", "refreshUsage"],
			for: "people",
			atLeast: editor,
		},
		// The agents' media calls: Use's own consent, beside the authorize it races.
		audio: {
			label: messages.message("tickAudio"),
			gives: ["transcribe", "speak"],
			atLeast: viewer,
		},
	},
	input: obj({
		baseUrl: opt(str({ min: 1, max: 2000 })),
		api: opt(oneOf("openai-completions", "openai-responses")),
		attempt: opt(AttemptId),
	}),
});

/** A NaN model provider's id: a thing of `NanModels`. */
export type NanProviderId = string;
