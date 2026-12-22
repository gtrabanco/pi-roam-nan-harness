// Catalog shape for the prompt-cache compat (issue #1): the scoped Claude trio
// declares the retention tiers and the anthropic cache format on BOTH sides of
// the hand-to-machine sync, and no other model declares any of it. The shipped
// snapshot is what Pi Roam's Settings rows and pi-ai's request path read.

import assert from "node:assert/strict";
import { test } from "node:test";
import { NAN_GENERATED_MODELS } from "../src/nan-catalog.generated.ts";
import { NAN_MODELS } from "../src/nan-catalog.ts";
import { MANUAL_OVERRIDES } from "../src/nan-catalog-overrides.ts";

/** The family that carries the documented caching tiers (S4). */
const SCOPED = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"] as const;

const TIERS = { short: 300, long: 3600 } as const;

const entryOf = (id: string) => NAN_GENERATED_MODELS.find((entry) => entry.id === id);
const modelOf = (id: string) => NAN_MODELS.find((model) => model.id === id);

test("the scoped Claude trio declares the cache tiers on the overrides and the snapshot", () => {
	for (const id of SCOPED) {
		const override = MANUAL_OVERRIDES[id];
		assert.ok(override, `${id} missing from MANUAL_OVERRIDES`);
		assert.equal(override.cacheControlFormat, "anthropic", `${id} override cache format`);
		assert.equal(override.supportsLongCacheRetention, true, `${id} override long retention`);
		assert.deepEqual(override.promptCache, TIERS, `${id} override tiers`);

		const entry = entryOf(id);
		assert.ok(entry, `${id} missing from the snapshot`);
		assert.equal(entry.compat?.cacheControlFormat, "anthropic", `${id} snapshot cache format`);
		assert.equal(entry.compat?.supportsLongCacheRetention, true, `${id} snapshot long retention`);
		assert.deepEqual(entry.promptCache, TIERS, `${id} snapshot tiers`);
	}
});

test("no non-scoped model declares the cache tiers", () => {
	const scoped = new Set<string>(SCOPED);
	for (const entry of NAN_GENERATED_MODELS) {
		if (scoped.has(entry.id)) continue;
		assert.equal(entry.promptCache, undefined, `${entry.id} carries promptCache`);
		assert.notEqual(entry.compat?.cacheControlFormat, "anthropic", `${entry.id} carries the anthropic cache format`);
		assert.notEqual(entry.compat?.supportsLongCacheRetention, true, `${entry.id} carries long retention`);
	}
});

test("MANUAL_OVERRIDES and the shipped snapshot agree on the cache fields", () => {
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		const entry = entryOf(id);
		if (!entry) continue; // an override for a model the snapshot does not ship
		assert.deepEqual(
			{
				tiers: entry.promptCache,
				format: entry.compat?.cacheControlFormat,
				long: entry.compat?.supportsLongCacheRetention,
			},
			{
				tiers: override.promptCache,
				format: override.cacheControlFormat,
				long: override.supportsLongCacheRetention,
			},
			`${id} drifted between the overrides and the snapshot`,
		);
	}
});

test("the pi-ai models carry the declared tiers through toModel", () => {
	for (const id of SCOPED) {
		const model = modelOf(id);
		assert.ok(model, `${id} missing from NAN_MODELS`);
		assert.deepEqual(model.promptCache, TIERS, `${id} promptCache lost on the way to pi-ai`);
		assert.equal(model.compat?.cacheControlFormat, "anthropic", `${id} compat lost on the way to pi-ai`);
		assert.equal(model.compat?.supportsLongCacheRetention, true, `${id} long retention lost on the way to pi-ai`);
	}
	const scoped = new Set<string>(SCOPED);
	for (const model of NAN_MODELS) {
		if (scoped.has(model.id)) continue;
		assert.equal(model.promptCache, undefined, `${model.id} carries promptCache to pi-ai`);
	}
});
