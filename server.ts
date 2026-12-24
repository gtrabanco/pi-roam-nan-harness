// The NaN model provider on the server: the kind's object (its info, its
// models, its connection, one request's auth, sign-in again), the sign-in
// flow, and the kind's model definitions. A credential is a person's
// decision; its key never leaves the server: `authorize` answers one
// request's auth in memory, for the request that asked.

import {
	type Ctx,
	constant,
	defineFacet,
	epochNow,
	type FacetHost,
	type FacetSelf,
	invalid,
	type JsonValue,
	type PersonId,
	type PiRoamPrincipal,
} from "@earendil-works/pi-roam/v1";
import type { AttemptId } from "@earendil-works/pi-roam/v1/auth";
import type {
	ModelInfo,
	ModelProviderInfo,
	ProviderTypeId,
} from "@earendil-works/pi-roam/v1/providers";
import { callerOf, thingServer } from "@earendil-works/pi-roam/v1/server";
import { CredentialFlows } from "@earendil-works/pi-roam/v1/server/auth";
import { ModelDefinitions, ModelRows, modelInfo, typedModelInfo } from "@earendil-works/pi-roam/v1/server/providers";
import { NanModels } from "./contract.ts";
import { messages } from "./messages.ts";
import { NAN_MODELS, NAN_TYPED_MODELS } from "./src/nan-catalog.ts";
import { speakAudio, transcribeAudio } from "./src/server/audio.ts";
import {
	ApiChoice,
	adoptCredential,
	authorize,
	Connection,
	Credential,
	hasKey,
	PromptCacheSettings,
	withPromptCacheChange,
} from "./src/server/credentials.ts";
import { RefreshStamp, refreshModels, refreshedAtOf } from "./src/server/models-refresh.ts";
import { nanFlow } from "./src/server/sign-in.ts";
import { refreshUsage, Usage } from "./src/server/usage.ts";

/** The provider's name as everyone let in sees it. */
const PROVIDER_NAME = "NaN";

/** Its pi-ai provider id: pi-ai has no NaN provider, so the kind labels its own. */
const PROVIDER_TYPE = "nan" as ProviderTypeId;

/** The models' summaries, sorted by name then id (ModelRows's order), one frozen array. */
const MODEL_ROWS: readonly ModelInfo[] = Object.freeze(
	NAN_MODELS.map(modelInfo).toSorted((a, b) => ModelRows.compare(a, b)),
);

/** The models member's whole value: every model once, no more behind it. */
const MODEL_LIST = constant({ rows: [...MODEL_ROWS], moreAfter: false });

/** The kind's catalog status: listed (its models are the plugin's own data). */
const LISTED: ModelProviderInfo["catalog"] = { kind: "listed" };

/**
 * The kind's model definitions: every shipped model's pi-ai definition (plain
 * JSON over the link), and the image models beside them.
 */
const NAN_DEFINITIONS = {
	kind: NanModels.name,
	definition: async (_thing: never, model: string): Promise<JsonValue | undefined> =>
		(NAN_MODELS.find((offered) => offered.id === model) as JsonValue | undefined) ?? undefined,
	typed: async () => NAN_TYPED_MODELS.map(typedModelInfo),
} as const;

/** The person who signed in, as the credential value keeps it (`""`: the server made it). */
const personOf = (caller: { readonly kind: string; readonly person?: PersonId }): string =>
	caller.kind === "person" ? (caller.person ?? "") : "";

