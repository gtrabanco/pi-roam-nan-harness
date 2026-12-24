// The NaN catalog refresh on the server: the honest `refreshModels` /
// `modelsRefreshedAt` pair the kind's contract declares. A refresh reads the
// gateway's own `GET /v1/models` list with the stored key (`withSecret`, the
// bytes zeroed after the call) and swaps the discovered capabilities in
// (`setLiveCapabilities`), so the read-time overlay serves the endpoint's
// numbers from then on. A failed refresh (no key, non-OK, timeout, malformed
// or empty body) drops the overlay and keeps the shipped snapshot; the member
// then says why, in the contract's own states: `none` without a usable key
// (nothing to refresh — the word the contract uses for a kind whose models
// are its configuration), `never` for a key that never got an answer,
// `refreshed { at }` once one did. A failure never moves the timestamp: a
// stamp only ever comes from a 200 merge.

import {
	type Ctx,
	EpochMs,
	type IdOf,
	invalid,
	obj,
	type PiRoamPrincipal,
} from "@earendil-works/pi-roam/v1";
import type { ModelsRefreshedAt } from "@earendil-works/pi-roam/v1/providers";
import { Secrets, withSecret } from "@earendil-works/pi-roam/v1/server/secrets";
import { NanModels } from "../../contract.ts";
import { messages } from "../../messages.ts";
import { nanProviderPlugin } from "../../plugin.ts";
import { listLiveModels, resetLiveCapabilities, setLiveCapabilities } from "../fetch-models.ts";
import { type Credential, hasKey } from "./credentials.ts";

/** Nothing to refresh: no usable key — nothing was read and nothing is stamped. */
export const NOT_REFRESHABLE: ModelsRefreshedAt = { kind: "none" };

/** A key that never got a 200 merge: the refresh was tried and the snapshot stands. */
export const NEVER_REFRESHED: ModelsRefreshedAt = { kind: "never" };

/** One thing's refresh stamp: `at` is the epoch-ms of the last 200 merge (`0`: never). */
export const RefreshStamp = nanProviderPlugin.thingValue(NanModels, "refresh", {
	version: 1,
	schema: obj({ at: EpochMs }),
	empty: { at: 0 as EpochMs },
});

/** The contract member's value for one stored stamp and a credential's sign-in state. */
export function refreshedAtOf(stamp: { readonly at?: unknown }, signedIn: boolean): ModelsRefreshedAt {
	if (!signedIn) return NOT_REFRESHABLE;
	const at = stamp.at;
	if (typeof at !== "number" || !Number.isFinite(at) || at === 0) return NEVER_REFRESHED;
	return { kind: "refreshed", at: at as EpochMs };
}

/** Reads the stored key's bytes as the API key, or `undefined` when the row carries none. */
async function storedKey(
	provider: IdOf<typeof NanModels>,
	credential: ReturnType<typeof Credential.at>,
	ctx: Ctx<PiRoamPrincipal>,
): Promise<string | undefined> {
	const row = credential.value.value;
	if (!hasKey(row)) return undefined;
	const secrets = await ctx.get(Secrets, {});
	return withSecret(
		secrets,
		{ thing: provider, token: row.token },
		async (bytes) => {
			try {
				const text = new TextDecoder().decode(bytes);
				const apiKey = (JSON.parse(text) as { apiKey?: string }).apiKey ?? "";
				return apiKey === "" ? undefined : apiKey;
			} catch {
				return undefined;
			} finally {
				bytes.fill(0);
			}
		},
		ctx,
	);
}

/**
 * Runs one refresh for `provider`: read the gateway's list with the stored
 * key, swap the capabilities in on a 200 merge and stamp `refreshed { at }`,
 * or drop the overlay and leave the snapshot standing. A failed refresh
 * rejects with the plugin's own message, so the page's Refresh action shows
 * its line; the member never moves on a failure (`never` until a merge lands,
 * and the last stamp kept while a later attempt fails).
 */
export async function refreshModels(
	provider: IdOf<typeof NanModels>,
	credential: ReturnType<typeof Credential.at>,
	stamp: ReturnType<typeof RefreshStamp.at>,
	baseUrl: string,
	ctx: Ctx<PiRoamPrincipal>,
): Promise<null> {
	const apiKey = await storedKey(provider, credential, ctx);
	if (apiKey === undefined) {
		throw invalid("args", `nan-provider: ${provider} has no key`, {
			message: messages.message("notSignedIn"),
		});
	}
	const live = await listLiveModels({ baseUrl, apiKey });
	if (live === undefined) {
		// A failed refresh must not leave stale limits behind (fetch-models header);
		// the stamp is left where the last 200 merge put it, never moved by a failure.
		resetLiveCapabilities();
		throw invalid("args", `nan-provider: ${provider}'s models were not refreshed`, {
			message: messages.message("refreshFailed"),
		});
	}
	setLiveCapabilities(live);
	const at = Date.now() as EpochMs;
	await stamp.update(() => ({ at }), ctx);
	return null;
}
