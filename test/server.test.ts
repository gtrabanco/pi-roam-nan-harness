// The NaN kind against the model-provider interface's case kit
// (`modelProviderCases`) on a test Pi with the plugin loaded. The test Pi's
// vault is real, so the kind's credential and connection are written the way
// its `making` would (the key's bytes in Secrets under the thing, the value's
// token on it) — the kit never signs in through the page, and the kit's own
// cases cover the rest (Use, Manage, outsiders). Plus the shipped catalog's
// own case: every documented model once, on the NaN endpoint.

import assert from "node:assert/strict";
import { cp, mkdir, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, sessionOf, until } from "@earendil-works/pi-roam/v1";
import type { ProviderId } from "@earendil-works/pi-roam/v1/providers";
import { FileVaultKind } from "@earendil-works/pi-roam/v1/secrets";
import { OneThing } from "@earendil-works/pi-roam/v1/server";
import { Secrets } from "@earendil-works/pi-roam/v1/server/secrets";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import {
	modelProviderCases,
	person,
	type TestServer,
	type TestThings,
	testServer,
	thingsStore,
} from "@earendil-works/pi-roam/v1/testing";
import { NanModels } from "../contract.ts";
import { NAN_MODELS } from "../src/nan-catalog.ts";
import { Credential } from "../src/server/credentials.ts";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

/**
 * The built-ins beside the test server, in a root OUTSIDE the plugin's
 * folder: its `node_modules` copy nests the built-ins inside the plugin's
 * directory, and a root discovered from there claims the plugin's folder.
 * Copies, never links — the built-ins' shared manifest lists them, and a
 * link reads out of the root.
 */
async function builtInsRoot(): Promise<string> {
	const root = join(tmpdir(), `pi-roam-nan-builtins-${process.pid}`);
	await mkdir(root, { recursive: true });
	const from = join(ROOT, "node_modules", "@earendil-works", "pi-roam", "plugins");
	for (const name of await readdir(from)) {
		await cp(join(from, name), join(root, name), {
			recursive: true,
			dereference: true,
		}).catch(() => undefined);
	}
	return root;
}

/** A person, as the test server authenticates them. */
type Person = Extract<Parameters<TestServer["token"]>[0], { kind: "person" }>;

/** A Pi with the plugin loaded, the provider made, its key kept. */
async function world(): Promise<{
	server: TestServer;
	things: TestThings;
	maker: Person;
	provider: ProviderId;
	readonly session: ReturnType<typeof sessionOf>;
}> {
	const server = await testServer({ plugins: ["."], builtIn: await builtInsRoot() }, context);
	// The file vault seeds as the Pi starts: wait for its thing, so the credential's put below lands.
	await server.host.root(async (ctx) => {
		const vault = await ctx.get(OneThing, { kind: FileVaultKind.name });
		await until(vault.thing, (thing) => thing !== "", ctx);
	}, context);
	const things = await thingsStore(server.host, context);
	const maker = ((await person(server, { name: "Ann", in: [things.pi] }, context)) ?? null) as unknown as Person;
	const made = await things.make(
		{
			kind: NanModels.name,
			name: "NaN",
			workspace: things.pi,
			input: {},
			by: { kind: "person", person: maker.person },
		},
		context,
	);
	// The key the make's sign-in keeps, written as server code (the test's own world).
	await server.host.root(async (ctx) => {
		const secrets = await ctx.get(Secrets, {});
		const bytes = new TextEncoder().encode(JSON.stringify({ apiKey: "sk-test-nan" }));
		const token = await secrets.put({ thing: made, value: bytes }, ctx);
		// The value's writer is the kind's own (a cast at the world's mint: the thing is of the kind).
		await Credential.start(made as never, { token, person: maker.person, signedInAt: 0 as never }, ctx);
	}, context);
	const session = sessionOf(
		await things.makeWorkspace(
			{
				kind: SessionWorkspace.name,
				workspace: things.pi,
				name: "s1",
				input: {},
				by: { kind: "person", person: maker.person },
			},
			context,
		),
	);
	return {
		server,
		things,
		maker,
		provider: made as ProviderId,
		session,
	} as never;
}

modelProviderCases(NanModels.name, async (t) => {
	const w = (await world()) as unknown as {
		server: TestServer;
		maker: Person;
		provider: ProviderId;
		session: never;
	};
	t.after(() => w.server.close(context));
	const reader = ((await person(w.server, { name: "Bob", in: [w.session], role: "viewer" }, context)) ??
		null) as unknown as Person;
	const outsider = ((await person(w.server, { name: "Carl" }, context)) ?? null) as unknown as Person;
	return {
		host: w.server.host,
		Kind: NanModels,
		workspace: w.session,
		provider: w.provider,
		maker: w.maker,
		reader,
		outsider,
		agent: { kind: "worker", session: w.session },
	} as const;
});

test("the shipped catalog lists every documented model, once, on the NaN endpoint", () => {
	assert.ok(NAN_MODELS.length > 0);
	const seen = new Set<string>();
	for (const model of NAN_MODELS) {
		assert.ok(!seen.has(model.id), `${model.id} named twice`);
		seen.add(model.id);
		assert.ok(model.contextWindow > 0);
		assert.ok(model.maxTokens > 0);
		assert.equal(model.provider, "nan");
		assert.ok(model.baseUrl.startsWith("https://"));
	}
});
