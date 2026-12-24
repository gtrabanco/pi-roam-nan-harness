// Prompt-cache passthrough (issue #1): the sanitizer keeps `cache_control` on
// text parts and `prompt_cache_retention` only when the model's declared compat
// asks for them, the way it keeps `stream_options` (#4). A model without the
// declaration keeps the strict payload — the fields never ride globally.

import assert from "node:assert/strict";
import { test } from "node:test";
import { sanitizeOpenAICompatPayload } from "../src/openai-compat-sanitizer.ts";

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

test("cache_control survives on text parts when the model declares the anthropic format", () => {
	const out = sanitizeOpenAICompatPayload(claudePayload(), {
		preserveCacheControl: true,
		preservePromptCacheRetention: true,
	}) as OutPayload;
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

test("a model without the declared format loses cache_control and prompt_cache_retention", () => {
	const out = sanitizeOpenAICompatPayload(claudePayload(), {}) as OutPayload;
	assert.equal(out.prompt_cache_retention, undefined);
	for (const message of out.messages) {
		const parts: unknown[] = Array.isArray(message.content) ? message.content : [message.content];
		for (const part of parts) {
			assert.equal(
				typeof part === "object" && part !== null && "cache_control" in part,
				false,
				`${message.role} part kept cache_control`,
			);
		}
	}
	assert.equal("cache_control" in (out.tools?.[0] ?? {}), false);
});

test("prompt_cache_retention follows the long-cache opt-in, not the format opt-in", () => {
	const payload = {
		model: "m",
		messages: [{ role: "user", content: "hi" }],
		prompt_cache_retention: "24h",
	};
	const kept = sanitizeOpenAICompatPayload(payload, {
		preservePromptCacheRetention: true,
	}) as OutPayload;
	assert.equal(kept.prompt_cache_retention, "24h");
	const dropped = sanitizeOpenAICompatPayload(payload, {
		preserveCacheControl: true,
	}) as OutPayload;
	assert.equal(dropped.prompt_cache_retention, undefined);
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
	const out = sanitizeOpenAICompatPayload(payload, {
		preserveCacheControl: true,
	}) as OutPayload;
	const content = out.messages[0].content as OutPart[];
	assert.equal(content.length, 2);
	assert.deepEqual(content[0], {
		type: "text",
		text: "kept",
		cache_control: { type: "ephemeral" },
	});
	assert.equal("cache_control" in content[1], false);
});
