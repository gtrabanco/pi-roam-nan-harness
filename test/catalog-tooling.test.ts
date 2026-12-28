// The catalog pipeline through pi-provider-core's catalog tooling (issue #13,
// P3): the snapshot folds from the overrides table, its twins derive from
// their base, the verdict is validateCatalog, and every note survives intact.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { validateCatalog } from "pi-provider-core/pi-roam";
import { GENERATED_CATALOG_META, NAN_GENERATED_MODELS } from "../src/nan-catalog.generated.ts";
import { MANUAL_OVERRIDES, MODEL_DETAIL_NOTES } from "../src/nan-catalog-overrides.ts";

const snapshotSource = readFileSync(new URL("../src/nan-catalog.generated.ts", import.meta.url), "utf8");

// The fields every row declares — the validator's required list.
const REQUIRED_FIELDS = ["name", "reasoning", "input", "cost", "contextWindow", "maxTokens", "reasoningEffortValues", "thinkingLevelMap", "compat", "notes"] as const;

// The shared note prefixes every row opens with.
const COMPAT_PREFIX = "compat matches the maintainer's working ~/.pi/agent/models.json";
const COST_PREFIX = "cost 0 on every model:";

// The two flag fragments the override note splits into their own notes.
const FLAG_SPLIT = / (?=supportsMidConvoToolAdditions|promptCacheKeyMode)/;

test("every override in the table has a snapshot row and the reverse", () => {
	const ids = new Set(NAN_GENERATED_MODELS.map((row) => row.id));
	assert.deepEqual([...ids].sort(), Object.keys(MANUAL_OVERRIDES).sort());
	assert.equal(NAN_GENERATED_MODELS.length, GENERATED_CATALOG_META.modelCount);
	assert.deepEqual(GENERATED_CATALOG_META.models, NAN_GENERATED_MODELS.map((row) => row.id));
});

test("the snapshot rows validate through the core's validator (fields + provenance)", () => {
	// validateCatalog reads one `note` string; the record's provenance is its
	// `notes` list, so the projection hands it the joined text.
	const rows = NAN_GENERATED_MODELS.map((row) => ({ ...row, note: (row.notes ?? []).join("\n") }));
	const table = Object.fromEntries(Object.entries(MANUAL_OVERRIDES).map(([id, o]) => [id, { ...o, note: o.note }]));
	const verdict = validateCatalog(rows, table, { fields: REQUIRED_FIELDS });
	assert.deepEqual(verdict.problems, []);
	assert.equal(verdict.ok, true);
});

test("every provenance note survives byte-identical to the override table's own text", () => {
	for (const row of NAN_GENERATED_MODELS) {
		const notes = row.notes ?? [];
		const joined = notes.join("\n");
		assert.ok(notes.length >= 2, `${row.id} carries the compat + cost notes`);
		assert.ok(notes[0].startsWith(COMPAT_PREFIX), `${row.id} compat note`);
		assert.ok(notes[1].startsWith(COST_PREFIX), `${row.id} cost note`);
		const detail = MODEL_DETAIL_NOTES[row.id];
		if (detail !== undefined) assert.ok(joined.includes(`detail: "${row.id}" — ${detail}`), `${row.id} detail note`);
		for (const segment of MANUAL_OVERRIDES[row.id].note.split(FLAG_SPLIT)) {
			assert.ok(joined.includes(segment.trim()), `${row.id} keeps its note fragment verbatim`);
		}
	}
});

test("the note count is stable (a regeneration loses no note)", () => {
	const total = NAN_GENERATED_MODELS.reduce((count, row) => count + (row.notes?.length ?? 0), 0);
	// 93 notes over 24 rows: the shipped 96 included the three notes of the
	// retired `qwen3.6` row (2026-12-23, P6 fold) — every surviving row keeps
	// every note it had.
	assert.equal(total, 93, "the snapshot ships 93 provenance notes");
	assert.equal(NAN_GENERATED_MODELS.length, 24, "the snapshot ships 24 rows");
	const qwen = NAN_GENERATED_MODELS.find((row) => row.id === "qwen3.6");
	assert.equal(qwen, undefined, "the retired qwen3.6 row is gone");
});

test("the emitted file keeps the module shape the runtime imports", () => {
	assert.match(snapshotSource, /export const NAN_GENERATED_MODELS: readonly GeneratedModelEntry\[\]/);
	assert.match(snapshotSource, /export const GENERATED_CATALOG_META = \{/);
	assert.match(snapshotSource, /import type \{ GeneratedModelEntry \} from "pi-provider-core";/);
});

test("the responses twins carry their base's capabilities and their own transport", () => {
	const byId = new Map(NAN_GENERATED_MODELS.map((row) => [row.id, row]));
	for (const [id, override] of Object.entries(MANUAL_OVERRIDES)) {
		if (override.twinBaseId === undefined) continue;
		const twin = byId.get(id);
		const base = byId.get(override.twinBaseId);
		assert.ok(twin && base, `${id} twin + base rows`);
		assert.equal(twin.api, "openai-responses", `${id} rides the responses transport`);
		assert.equal(twin.twinBaseId, override.twinBaseId, `${id} names its base`);
		for (const field of ["reasoningEffortValues", "thinkingLevelMap", "contextWindow", "maxTokens", "input", "cost"] as const) {
			assert.deepEqual(twin[field], base[field], `${id} ${field} matches the base`);
		}
		// The base's chat-route tool flags do not ride the responses twin.
		assert.equal(twin.toolsRequireEffortNone, undefined, `${id} carries no chat tool flag`);
		assert.equal(twin.toolsNeverOnChat, undefined, `${id} carries no chat tool flag`);
	}
});
