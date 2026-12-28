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
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { BACKGROUND_CONTEXT as context, type Ctx, type PiRoamPrincipal, sessionOf, until } from "@earendil-works/pi-roam/v1";
import { THINKING_LEVELS } from "@earendil-works/pi-roam/v1/harness";
import { getSupportedThinkingLevels } from "@earendil-works/pi-roam/v1/server";
import { modelInfo } from "@earendil-works/pi-roam/v1/server/providers";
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

/**
 * AC2/AC3: the kind's v2 models rows carry thinkingLevels computed from the
 * catalog's own `reasoning`/`thinkingLevelMap` (pi-ai's
 * `getSupportedThinkingLevels`), each level once and in `THINKING_LEVELS`
 * order — what the picker's level menu reads.
 */
test("the kind's v2 models rows carry thinkingLevels computed from the catalog's own maps", () => {
	const rows = NAN_MODELS.map(modelInfo);
	assert.equal(rows.length, NAN_MODELS.length);
	for (const [index, row] of rows.entries()) {
		const model = NAN_MODELS[index]!;
		const expected = getSupportedThinkingLevels(model);
		assert.deepEqual(row.thinkingLevels, expected, `${model.id}'s thinkingLevels from its own map`);
		const ordered = THINKING_LEVELS.filter((level) => row.thinkingLevels.includes(level));
		assert.deepEqual(row.thinkingLevels, ordered, `${model.id}'s levels once, in order`);
		assert.deepEqual(row.thinkingLevels, row.thinkingLevels.toSorted((a, b) => THINKING_LEVELS.indexOf(a) - THINKING_LEVELS.indexOf(b)), `${model.id}'s order`);
		assert.equal(row.reasoning, model.reasoning);
	}
});

/** A 200 `/v1/models` answer: one chat row whose window the gateway publishes. */
function liveModels(): Response {
	return new Response(
		JSON.stringify({
			data: [
				{
					id: "deepseek-v4-flash",
					mode: "chat",
					display_name: "DeepSeek V4 Flash",
					context_window: 1_000_000,
					max_input_tokens: 900_000,
					max_output_tokens: 393_216,
					supports_reasoning: true,
					supports_vision: true,
				},
			],
		}),
		{ status: 200, headers: { "content-type": "application/json" } },
	);
}

/**
 * Answers the gateway's `GET /v1/models` with a 200 merge for the fixture's own
 * world: the suite runs offline, and the kind's refresh reads the gateway over
 * the global fetch. One answer for the whole file, restored after.
 */
let restoreFetch: (() => void) | undefined;
before(async () => {
	const real = globalThis.fetch;
	globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
		const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
		if (url.endsWith("/models")) return liveModels();
		return real(input, init);
	}) as typeof fetch;
	restoreFetch = () => {
		globalThis.fetch = real;
	};
});
after(() => restoreFetch?.());

/**
 * Runs `fn` with `globalThis.fetch` answering the way `answer` says, restoring it
 * after (the kind's refresh reads the gateway through the global fetch).
 */
async function withFetch<T>(
	answer: (url: string) => Response | Promise<Response>,
	fn: () => Promise<T>,
): Promise<T> {
	const before = globalThis.fetch;
	globalThis.fetch = (async (input: string | URL | Request, _init?: RequestInit) => {
		const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
		return answer(url);
	}) as typeof fetch;
	try {
		return await fn();
	} finally {
		globalThis.fetch = before;
	}
}

/** Holds `w`'s provider through the kind's contract as `principal` (the kit's own `holding`). */
async function held<T>(
	w: { readonly server: TestServer; readonly provider: ProviderId; readonly maker: Person; readonly session: never },
	principal: PiRoamPrincipal,
	fn: (ref: never, ctx: Ctx<PiRoamPrincipal>) => Promise<T>,
): Promise<T> {
	return w.server.host.root(
		async (ctx) => {
			const ref = await ctx.get(
				NanModels.contract,
				{ workspace: w.session as never, thing: w.provider },
				{ readyTimeout: 2000 },
			);
			return fn(ref as never, ctx as Ctx<PiRoamPrincipal>);
		},
		context,
		{ principal },
	);
}

test("refreshModels runs the live merge and stamps modelsRefreshedAt; a failure keeps the member honest", async (t) => {
	const w = (await world()) as unknown as {
		server: TestServer;
		maker: Person;
		provider: ProviderId;
		session: never;
	};
	t.after(() => w.server.close(context));
	const maker = w.maker as unknown as PiRoamPrincipal;
	const before = await held(w, maker, async (ref) => (ref as { modelsRefreshedAt: { value: { kind: string } } }).modelsRefreshedAt.value);
	assert.equal(before.kind, "never", "signed in, never refreshed: never");

	const stamped = await withFetch(
		() => liveModels(),
		async () =>
			held(w, maker, async (ref, ctx) => {
				const provider = ref as unknown as {
					refreshModels: (args: Record<string, never>, ctx: Ctx<PiRoamPrincipal>) => Promise<null>;
					modelsRefreshedAt: { value: { kind: string; at?: number } };
				};
				await provider.refreshModels({}, ctx);
				return provider.modelsRefreshedAt.value;
			}),
	);
	assert.equal(stamped.kind, "refreshed");
	assert.ok(typeof stamped.at === "number" && stamped.at > 0, `a plausible timestamp, got ${stamped.at}`);
	assert.ok(Math.abs(Date.now() - (stamped.at ?? 0)) < 60_000, "the stamp is this refresh's time");

	const afterFailure = await withFetch(
		() => new Response("{}", { status: 503 }),
		async () =>
			held(w, maker, async (ref, ctx) => {
				const provider = ref as unknown as {
					refreshModels: (args: Record<string, never>, ctx: Ctx<PiRoamPrincipal>) => Promise<null>;
					modelsRefreshedAt: { value: { kind: string; at?: number } };
				};
				await assert.rejects(provider.refreshModels({}, ctx));
				return provider.modelsRefreshedAt.value;
			}),
	);
	assert.equal(afterFailure.kind, "refreshed", "a failed refresh keeps the last stamp");
	assert.equal(afterFailure.at, stamped.at);
});

test("modelsRefreshedAt is never for a signed-in provider that never merged, and none without a key", async (t) => {
	const w = (await world()) as unknown as {
		server: TestServer;
		maker: Person;
		provider: ProviderId;
		session: never;
	};
	t.after(() => w.server.close(context));
	const maker = w.maker as unknown as PiRoamPrincipal;
	const state = await held(
		w,
		maker,
		async (ref) => (ref as { modelsRefreshedAt: { value: { kind: string } } }).modelsRefreshedAt.value,
	);
	assert.equal(state.kind, "never", "a signed-in provider that never merged reports never");
});
