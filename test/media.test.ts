import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchUsageReport, usageWindow } from "../src/nan-usage-data.ts";
import { isAudioContainer, knownVoice } from "pi-provider-core/pi-roam";
import { nanAudioEngine } from "../src/nan-audio-runtime.ts";
import { nanAudioConfig, VOICES } from "../src/server/audio.ts";

test("usageWindow clamps to 90 days and answers inclusive dates", () => {
	const window90 = usageWindow(400);
	assert.equal(window90.days, 90);
	const window1 = usageWindow(0);
	assert.equal(window1.days, 1);
	assert.equal(window1.start, window1.end);
});

test("fetchUsageReport answers the report's totals and credits", async () => {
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
		all_time: {
			prompt_tokens: 1,
			completion_tokens: 1,
			total_tokens: 2,
			api_requests: 1,
			cached_at: null,
		},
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
	let auth!: string | null;
	const result = await fetchUsageReport({
		apiKey: "sk-test",
		window: usageWindow(30),
		baseUrl: "https://stub.test/v1",
		fetchImpl: async (_input, init) => {
			auth = new Headers(init?.headers).get("Authorization");
			return new Response(JSON.stringify(report), {
				status: 200,
				headers: { "content-type": "application/json" },
			});
		},
	});
	assert.equal(auth, "Bearer sk-test");
	assert.ok(result.ok);
	if (result.ok) {
		assert.equal(result.report.totals.prompt_tokens, 1000);
		assert.equal(result.report.credits?.remaining, 14987.5);
	}
});

test("fetchUsageReport maps a refused endpoint to error with its status", async () => {
	const result = await fetchUsageReport({
		apiKey: "sk-test",
		window: usageWindow(30),
		baseUrl: "https://stub.test/v1",
		fetchImpl: async () => new Response('{"error":{"message":"bad key"}}', { status: 401 }),
	});
	assert.ok(!result.ok);
	if (!result.ok) assert.equal(result.error.status, 401);
});

const WAV = new Uint8Array([0x52, 0x49, 0x46, 0x46, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

test("the core audio engine posts the audio as multipart and answers the text", async () => {
	let seen: FormData | undefined;
	const text = await nanAudioEngine.transcribe(
		{ audio: WAV, name: "clip.wav", language: "es" },
		{
			apiKey: "sk-test",
			fetchImpl: async (_input, init) => {
				seen = init?.body as FormData;
				return new Response(JSON.stringify({ text: "hola" }), { status: 200 });
			},
		},
	);
	assert.equal(text, "hola");
	assert.equal(seen?.get("model"), "whisper");
});

test("the core audio engine refuses what no container sniff passes", async () => {
	await assert.rejects(
		nanAudioEngine.transcribe(
			{ audio: new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), name: "noise.bin" },
			{ apiKey: "sk", fetchImpl: async () => new Response("{}", { status: 200 }) },
		),
		/recognised audio container/,
	);
	assert.ok(!isAudioContainer(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])));
	assert.ok(isAudioContainer(WAV));
});

test("the core audio engine answers the audio bytes with the format's mime type", async () => {
	const made = await nanAudioEngine.speak(
		{ text: "hola", voice: "ef_dora" },
		{
			apiKey: "sk-test",
			fetchImpl: async (_input, init) => {
				const body = JSON.parse(String(init?.body));
				assert.equal(body.model, "kokoro");
				assert.equal(body.voice, "ef_dora");
				return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
			},
		},
	);
	assert.equal(made.mimeType, "mp3");
	assert.equal(made.audio.length, 3);
});

test("the voice catalog carries the documented voices", () => {
	assert.ok(Object.keys(VOICES).length > 1);
	assert.ok(knownVoice(nanAudioConfig(), "af_heart"));
	assert.ok(!knownVoice(nanAudioConfig(), "obama"));
});
