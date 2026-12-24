// Catalog shape for the two pi-ai 1.11.0 compat flags ported from
// pi-nan-provider's on-record measurements (issue #3):
// - `compat.promptCacheKeyMode: "enabled"` on the Claude trio only (S1);
// - `compat.supportsMidConvoToolAdditions: true` on the three #58-bis measured
//   ids only (S2), leaving the -responses twins and every other id absent.
// Both sides of the hand-to-machine sync (MANUAL_OVERRIDES and the shipped
// snapshot) must carry the same declarations, and each declared note carries
// the ported measurement record with its URL and date.

import assert from "node:assert/strict";
import { test } from "node:test";
import { NAN_GENERATED_MODELS } from "../src/nan-catalog.generated.ts";
import { NAN_MODELS } from "../src/nan-catalog.ts";
import { MANUAL_OVERRIDES } from "../src/nan-catalog-overrides.ts";

/** The Claude family that carries the measured prompt-cache-key declaration (AC1). */
const CACHE_KEY_TRIO = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"] as const;

/** The three ids measured by the #58-bis battery (AC2). */
const TOOL_ADDITIONS_IDS = ["deepseek-v4-flash", "qwen4-35b-a3b", "qwen4-max"] as const;

/** The ported probe record: owner-approved live probe, 2026-12-22, pi-nan-provider #58-bis. */
const PROBE_RECORD = /#58-bis, owner-approved live probe 2026-12-22/;

const entryOf = (id: string) => NAN_GENERATED_MODELS.find((entry) => entry.id === id);
const modelOf = (id: string) => NAN_MODELS.find((model) => model.id === id);

test("the Claude trio declares promptCacheKeyMode enabled on the overrides and the snapshot", () => {
	for (const id of CACHE_KEY_TRIO) {
		const override = MANUAL_OVERRIDES[id];
		assert.ok(override, `${id} missing from MANUAL_OVERRIDES`);
		assert.equal(override.promptCacheKeyMode, "enabled", `${id} override promptCacheKeyMode`);

		const entry = entryOf(id);
		assert.ok(entry, `${id} missing from the snapshot`);
		assert.equal(entry.compat?.promptCacheKeyMode, "enabled", `${id} snapshot promptCacheKeyMode`);

		const model = modelOf(id);
		assert.ok(model, `${id} missing from NAN_MODELS`);
		assert.equal(model.compat?.promptCacheKeyMode, "enabled", `${id} promptCacheKeyMode lost on the way to pi-ai`);

		assert.match(override.note, PROBE_RECORD, `${id} override note lacks the ported probe record`);
		assert.match(
			(entry.notes ?? []).join("\n"),
			PROBE_RECORD,
			`${id} snapshot note lacks the ported probe record`,
		);
	}
});

test("no model outside the Claude trio declares promptCacheKeyMode", () => {
	const trio = new Set<string>(CACHE_KEY_TRIO);
	for (const entry of NAN_GENERATED_MODELS) {
		if (trio.has(entry.id)) continue;
		assert.equal(entry.compat?.promptCacheKeyMode, undefined, `${entry.id} carries promptCacheKeyMode`);
	}
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		if (trio.has(id)) continue;
		assert.equal(override.promptCacheKeyMode, undefined, `${id} override carries promptCacheKeyMode`);
	}
	for (const model of NAN_MODELS) {
		if (trio.has(model.id)) continue;
		assert.equal(model.compat?.promptCacheKeyMode, undefined, `${model.id} carries promptCacheKeyMode to pi-ai`);
	}
});

test("exactly the three #58-bis ids declare supportsMidConvoToolAdditions true", () => {
	for (const id of TOOL_ADDITIONS_IDS) {
		const override = MANUAL_OVERRIDES[id];
		assert.ok(override, `${id} missing from MANUAL_OVERRIDES`);
		assert.equal(override.midConvoToolAdditions, true, `${id} override midConvoToolAdditions`);

		const entry = entryOf(id);
		assert.ok(entry, `${id} missing from the snapshot`);
		assert.equal(
			entry.compat?.supportsMidConvoToolAdditions,
			true,
			`${id} snapshot supportsMidConvoToolAdditions`,
		);

		const model = modelOf(id);
		assert.ok(model, `${id} missing from NAN_MODELS`);
		assert.equal(
			model.compat?.supportsMidConvoToolAdditions,
			true,
			`${id} supportsMidConvoToolAdditions lost on the way to pi-ai`,
		);

		assert.match(override.note, PROBE_RECORD, `${id} override note lacks the ported probe record`);
		assert.match(
			(entry.notes ?? []).join("\n"),
			PROBE_RECORD,
			`${id} snapshot note lacks the ported probe record`,
		);
	}
});

test("every other catalog entry leaves supportsMidConvoToolAdditions absent", () => {
	const measured = new Set<string>(TOOL_ADDITIONS_IDS);
	for (const entry of NAN_GENERATED_MODELS) {
		if (measured.has(entry.id)) continue;
		assert.equal(
			entry.compat?.supportsMidConvoToolAdditions,
			undefined,
			`${entry.id} carries supportsMidConvoToolAdditions`,
		);
	}
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		if (measured.has(id)) continue;
		assert.equal(override.midConvoToolAdditions, undefined, `${id} override carries midConvoToolAdditions`);
	}
	for (const model of NAN_MODELS) {
		if (measured.has(model.id)) continue;
		assert.equal(
			model.compat?.supportsMidConvoToolAdditions,
			undefined,
			`${model.id} carries supportsMidConvoToolAdditions to pi-ai`,
		);
	}
});

test("deepseek-v4-pro keeps its supportsMidConvoSystemMessages false pin untouched", () => {
	const override = MANUAL_OVERRIDES["deepseek-v4-pro"];
	assert.ok(override, "deepseek-v4-pro missing from MANUAL_OVERRIDES");
	assert.equal(override.midConvoSystemMessages, false, "deepseek-v4-pro override pin");
	const entry = entryOf("deepseek-v4-pro");
	assert.ok(entry, "deepseek-v4-pro missing from the snapshot");
	assert.equal(entry.compat?.supportsMidConvoSystemMessages, false, "deepseek-v4-pro snapshot pin");
});

test("MANUAL_OVERRIDES and the shipped snapshot agree on both ported flags", () => {
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		const entry = entryOf(id);
		if (!entry) continue; // an override for a model the snapshot does not ship
		assert.equal(
			entry.compat?.promptCacheKeyMode,
			override.promptCacheKeyMode,
			`${id} promptCacheKeyMode drifted between the overrides and the snapshot`,
		);
		assert.equal(
			entry.compat?.supportsMidConvoToolAdditions,
			override.midConvoToolAdditions,
			`${id} supportsMidConvoToolAdditions drifted between the overrides and the snapshot`,
		);
	}
});
