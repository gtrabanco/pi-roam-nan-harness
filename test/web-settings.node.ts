// The test process's side of the page suite (`web-settings.test.tsx`): the
// things the page code cannot do itself — seeding the provider thing's
// credential and usage snapshot before the page reads them. Reached from the
// page by `callNode`'s module bridge (a `<name>.node.ts` export becomes a call
// the page awaits).

import { BACKGROUND_CONTEXT as context, type IdOf, type ThingId } from "@earendil-works/pi-roam/v1";
import { Secrets } from "@earendil-works/pi-roam/v1/server/secrets";
import { caseServer } from "@earendil-works/pi-roam/v1/testing";
import { NanModels, type UsageSnapshot } from "../contract.ts";
import { Credential } from "../src/server/credentials.ts";
import { Usage } from "../src/server/usage.ts";
import { RefreshStamp } from "../src/server/models-refresh.ts";

/** The thing's id as the kind's (the world mints a provider of `NanModels`). */
type ProviderId = IdOf<typeof NanModels>;

/** Seeds the provider thing's usage snapshot: the snapshot the page then reads through the kind's state. */
export async function seedUsage(thing: string, snapshot: UsageSnapshot): Promise<void> {
	await caseServer().host.root(async (ctx) => {
		await Usage.start(thing as ProviderId, snapshot as never, ctx);
	}, context);
}

/** Seeds the provider thing's credential from an API key, as a finished sign-in would keep it. */
export async function seedCredential(thing: string, apiKey: string): Promise<void> {
	await caseServer().host.root(async (ctx) => {
		const secrets = await ctx.get(Secrets, {});
		const bytes = new TextEncoder().encode(JSON.stringify({ apiKey }));
		const token = await secrets.put({ thing: thing as ThingId, value: bytes }, ctx);
		await Credential.start(thing as ProviderId, { token, person: "", signedInAt: 0 as never }, ctx);
	}, context);
}

/** Seeds the provider thing's models refresh stamp, as a landed live merge would: the Settings row's refreshed time. */
export async function seedRefreshed(thing: string, at: number): Promise<void> {
	await caseServer().host.root(async (ctx) => {
		await RefreshStamp.start(thing as ProviderId, { at: at as never }, ctx);
	}, context);
}
