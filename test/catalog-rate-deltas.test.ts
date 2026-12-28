// The 2026-12-28 credit-rate fold (issue #13, AC3 + S1a): the dashboard's
// published rates land in the catalog notes with their provenance and date,
// every `cost` field stays 0, the two un-published tiers keep their recorded
// values marked as owing a re-verification, and the retired qwen3.6 row is
// gone while the live-confirmed models stay.

import assert from "node:assert/strict";
import { test } from "node:test";
import { NAN_GENERATED_MODELS } from "../src/nan-catalog.generated.ts";
import { MANUAL_OVERRIDES } from "../src/nan-catalog-overrides.ts";

/** The 2026-12-28 rates table from issue #13 (dashboard: https://nan.builders/credits). */
const RATES_2026_12_28: Record<string, { input: string; cached: string; output: string; write?: string }> = {
	"deepseek-v4-flash": { input: "10.50", cached: "0.21", output: "42.00" },
	"glm5.3-flash": { input: "6.56", cached: "1.31", output: "21.88" },
	"mimo-v2.6-flash": { input: "7.00", cached: "0.14", output: "14.00" },
	"qwen3.8-flash": { input: "10.12", cached: "1.08", output: "31.73", write: "10.00" },
	"glm5.3": { input: "56.35", cached: "10.47", output: "177.10" },
	"glm5.4": { input: "80.50", cached: "14.95", output: "253.00" },
	"kimi-k3.1-pro": { input: "100.00", cached: "10.00", output: "500.00", write: "100.00" },
	"qwen3.8-max": { input: "120.00", cached: "15.00", output: "360.00" },
	"qwen4-max": { input: "70.65", cached: "3.55", output: "212.00" },
	"deepseek-v4-pro": { input: "86.13", cached: "2.87", output: "258.39" },
	"hy4": { input: "41.70", cached: "2.10", output: "125.05" },
	"hy4-flash": { input: "10.50", cached: "0.21", output: "42.00" },

	"gpt-6.1-terra": { input: "125.00", cached: "6.25", output: "625.00", write: "62.50" },
	"gpt-6.1-sol": { input: "250.00", cached: "12.50", output: "1250.00", write: "125.00" },
	"gpt-6-astra": { input: "1250.00", cached: "125.00", output: "6250.00", write: "625.00" },
	"claude-haiku-5-5": { input: "12.50", cached: "1.25", output: "62.50", write: "15.63" },
	"claude-sonnet-5-5": { input: "250.00", cached: "12.50", output: "1250.00", write: "312.50" },
	"claude-opus-5-5": { input: "500.00", cached: "25.00", output: "2500.00", write: "625.00" },
};

/** The 3 ids the rates page leaves out, verified against the live GET /v1/models read. */
const UNLISTED = ["qwen3.6", "gemma4", "qwen4-35b-a3b"] as const;

/** The two un-published tiers (S1a): recorded, never derived, re-verification owed. */
const OWED_TIERS = {
	"claude-haiku-5-5": "1-hour cache tier",
	"claude-sonnet-5-5": "1-hour cache tier",
	"claude-opus-5-5": "1-hour cache tier",
	"gpt-6.1-terra": "GPT long-context (over 272,000 tokens)",
	"gpt-6.1-sol": "GPT long-context (over 272,000 tokens)",
	"gpt-6-astra": "GPT long-context (over 272,000 tokens)",
} as const;

const noteOf = (id: string): string => {
	const override = MANUAL_OVERRIDES[id];
	assert.ok(override, `${id} missing from MANUAL_OVERRIDES`);
	return override.note;
};

test("every one of the 18 published rates lands in the override notes with its date and provenance", () => {
	for (const [id, rate] of Object.entries(RATES_2026_12_28)) {
		const note = noteOf(id);
		assert.match(note, /nan\.builders\/credits/, `${id} note names the dashboard as its source`);
		assert.match(note, /2026-12-28/, `${id} note carries the fold date`);
		assert.match(note, new RegExp(`${rate.input} credits per 1M input`), `${id} input rate`);
		assert.match(note, new RegExp(`${rate.cached} per 1M (cached input|cache reads)`), `${id} cached-input rate`);
		assert.match(note, new RegExp(`${rate.output} per 1M output`), `${id} output rate`);
		if (rate.write !== undefined) {
			assert.match(note, new RegExp(`${rate.write}.*cache`), `${id} cache-write rate`);
		}
	}
});

test("cost stays 0 on every row and every override", () => {
	for (const entry of NAN_GENERATED_MODELS) {
		assert.deepEqual(entry.cost, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, `${entry.id} cost`);
	}
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		if (override.cost === undefined) continue;
		assert.deepEqual(override.cost, { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 }, `${id} override cost`);
	}
});

test("the two un-published tiers carry the owed re-verification note (S1a)", () => {
	for (const [id, tier] of Object.entries(OWED_TIERS)) {
		const note = noteOf(id);
		assert.match(note, new RegExp(`re-verify owed 2026-12-28`), `${id} names the owed re-verification`);
		assert.ok(note.includes(tier), `${id} note names the ${tier}`);
	}
});

test("the rates page's model set is the catalog's, minus the retired qwen3.6", () => {
	// qwen3.6 was retired from api.nan.builders on 2026-12-23 and the live GET
	// /v1/models drops it while keeping gemma4 and qwen4-35b-a3b.
	const shipped = new Set(NAN_GENERATED_MODELS.map((row) => row.id));
	assert.equal(shipped.has("qwen3.6"), false, "qwen3.6 is retired and must leave the catalog");
	assert.equal(MANUAL_OVERRIDES["qwen3.6"], undefined, "qwen3.6 override is retired");
	for (const id of UNLISTED) {
		assert.equal(shipped.has(id), id !== "qwen3.6", `${id} presence matches the live read`);
	}
	for (const id of Object.keys(RATES_2026_12_28)) {
		assert.equal(shipped.has(id), true, `${id} stays in the catalog`);
	}
});
