// The usage snapshot's stored-value migration: version 1 rows (stored before
// `credits.modelLimits` and `byDay` entered the contract) must migrate, on
// read, into the version-2 schema — a v1-shape read with no migration is what
// broke the provider thing on 2026-12-24 ("stored with another schema at
// version 1").

import assert from "node:assert/strict";
import { test } from "node:test";
import type { UsageSnapshot } from "../contract.ts";
import { migrateUsageSnapshotV1 } from "../src/server/usage.ts";

/** A snapshot as the old version-1 code wrote it (no byDay, no modelLimits). */
function v1Row(): UsageSnapshot {
	return {
		status: "ok",
		at: 1_800_000_000_000 as UsageSnapshot["at"],
		days: 30,
		totals: { promptTokens: 10, cachedTokens: 4, completionTokens: 6, apiRequests: 2, credits: 0 },
		credits: {
			allowance: 100,
			used: 20,
			remaining: 80,
			packCredits: 0,
			frozen: false,
		},
		byModel: [{ model: "nan-1", promptTokens: 10, cachedTokens: 4, completionTokens: 6, apiRequests: 2, credits: 0 }],
	} as UsageSnapshot; // v1 rows have no modelLimits / byDay; the cast holds the old shape
}

test("migrateUsageSnapshotV1 carries a v1 row into the v2 schema, sections intact", () => {
	const migrated = migrateUsageSnapshotV1(v1Row());
	assert.equal(migrated.status, "ok");
	assert.equal(migrated.at, 1_800_000_000_000);
	assert.equal(migrated.days, 30);
	assert.deepEqual(migrated.totals, { promptTokens: 10, cachedTokens: 4, completionTokens: 6, apiRequests: 2, credits: 0 });
	assert.ok(migrated.credits);
	assert.equal(migrated.credits.allowance, 100);
	assert.equal(migrated.credits.packCredits, 0);
	// Optional v2 sections read as absent, never as a broken value.
	assert.equal(migrated.credits.modelLimits, undefined);
	assert.equal(migrated.byDay, undefined);
});

test("migrateUsageSnapshotV1 carries never-read and failed rows untouched", () => {
	const empty: UsageSnapshot = { status: "failed", at: 0 as UsageSnapshot["at"], days: 30 };
	assert.deepEqual(migrateUsageSnapshotV1(empty), empty);
	const noKey: UsageSnapshot = { status: "noKey", at: 5 as UsageSnapshot["at"], days: 30 };
	const migrated = migrateUsageSnapshotV1(noKey);
	assert.equal(migrated.status, "noKey");
	assert.equal(migrated.totals, undefined);
	assert.equal(migrated.credits, undefined);
	assert.equal(migrated.byModel, undefined);
});
