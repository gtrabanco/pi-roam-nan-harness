// The server side of the full-page persistence suite
// (`usage-widget-persistence.test.ts`): the provider thing and its stored usage
// snapshot, made as server code before the page drives the real chrome.

import {
	BACKGROUND_CONTEXT as context,
	type IdOf,
	type Source,
	type ThingId,
	type WorkspaceId,
} from "@earendil-works/pi-roam/v1";
import type { TestServer } from "@earendil-works/pi-roam/v1/testing";
import { thingsStore } from "@earendil-works/pi-roam/v1/testing";
import { NanModels, type UsageSnapshot } from "../../contract.ts";
import { Usage } from "../../src/server/usage.ts";

/** The thing's id as the kind's (the world mints a provider of `NanModels`). */
type ProviderId = IdOf<typeof NanModels>;

/** The test's own maker source: what the test harness writes as (`kind-server`'s `BY`). */
const BY = { kind: "plugin", plugin: "pi.test.maker" } as unknown as Source;

/** A snapshot the endpoint's happy read returns (the card draws its balance and kinds). */
export const SNAPSHOT: UsageSnapshot = {
	status: "ok",
	at: 1766400000000 as unknown as UsageSnapshot["at"],
	days: 30,
	totals: {
		promptTokens: 1200,
		cachedTokens: 200,
		completionTokens: 300,
		apiRequests: 5,
		credits: 0,
	},
	credits: {
		allowance: 100,
		used: 7,
		remaining: 93,
		packCredits: 0,
		frozen: false,
	},
};

/**
 * Makes the NaN provider thing in `workspace` and seeds its usage snapshot.
 * `by` is the maker's row (the test's own source by default; a person's party
 * makes that person the thing's Admin, which the card's pin switch needs).
 */
export async function seedProvider(
	server: TestServer,
	workspace: WorkspaceId,
	snapshot: UsageSnapshot = SNAPSHOT,
	by: Source = BY,
): Promise<ThingId> {
	const store = await thingsStore(server.host, context);
	const thing = await store.make({ kind: NanModels.name, name: "NaN", workspace, input: {}, by }, context);
	await server.host.root(async (ctx) => {
		await Usage.start(thing as ProviderId, snapshot as never, ctx);
	}, context);
	return thing;
}
