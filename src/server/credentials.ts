// The NaN provider's credentials on the server: every provider thing's API
// key in Pi's Secrets, its opaque token on a value per thing (`Credential`),
// a finished sign-in's adoption (`adoptCredential`), and one request's auth
// from the stored key (`authorize`). Values never reach an error, a log or
// the worker; `withSecret` zeroes the bytes it hands out.

import {
	type Caller,
	type Ctx,
	EpochMs,
	type IdOf,
	invalid,
	type JsonValue,
	obj,
	oneOf,
	type PiRoamPrincipal,
	type Static,
	str,
} from "@earendil-works/pi-roam/v1";
import { type AttemptId, flowOf } from "@earendil-works/pi-roam/v1/auth";
import {
	DEFAULT_PROMPT_CACHE,
	PromptCache,
	type PromptCacheChange,
	type RequestAuth,
} from "@earendil-works/pi-roam/v1/providers";
import { saveSignInCredential } from "@earendil-works/pi-roam/v1/server/auth";
import { Secrets, withSecret } from "@earendil-works/pi-roam/v1/server/secrets";
import { NanModels } from "../../contract.ts";
import { messages } from "../../messages.ts";
import { nanProviderPlugin } from "../../plugin.ts";
import { DEFAULT_NAN_BASE_URL } from "../nan-catalog.ts";

/** A change applied over the current settings: the fields given, the others kept. */
export function withPromptCacheChange(current: PromptCache, change: PromptCacheChange): PromptCache {
	return {
		retention: change.retention ?? current.retention,
		warm: change.warm ?? current.warm,
	};
}

/** The document's default API: the completions route. */
const DEFAULT_NAN_API = "openai-completions";

/** The sign-in flow of the NaN kind (a kind's flow is named as the kind). */
export const NAN_FLOW = flowOf(NanModels);

/** The credential schema as stored (`empty`: no key kept — no sign-in yet). */
const CredentialSchema = obj({
	token: str({ max: 200 }),
	person: str({ max: 200 }),
	signedInAt: EpochMs,
});

/** A thing's credential as stored. */
export type CredentialValue = Static<typeof CredentialSchema>;

/** Empty until the first sign-in: nothing is secret, nothing to show. */
const EMPTY: CredentialValue = {
	token: "",
	person: "",
	signedInAt: 0 as EpochMs,
};

/**
 * The credential value of the kind's things (`gtrabanco.nan-provider.credential`):
 * its Secrets token, the person who signed in and when. The base keeps it per
 * thing and retires it with the thing.
 */
export const Credential = nanProviderPlugin.thingValue(NanModels, "credential", {
	version: 1,
	schema: CredentialSchema,
	empty: EMPTY,
});

/** Whether a stored credential holds a key. */
export function hasKey(row: CredentialValue): boolean {
	return row.token !== "";
}

/**
 * The person's own finished sign-in, adopted once: pi-ai's API key credential
 * as `{ apiKey }` in Secrets under the provider thing, its opaque token back.
 * Refused for a caller who is not a person (a credential is a person's
 * decision), a used or spent attempt.
 */
export async function adoptCredential(
	provider: IdOf<typeof NanModels>,
	caller: Caller,
	attempt: AttemptId,
	ctx: Ctx<PiRoamPrincipal>,
): Promise<string> {
	if (caller.kind !== "person") {
		throw invalid("args", "nan-provider: a person signs in with an API key", {
			message: messages.message("keyNeeded"),
		});
	}
	const person = caller.person;
	const { token } = await saveSignInCredential(
		{ person, attempt, flow: NAN_FLOW, thing: provider, binding: "unbound" },
		(credential) => {
			const record = credential as { type?: string; key?: string };
			if (record.type !== "api_key" || typeof record.key !== "string" || record.key.length === 0) {
				throw invalid("args", "nan-provider: the sign-in's credential is an API key");
			}
			// Secrets holds the key's bytes; the value here keeps no key text.
			return {
				value: { apiKey: record.key } satisfies JsonValue,
				metadata: {},
			};
		},
		ctx,
	);
	return token;
}

/**
 * The prompt cache settings a thing's requests ask for
 * (`gtrabanco.nan-provider.prompt-cache`): pi's defaults until Manage changes
 * them. Its owner keeps them; a request reads them through the harness.
 */
export const PromptCacheSettings = nanProviderPlugin.thingValue(NanModels, "prompt-cache", {
	version: 1,
	schema: PromptCache,
	empty: DEFAULT_PROMPT_CACHE,
});

/**
 * One provider thing's connection (`gtrabanco.nan-provider.connection`): its
 * address, API and whether the key names an `authHeader` instead of the
 * Bearer default. An https address: the key travels only over TLS.
 */
export const Connection = nanProviderPlugin.thingValue(NanModels, "connection", {
	version: 1,
	schema: str({ max: 2000 }),
	empty: DEFAULT_NAN_BASE_URL,
});

/**
 * The API the thing's models ride (`gtrabanco.nan-provider.api`): the
 * completions route by default; a `-responses` twin works on either.
 */
export const ApiChoice = nanProviderPlugin.thingValue(NanModels, "api", {
	version: 1,
	schema: oneOf("openai-completions", "openai-responses"),
	empty: DEFAULT_NAN_API,
});

/**
 * One request's auth from `provider`'s stored key; refused without one. The
 * key is read within the call and zeroed after; it never reaches an error, a
 * log or the worker (`withSecret`).
 */
export async function authorize(
	provider: IdOf<typeof NanModels>,
	credential: ReturnType<typeof Credential.at>,
	ctx: Ctx<PiRoamPrincipal>,
): Promise<RequestAuth> {
	const row = credential.value.value;
	if (!hasKey(row)) {
		throw invalid("args", `nan-provider: ${provider} has no key`, {
			message: messages.message("notSignedIn"),
		});
	}
	const secrets = await ctx.get(Secrets, {});
	return withSecret(
		secrets,
		{ thing: provider, token: row.token },
		async (bytes) => {
			const text = new TextDecoder().decode(bytes);
			try {
				const apiKey = (JSON.parse(text) as { apiKey?: string }).apiKey ?? "";
				if (apiKey === "") {
					throw invalid("args", `nan-provider: ${provider}'s stored key is unusable`, {
						message: messages.message("notSignedIn"),
					});
				}
				return { auth: { apiKey } } satisfies RequestAuth;
			} finally {
				bytes.fill(0);
			}
		},
		ctx,
	);
}
