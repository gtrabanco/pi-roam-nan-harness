// The NaN usage the plugin keeps per provider thing, on the server: the
// thing's `usage` value (the widget reads it through the kind's state), and
// the `refreshUsage` read — `GET /v1/usage`, the stored key read within the
// call and zeroed after (`withSecret`). Values carry no secret; the key
// never leaves the server.

import type { Ctx, EpochMs, IdOf, PiRoamPrincipal, Static } from "@earendil-works/pi-roam/v1";
import { Secrets, withSecret } from "@earendil-works/pi-roam/v1/server/secrets";
import { NanModels, UsageSnapshot, type UsageSnapshotModel } from "../../contract.ts";
import { nanProviderPlugin } from "../../plugin.ts";
import {
	fetchUsageReport,
	type UsageModelTotals,
	type UsageReport,
	type UsageTotals,
	usageWindow,
} from "../nan-usage-data.ts";
import { type Credential, hasKey } from "./credentials.ts";
import { isObject } from "pi-provider-core";

/** Nothing read yet. */
const EMPTY: Static<typeof UsageSnapshot> = {
	status: "failed",
	at: 0 as EpochMs,
	days: 30,
};

/** The kind's usage value per provider thing (`gtrabanco.nan.usage`). */
export const Usage = nanProviderPlugin.thingValue(NanModels, "usage", {
	version: 2,
	schema: UsageSnapshot,
	empty: EMPTY,
	migrate: migrateUsageSnapshotV1,
});

/**
 * Version 1 stored the same shape before `credits.modelLimits` and `byDay`
 * entered the contract; both are optional, so an old row migrates as-is and
 * the missing sections simply read as `undefined` (the class-4 breakage in
 * log 2026-12-24 — a v1 fingerprint change without a bump — parked the whole
 * provider thing). Unknown rows keep every field still valid for v2.
 */
export function migrateUsageSnapshotV1(old: unknown): Static<typeof UsageSnapshot> {
	if (!isObject(old)) return { ...EMPTY };
	const { status, at, days, totals, credits, byModel } = old as Partial<Record<keyof Static<typeof UsageSnapshot>, unknown>>;
	const v2: Static<typeof UsageSnapshot> = {
		status: status === "ok" || status === "noKey" ? status : "failed",
		at: (typeof at === "number" ? at : 0) as EpochMs,
		days: typeof days === "number" && days >= 1 && days <= 90 ? days : DEFAULT_DAYS,
	};
	if (isObject(totals)) v2.totals = totals as Static<typeof UsageSnapshot>["totals"];
	if (isObject(credits)) v2.credits = credits as Static<typeof UsageSnapshot>["credits"];
	if (Array.isArray(byModel)) v2.byModel = byModel as Static<typeof UsageSnapshot>["byModel"];
	return v2;
}

/** The window's default length and the per-model breakdown's cap. */
const DEFAULT_DAYS = 30;
const BY_MODEL_MAX = 24;

/** The report's answer as the snapshot keeps it. */
function snapshotOf(report: UsageReport, days: number, at: Static<typeof EpochMs>): Static<typeof UsageSnapshot> {
	const totals: UsageTotals = report.totals;
	const credits = report.credits;
	// Heaviest first: the donut draws the top of the list and folds the rest into Other.
	const byModel = [...totals.by_model]
		.toSorted((a, b) => b.credits - a.credits || b.total_tokens - a.total_tokens)
		.slice(0, BY_MODEL_MAX);
	return {
		status: "ok",
		at,
		days,
		totals: {
			promptTokens: totals.prompt_tokens,
			cachedTokens: totals.cached_tokens,
			completionTokens: totals.completion_tokens,
			apiRequests: totals.api_requests,
			credits: totals.credits,
		},
		// Not billed in credits: the billing section stays out.
		...(credits === null
			? {}
			: {
					credits: {
						allowance: credits.allowance,
						used: credits.used,
						remaining: credits.remaining,
						packCredits: credits.pack_credits,
						frozen: credits.frozen,
						periodStart: credits.period_start,
						periodEnd: credits.period_end,
					},
				}),
		...(byModel.length > 0 ? { byModel: byModel.map(modelOf) } : {}),
	};
}

/** One `/usage` row's per-model totals, as the snapshot keeps it. */
function modelOf(row: UsageModelTotals): UsageSnapshotModel {
	return {
		model: row.model,
		promptTokens: row.prompt_tokens,
		cachedTokens: row.cached_tokens,
		completionTokens: row.completion_tokens,
		apiRequests: row.api_requests,
		credits: row.credits,
	};
}

/** Milliseconds since the epoch, as the value keeps it. */
function now(): Static<typeof EpochMs> {
	return Date.now() as Static<typeof EpochMs>;
}

/**
 * Reads `provider`'s usage now over `days` and writes the snapshot: `noKey`
 * without a stored key, the endpoint's answer as `ok` (its words never reach
 * state), else `failed`. The key is read within the call and zeroed after.
 */
export async function refreshUsage(
	provider: IdOf<typeof NanModels>,
	usage: ReturnType<typeof Usage.at>,
	credential: ReturnType<typeof Credential.at>,
	days: number | undefined,
	ctx: Ctx<PiRoamPrincipal>,
): Promise<Static<typeof UsageSnapshot>> {
	const windowDays = Math.min(Math.max(Math.trunc(days ?? DEFAULT_DAYS), 1), 90);
	const value = usage;
	const credentialRow = credential.value.value;
	if (!hasKey(credentialRow)) {
		const noKey: Static<typeof UsageSnapshot> = {
			status: "noKey",
			at: now(),
			days: windowDays,
		};
		await value.update(() => noKey, ctx);
		return noKey;
	}
	const secrets = await ctx.get(Secrets, {});
	const settled = await withSecret(
		secrets,
		{ thing: provider, token: credentialRow.token },
		async (bytes) => {
			try {
				const apiKey = (JSON.parse(new TextDecoder().decode(bytes)) as { apiKey?: string }).apiKey ?? "";
				const outcome = await fetchUsageReport({
					apiKey,
					window: usageWindow(windowDays),
				});
				return outcome.ok
					? snapshotOf(outcome.report, windowDays, now())
					: ({
							status: "failed" as const,
							at: now(),
							days: windowDays,
						} satisfies Static<typeof UsageSnapshot>);
			} finally {
				bytes.fill(0);
			}
		},
		ctx,
	);
	await value.update(() => settled, ctx);
	return settled;
}