export default defineFacet((host: FacetHost<PiRoamPrincipal>, self: FacetSelf) => {
	thingServer(host, NanModels, {
		// Device policy may restrict making NaN providers (`make`, by the kind's entry or the interface's).
		policy: { restrict: {} },
		values: [Credential, Connection, ApiChoice, PromptCacheSettings, Usage, RefreshStamp],
		implement: ({ thing, caller, self }) => {
			const credential = Credential.at(self, thing);
			const promptCache = PromptCacheSettings.at(self, thing);
			const usageValue = Usage.at(self, thing);
			const connection = Connection.at(self, thing);
			const api = ApiChoice.at(self, thing);
			const refreshed = RefreshStamp.at(self, thing);
			const signedIn = self.derive([credential.value], ([row]) => hasKey(row));
			return {
				// The kind's own state and method (its `making` wrote the connection's row).
				api: api.value,
				authHeader: constant(false),
				baseUrl: connection.value,
				setConnection: async (
					patch: {
						baseUrl?: string | null;
						api?: "openai-completions" | "openai-responses" | null;
					},
					ctx: Ctx<PiRoamPrincipal>,
				) => {
					if (patch.baseUrl != null && !patch.baseUrl.startsWith("https://")) {
						throw invalid("args", `nan-provider: ${thing}'s address must be https`, {
							message: messages.message("badUrl"),
						});
					}
					await connection.update((current) => patch.baseUrl ?? current, ctx);
					if (patch.api !== undefined && patch.api !== null) {
						await api.update(() => patch.api!, ctx);
					}
					return null;
				},
				// The interface's members over every held model provider.
				info: self.derive([signedIn], ([signed]): ModelProviderInfo => ({
					providerType: PROVIDER_TYPE,
					providerName: PROVIDER_NAME,
					method: "api_key",
					status: signed ? "signedIn" : "signInAgain",
					catalog: LISTED,
				})),
				models: MODEL_LIST,
				// When the live /v1/models merge last ran: `none` without a key, `never` until it
				// ever ran, `refreshed { at }` after — the same state every reader sees.
				modelsRefreshedAt: self.derive([refreshed.value, signedIn], ([stamp, signed]) =>
					refreshedAtOf(stamp, Boolean(signed)),
				),
				promptCache: promptCache.value,
				authorize: async (_args, ctx: Ctx<PiRoamPrincipal>) => authorize(thing, credential, ctx),
				signInAgain: async ({ attempt }: { attempt: AttemptId }, ctx: Ctx<PiRoamPrincipal>) => {
					const token = await adoptCredential(thing, caller, attempt, ctx);
					await credential.update(
						(current) => ({
							...current,
							token,
							person: personOf(caller),
							signedInAt: epochNow(),
						}),
						ctx,
					);
					return null;
				},
				// The live merge: reads the gateway's list with the stored key and stamps the
				// refresh time. A failure keeps the snapshot and refuses with the message.
				refreshModels: async (_args: Record<string, never>, ctx: Ctx<PiRoamPrincipal>) =>
					refreshModels(thing, credential, refreshed, connection.value.value, ctx),
				setPromptCache: async (change, ctx) => {
					await promptCache.update((current) => withPromptCacheChange(current, change), ctx);
					return promptCache.value.value;
				},
				// The kind's own usage snapshot (Usage's value), read whole.
				usage: usageValue.value,
				refreshUsage: async ({ days }, ctx: Ctx<PiRoamPrincipal>) =>
					refreshUsage(thing, usageValue, credential, days, ctx),
				// The media calls (the kind's `audio` tick): the key from this request's auth, the bytes within the call.
				transcribe: async ({ audio, name, language, verbose }, ctx: Ctx<PiRoamPrincipal>) => {
					const { auth } = await authorize(thing, credential, ctx);
					const text = await transcribeAudio({
						apiKey: auth.apiKey ?? "",
						audio,
						name,
						...(language === undefined ? {} : { language }),
						...(verbose === undefined ? {} : { verbose }),
					});
					return { text };
				},
				speak: async ({ text, voice, format, speed }, ctx: Ctx<PiRoamPrincipal>) => {
					const { auth } = await authorize(thing, credential, ctx);
					const made = await speakAudio({
						apiKey: auth.apiKey ?? "",
						text,
						...(voice === undefined ? {} : { voice }),
						...(format === undefined ? {} : { format }),
						...(speed === undefined ? {} : { speed }),
					});
					return { audio: made.bytes, mimeType: made.mimeType };
				},
			};
		},
		/** The maker's finished sign-in becomes the credential in the make's commit. */
		making: async ({ thing, input, by }, ctx: Ctx<PiRoamPrincipal>) => {
			const attempt = input.attempt;
			if (attempt === undefined) return;
			const caller = callerOf(by);
			const person = caller.kind !== "person" ? undefined : caller;
			if (person === undefined) {
				throw invalid("args", "nan-provider: a person signs in with an API key", {
					message: messages.message("keyNeeded"),
				});
			}
			const token = await adoptCredential(thing, person, attempt, ctx);
			await Credential.start(thing, { token, person: person.person, signedInAt: epochNow() }, ctx);
		},
	});
	self.contribute(CredentialFlows, [nanFlow()]);
	self.contribute(ModelDefinitions, [NAN_DEFINITIONS]);
});
