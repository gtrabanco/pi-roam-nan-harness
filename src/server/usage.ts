// The NaN usage the plugin keeps per provider thing, on the server: the
// thing's `usage` value (the widget reads it through the kind's state), and
// the `refreshUsage` read — `GET /v1/usage`, the stored key read within the
// call and zeroed after (`withSecret`). Values carry no secret; the key
// never leaves the server.
//
// The endpoint read and the snapshot shaping come from `pi-provider-core`'s
// usage module (`pi-provider-core/pi-roam`) with the NaN quota table injected;
// this file keeps the per-thing value declaration (its v1 → v2 migration) and
// the credential plumbing the core's module leaves to the host.

import type { Ctx, EpochMs, IdOf, PiRoamPrincipal, Static } from "@earendil-works/pi-roam/v1";
import { Secrets, withSecret } from "@earendil-works/pi-roam/v1/server/secrets";
import {
	isObject,
	PROVIDER_ATTRIBUTION_HEADER,
	providerAttributionEnabled,
	providerAttributionHeaderValue,
	resolveValidatedBaseUrl,
} from "pi-provider-core";
import {
	DEFAULT_USAGE_DAYS,
	fetchUsageReport,
	quotaRows,
	usageSnapshotFailure,
	usageSnapshotOf,
	usageWindow,
} from "pi-provider-core/pi-roam";
import { NanModels, UsageSnapshot } from "../../contract.ts";
import { nanProviderPlugin } from "../../plugin.ts";
import { NAN_QUOTA_TABLE } from "../nan-usage-data.ts";
import { type Credential, hasKey } from "./credentials.ts";

/** Nothing read yet. */
const EMPTY: Static<typeof UsageSnapshot> = {
	status: "failed",
	at: 0 as EpochMs,
	days: DEFAULT_USAGE_DAYS,
};

/**
 * The read's abort: `/usage`'s cold path aggregates ~10 s (measured 2026-12-25:
 * 9.3–9.7 s on the first hit after ~60 s, ~0.2 s warm), so the read waits well
 * past it. The core defaults to 10 s — too short for this endpoint.
 */
const USAGE_TIMEOUT_MS = 30_000;

/** The kind's usage value per provider thing (`gtrabanco.nan.usage`). */
export const Usage = nanProviderPlugin.thingValue(NanModels, "usage", {
	version: 2,
	schema: UsageSnapshot,
	empty: EMPTY,
	migrate: migrateUsageSnapshotV1,
});

/**
 * The NaN quota table the core's usage module renders statically, with absent
 * caps defaulted to 0 in declaration order.
 */
export const NAN_QUOTA_ROWS = quotaRows(NAN_QUOTA_TABLE);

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
		days: typeof days === "number" && days >= 1 && days <= 90 ? days : DEFAULT_USAGE_DAYS,
	};
	if (isObject(totals)) v2.totals = totals as Static<typeof UsageSnapshot>["totals"];
	if (isObject(credits)) v2.credits = credits as Static<typeof UsageSnapshot>["credits"];
	if (Array.isArray(byModel)) v2.byModel = byModel as Static<typeof UsageSnapshot>["byModel"];
	return v2;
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
	const window = usageWindow(days ?? DEFAULT_USAGE_DAYS);
	const value = usage;
	const credentialRow = credential.value.value;
	if (!hasKey(credentialRow)) {
		const noKey = usageSnapshotFailure("noKey", window.days, now()) as Static<typeof UsageSnapshot>;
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
				const attribution = providerAttributionEnabled() ? providerAttributionHeaderValue() : undefined;
				const outcome = await fetchUsageReport({
					apiKey,
					window,
					baseUrl: resolveValidatedBaseUrl(),
					timeoutMs: USAGE_TIMEOUT_MS,
					...(attribution ? { attribution: { [PROVIDER_ATTRIBUTION_HEADER]: attribution } } : {}),
				});
				return outcome.ok
					? (usageSnapshotOf(outcome.report, window.days, now()) as Static<typeof UsageSnapshot>)
					: (usageSnapshotFailure("failed", window.days, now()) as Static<typeof UsageSnapshot>);
			} finally {
				bytes.fill(0);
			}
		},
		ctx,
	);
	await value.update(() => settled, ctx);
	return settled;
}
