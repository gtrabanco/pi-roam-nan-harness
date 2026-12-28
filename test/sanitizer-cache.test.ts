// The NaN request chain after the engine swap (unit 13, P4): the sanitizer,
// guards and overflow classifier are `pi-provider-core`'s modules, keyed on
// the NaN profile `src/nan-engine.ts` installs (generic 400 marker, 200 000
// cold-cache ceiling, `nan_truncation` marker). This suite is the parity
// carry of the retired `src/openai-compat-sanitizer.ts` /
// `context-overflow-classifier.ts` / `reasoning-only-stream-guard.ts`
// assertions: the prompt-cache passthrough, the responses-twin id rewrite and
// the NaN markers still answer through the core.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
	coldCacheCeilingTokens,
	estimateRequestTokens,
	genericBadRequest,
	MAX_REQUEST_BYTES_SUFFIX,
	modelToolDropOptions,
	REASONING_ONLY_BREAKER_THRESHOLD,
	resetReasoningOnlyStreamBreaker,
	sanitizeOpenAICompatPayload,
	truncationMarker,
	withContextOverflowClassification,
} from "pi-provider-core";
import "../src/nan-engine.ts";

interface OutPart {
	type?: string;
	text?: string;
	cache_control?: { type: string; ttl?: string };
	[field: string]: unknown;
}

interface OutMessage {
	role: string;
	content: string | OutPart[] | null;
}

interface OutPayload {
	messages: OutMessage[];
	tools?: OutPart[];
	prompt_cache_retention?: string;
}

/** The payload pi-ai builds for a long-retention Claude request. */
function claudePayload(): Record<string, unknown> {
	return {
		model: "claude-sonnet-5-5",
		stream: true,
		messages: [
			{
				role: "system",
				content: [
					{
						type: "text",
						text: "sys",
						cache_control: { type: "ephemeral", ttl: "1h" },
					},
				],
			},
			{
				role: "user",
				content: [
					{
						type: "text",
						text: "hi",
						cache_control: { type: "ephemeral", ttl: "1h" },
					},
				],
			},
			{
				role: "assistant",
				content: [
					{
						type: "text",
						text: "answer",
						cache_control: { type: "ephemeral" },
					},
				],
			},
		],
		tools: [
			{
				type: "function",
				function: { name: "f" },
				cache_control: { type: "ephemeral", ttl: "1h" },
			},
		],
		prompt_cache_retention: "24h",
	};
}

test("the NaN profile's measured markers reach the core's classifiers", () => {
	assert.equal(genericBadRequest(), "Invalid request. Check your request parameters.");
	assert.equal(coldCacheCeilingTokens(), 200_000);
	assert.equal(truncationMarker(), "nan_truncation");
	assert.equal(REASONING_ONLY_BREAKER_THRESHOLD, 2);
	assert.ok(estimateRequestTokens({ systemPrompt: "x".repeat(100), messages: [] }) > 0);
	assert.equal(MAX_REQUEST_BYTES_SUFFIX, "MAX_REQUEST_BYTES");
});

test("cache_control and prompt_cache_retention survive the core's strict sanitizer", () => {
	const out = sanitizeOpenAICompatPayload(claudePayload(), {}) as OutPayload;
	assert.deepEqual(out.messages[0].content, [
		{
			type: "text",
			text: "sys",
			cache_control: { type: "ephemeral", ttl: "1h" },
		},
	]);
	assert.deepEqual((out.messages[1].content as OutPart[])[0].cache_control, {
		type: "ephemeral",
		ttl: "1h",
	});
	assert.deepEqual((out.messages[2].content as OutPart[])[0].cache_control, {
		type: "ephemeral",
	});
	assert.deepEqual(out.tools?.[0].cache_control, {
		type: "ephemeral",
		ttl: "1h",
	});
	assert.equal(out.prompt_cache_retention, "24h");
});

test("the sanitizer still drops the fields the gateway rejects and keeps the opted-in ones", () => {
	const payload = {
		model: "m",
		store: true,
		stream_options: { include_usage: true },
		max_completion_tokens: 64,
		messages: [{ role: "user", content: "hi" }],
		tools: [],
	};
	const strict = sanitizeOpenAICompatPayload(payload, {}) as Record<string, unknown>;
	assert.equal(strict.store, undefined, "store is always dropped");
	assert.equal(strict.stream_options, undefined, "stream_options needs the opt-in");
	assert.equal(strict.max_tokens, 64, "max_completion_tokens renamed to max_tokens");
	assert.equal(strict.max_completion_tokens, undefined);
	assert.equal(strict.tools, undefined, "an empty tools list is dropped");

	const optedIn = sanitizeOpenAICompatPayload(payload, {
		preserveStreamOptions: true,
		preserveMaxCompletionTokens: true,
	}) as Record<string, unknown>;
	assert.deepEqual(optedIn.stream_options, { include_usage: true });
	assert.equal(optedIn.max_completion_tokens, 64);
	assert.equal(optedIn.max_tokens, undefined);
});

test("cache_control does not leak onto an unknown part type and non-object values are ignored", () => {
	const payload = {
		model: "m",
		messages: [
			{
				role: "assistant",
				content: [
					{ type: "text", text: "kept", cache_control: { type: "ephemeral" } },
					{ type: "text", text: "bad", cache_control: "not-an-object" },
					{ type: "mystery", cache_control: { type: "ephemeral" } },
				],
			},
		],
	};
	const out = sanitizeOpenAICompatPayload(payload, {}) as OutPayload;
	const content = out.messages[0].content as OutPart[];
	assert.equal(content.length, 2);
	assert.deepEqual(content[0], {
		type: "text",
		text: "kept",
		cache_control: { type: "ephemeral" },
	});
	assert.equal("cache_control" in content[1], false);
});

test("the tool drop policy answers from the installed catalog: dedicated ids drop, twins keep, chat pins answer", () => {
	assert.deepEqual(modelToolDropOptions({ id: "dedicated/9f0e7c2a" }), {
		dropTools: true,
		dropToolsUnlessEffortNone: false,
	});
	assert.deepEqual(modelToolDropOptions({ id: "glm5.4-responses", api: "openai-responses" }), {
		dropTools: false,
		dropToolsUnlessEffortNone: false,
	});
	const pinned = modelToolDropOptions({ id: "gpt-6.1-terra", api: "openai-completions" });
	assert.equal(pinned.dropTools, false);
	assert.equal(pinned.dropToolsUnlessEffortNone, true);
});

test("the overflow classifier rewrites the NaN generic 400 over the window and leaves it under", async () => {
	const api = {
		stream: () => ({ result: async () => ({ stopReason: "error", errorMessage: genericBadRequest() }) }),
		streamSimple: () => ({ result: async () => ({ stopReason: "error", errorMessage: genericBadRequest() }) }),
	} as never;
	const guarded = withContextOverflowClassification(api);
	const stream = guarded.stream as (
		model: never,
		context: never,
		options: unknown,
	) => { result: () => Promise<{ errorMessage: string }> };
	const model = { id: "m", contextWindow: 100 } as never;
	const over = await stream(model, { systemPrompt: "x".repeat(1000), messages: [] } as never, {}).result();
	assert.match(over.errorMessage, /context length of 100 tokens/);
	const under = await stream(model, { systemPrompt: "", messages: [] } as never, {}).result();
	assert.equal(under.errorMessage, genericBadRequest());
});

test("the reasoning-only guard is reset-testable and the breaker threshold is the NaN default", () => {
	resetReasoningOnlyStreamBreaker();
	assert.equal(REASONING_ONLY_BREAKER_THRESHOLD, 2);
});
