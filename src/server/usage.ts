// The NaN usage the plugin keeps per provider thing, on the server: the
// thing's `usage` value (the widget reads it through the kind's state), and
// the `refreshUsage` read — `GET /v1/usage`, the stored key read within the
// call and zeroed after (`withSecret`). Values carry no secret; the key
// never leaves the server.

import type { Ctx, EpochMs, IdOf, PiRoamPrincipal, Static } from "@earendil-works/pi-roam/v1";
import { Secrets, withSecret } from "@earendil-works/pi-roam/v1/server/secrets";
import { NanModels, UsageSnapshot } from "../../contract.ts";
import { nanProviderPlugin } from "../../plugin.ts";
import { fetchUsageReport, type UsageReport, type UsageTotals, usageWindow } from "../nan-usage.ts";
import { type Credential, hasKey } from "./credentials.ts";

/** Nothing read yet. */
const EMPTY: Static<typeof UsageSnapshot> = { status: "failed", at: 0 as EpochMs, days: 30 };

/** The kind's usage value per provider thing (`gtrabanco.nan.usage`). */
export const Usage = nanProviderPlugin.thingValue(NanModels, "usage", {
	version: 1,
	schema: UsageSnapshot,
	empty: EMPTY,
});

/** The window the first read of a thing keeps (`refreshUsage` offers the others). */
const DEFAULT_DAYS = 30;

/** The report's answer as the snapshot keeps it. */
function snapshotOf(report: UsageReport, days: number, at: Static<typeof EpochMs>): Static<typeof UsageSnapshot> {
	const totals: UsageTotals = report.totals;
	const credits = report.credits;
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
					},
				}),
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
		const noKey: Static<typeof UsageSnapshot> = { status: "noKey", at: now(), days: windowDays };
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
				const outcome = await fetchUsageReport({ apiKey, window: usageWindow(windowDays) });
				return outcome.ok
					? snapshotOf(outcome.report, windowDays, now())
					: ({ status: "failed" as const, at: now(), days: windowDays } satisfies Static<typeof UsageSnapshot>);
			} finally {
				bytes.fill(0);
			}
		},
		ctx,
	);
	await value.update(() => settled, ctx);
	return settled;
}
