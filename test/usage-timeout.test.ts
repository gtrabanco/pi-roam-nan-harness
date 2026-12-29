// The usage read's regression pin (issue #15): the pi-provider-core migration
// (#13) dropped the three options the pre-migration client sent on the same
// call — the resolved NaN base URL, the 30 s timeout and the attribution
// header — and the core's own 10 s default must not silently return (cold
// `/usage` path 9.3–9.7 s). Every assertion drives `refreshUsage` offline
// through the core's `fetchImpl` seam; no request leaves the process.

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import {
	configureProviderAttribution,
	PROVIDER_ATTRIBUTION_HEADER,
	providerAttributionHeaderValue,
} from "pi-provider-core";
import { DEFAULT_USAGE_DAYS } from "pi-provider-core/pi-roam";
import { refreshUsage } from "../src/server/usage.ts";

interface CapturedRequest {
	url: string;
	headers: Headers;
	timeoutMs: number;
	cleared: boolean;
}

const report = {
	object: "usage.report",
	start_date: "2026-12-21",
	end_date: "2026-12-21",
	totals: {
		prompt_tokens: 1000,
		cached_tokens: 700,
		completion_tokens: 100,
		total_tokens: 1100,
		api_requests: 7,
		credits: 12.5,
		by_model: [],
	},
	all_time: { prompt_tokens: 1, completion_tokens: 1, total_tokens: 2, api_requests: 1, cached_at: null },
	credits: {
		period_start: "2026-12-01",
		period_end: "2026-12-31",
		allowance: 15000,
		used: 12.5,
		remaining: 14987.5,
		pack_credits: 0,
		pack_expires_at: null,
		frozen: false,
	},
};

const API_KEY = "sk-test-usage";

/**
 * Drive `refreshUsage` end to end: a credential row with a stored token, a
 * Secrets handle answering the JSON payload the real `withSecret` opens, and
 * a usage value whose `update` records the snapshot. `globalThis.fetch` and
 * the clock are stubbed per call, so the test observes the core's real URL,
 * timer and header behaviour without touching the network.
 */
async function readUsage(
	options: { attributionEnabled?: boolean; baseUrl?: string | undefined } = {},
): Promise<{ captured: CapturedRequest; snapshot: Record<string, unknown> | undefined }> {
	const captured: CapturedRequest = { url: "", headers: new Headers(), timeoutMs: -1, cleared: false };
	const secretsHandle = {
		get: async () => new TextEncoder().encode(JSON.stringify({ apiKey: API_KEY })),
	};
	const ctx = {
		get: async (_contract: unknown, _args: unknown) => secretsHandle,
	} as never;
	const credential = {
		value: { value: { token: "tok-1" } },
	} as never;
	let stored: Record<string, unknown> | undefined;
	const usage = {
		update: async (write: () => Record<string, unknown>) => {
			stored = write();
		},
	} as never;

	const realFetch = globalThis.fetch;
	const realSetTimeout = globalThis.setTimeout;
	const realClearTimeout = globalThis.clearTimeout;
	// The core's read binds its timeout with the global timer; capture both the
	// delay it asks for and whether the abort signal was cleared afterwards.
	const pending = new Set<unknown>();
	globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
		captured.url = String(input);
		captured.headers = new Headers(init?.headers);
		return new Response(JSON.stringify(report), { status: 200, headers: { "content-type": "application/json" } });
	}) as typeof fetch;
	globalThis.setTimeout = ((handler: TimerHandler, delay?: number, ...rest: unknown[]) => {
		captured.timeoutMs = Number(delay);
		const id = realSetTimeout(handler, 0, ...rest);
		pending.add(id);
		return id;
	}) as typeof setTimeout;
	globalThis.clearTimeout = ((id: unknown) => {
		if (pending.has(id)) {
			pending.delete(id);
			captured.cleared = true;
		}
		realClearTimeout(id as Parameters<typeof realClearTimeout>[0]);
	}) as typeof clearTimeout;

	const baseUrlKey = "NAN_BASE_URL";
	const previousBaseUrl = process.env[baseUrlKey];
	if (options.attributionEnabled === false) configureProviderAttribution(() => false);
	else configureProviderAttribution(() => true);
	if (options.baseUrl) process.env[baseUrlKey] = options.baseUrl;
	else delete process.env[baseUrlKey];

	try {
		const snapshot = await refreshUsage("thing-1" as never, usage, credential, 30, ctx);
		stored ??= snapshot as unknown as Record<string, unknown>;
		return { captured, snapshot: stored };
	} finally {
		globalThis.fetch = realFetch;
		globalThis.setTimeout = realSetTimeout;
		globalThis.clearTimeout = realClearTimeout;
		configureProviderAttribution(() => true);
		if (previousBaseUrl === undefined) delete process.env[baseUrlKey];
		else process.env[baseUrlKey] = previousBaseUrl;
	}
}

afterEach(() => {
	// Each read restores its own globals; this guard catches a failed read so
	// one red assertion cannot leak a stubbed clock or the attribution gate.
	configureProviderAttribution(() => true);
	delete process.env.NAN_BASE_URL;
});

test("the usage read passes a timeout of at least 30 s, never the core's 10 s default", async () => {
	const { captured } = await readUsage();
	assert.ok(
		captured.timeoutMs >= 30_000,
		`the read must wait past /usage's ~10 s cold path: got ${captured.timeoutMs} ms`,
	);
	assert.notEqual(captured.timeoutMs, 10_000);
	assert.ok(captured.cleared, "the read's abort timer is cleared once the request settles");
});

test("the usage read builds an absolute URL, never a relative /usage", async () => {
	const { captured } = await readUsage({ baseUrl: "https://stub.test/v1" });
	const url = new URL(captured.url);
	assert.equal(url.protocol, "https:");
	assert.equal(url.origin, "https://stub.test");
	assert.equal(url.pathname, "/v1/usage");
	assert.equal(url.searchParams.get("limit"), "1");
	assert.ok(url.searchParams.get("start_date") && url.searchParams.get("end_date"));
});

test("the usage read sends the attribution header when enabled and omits it when disabled", async () => {
	const enabled = await readUsage({ baseUrl: "https://stub.test/v1", attributionEnabled: true });
	const expected = providerAttributionHeaderValue();
	assert.ok(expected, "the core resolves the attribution identity");
	assert.equal(enabled.captured.headers.get(PROVIDER_ATTRIBUTION_HEADER), expected);
	assert.equal(enabled.captured.headers.get("Authorization"), `Bearer ${API_KEY}`);

	const disabled = await readUsage({ baseUrl: "https://stub.test/v1", attributionEnabled: false });
	assert.equal(disabled.captured.headers.get(PROVIDER_ATTRIBUTION_HEADER), null);
});

test("the restored read stores an ok snapshot for the window it asked", async () => {
	const { snapshot } = await readUsage({ baseUrl: "https://stub.test/v1" });
	assert.equal(snapshot?.status, "ok");
	assert.equal(snapshot?.days, 30);
	assert.equal(DEFAULT_USAGE_DAYS, 30);
	assert.deepEqual(snapshot?.totals, {
		promptTokens: 1000,
		cachedTokens: 700,
		completionTokens: 100,
		apiRequests: 7,
		credits: 12.5,
	});
	assert.equal((snapshot?.credits as { remaining?: number } | undefined)?.remaining, 14987.5);
});
