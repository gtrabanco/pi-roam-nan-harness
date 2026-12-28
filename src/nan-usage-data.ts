// NaN's `GET /v1/usage` for the plugin's usage widget (recycled from
// pi-nan-provider's `src/usage.ts`, the types and the endpoint client only —
// the command layer stays there). `limit=1` keeps the payload small:
// `totals` always spans the whole window, so the daily rows are never needed.
// Rate limit: 30 requests/min, separate from the model endpoints.

import type { QuotaRow } from "pi-provider-core/pi-roam";
import { activateNanProfile } from "./nan-profile.ts";
import {
	PROVIDER_ATTRIBUTION_HEADER,
	providerAttributionEnabled,
	providerAttributionHeaderValue,
	resolveValidatedBaseUrl,
} from "pi-provider-core";

// Reading the core's env families needs the profile active.
activateNanProfile();

/** NaN's usage endpoint path, API-key authed. */
export const NAN_USAGE_PATH = "/usage";

/**
 * NaN's documented quota table, injected into the core's usage module. NaN
 * publishes no per-model token caps on its rates page (billing runs in
 * credits, per membership) — the table is empty, so the static usage message
 * names no cap the account does not have. Rows enter here only with a cited
 * source, the same rule the catalog's provenance notes follow.
 */
export const NAN_QUOTA_TABLE: readonly QuotaRow[] = [];

/** The read's abort: `/usage`'s cold path aggregates ~10 s (measured 2026-12-25: 9.3–9.7 s on the first hit after ~60 s, ~0.2 s warm), so the read waits well past it. */
export const USAGE_TIMEOUT_MS = 30_000;

/** A model's usage in the window (one `/usage` row's `totals.by_model` entry). */
export interface UsageModelTotals {
	model: string;
	prompt_tokens: number;
	/** Cached input tokens (part of `prompt_tokens`, not added to `total_tokens`). */
	cached_tokens: number;
	completion_tokens: number;
	total_tokens: number;
	api_requests: number;
	/** Credits billed on this model in the window, one decimal. */
	credits: number;
}

/** The window's usage. */
export interface UsageTotals {
	prompt_tokens: number;
	cached_tokens: number;
	completion_tokens: number;
	total_tokens: number;
	api_requests: number;
	credits: number;
	by_model: UsageModelTotals[];
}

/** Lifetime usage, always present. */
export interface UsageAllTime {
	prompt_tokens: number;
	completion_tokens: number;
	total_tokens: number;
	api_requests: number;
	/** When the all-time summary was last computed, ISO 8601 UTC. */
	cached_at: string | null;
}

/** The billing period's credits (`null`: not billed in credits). */
export interface UsageCredits {
	period_start: string;
	period_end: string;
	allowance: number;
	used: number;
	remaining: number;
	pack_credits: number;
	pack_expires_at: string | null;
	/** `true` while the subscription is not active (e.g. a failed payment). */
	frozen: boolean;
}
/** What `GET /v1/usage` answers. */
export interface UsageReport {
	object: "usage.report";
	start_date: string;
	end_date: string;
	totals: UsageTotals;
	all_time: UsageAllTime;
	credits: UsageCredits | null;
}

/** What went wrong on a usage read. */
export interface UsageFetchError {
	status?: number;
	retryAfterSeconds?: number;
	detail?: string;
}

export type FetchUsageResult = { ok: true; report: UsageReport } | { ok: false; error: UsageFetchError };

/** The window a read asks: inclusive UTC days (`start`/`end`, `YYYY-MM-DD`). */
export interface UsageWindow {
	start: string;
	end: string;
	days: number;
}

/** The window ending today; NaN serves at most 90 inclusive days. */
export function usageWindow(days: number): UsageWindow {
	const bounded = Math.min(Math.max(Math.trunc(days), 1), 90);
	const end = new Date();
	const start = new Date(end.getTime() - (bounded - 1) * 86_400_000);
	return {
		start: start.toISOString().slice(0, 10),
		end: end.toISOString().slice(0, 10),
		days: bounded,
	};
}

/** `GET /v1/usage?start_date&end_date&limit=1` with Bearer auth. Never throws. */
export async function fetchUsageReport(options: {
	apiKey: string;
	window: UsageWindow;
	baseUrl?: string;
	fetchImpl?: typeof fetch;
	timeoutMs?: number;
}): Promise<FetchUsageResult> {
	const base = options.baseUrl ?? resolveValidatedBaseUrl();
	const url = `${base}${NAN_USAGE_PATH}?start_date=${options.window.start}&end_date=${options.window.end}&limit=1`;
	const fetchImpl = options.fetchImpl ?? fetch;
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? USAGE_TIMEOUT_MS);
	const attribution = providerAttributionEnabled() ? providerAttributionHeaderValue() : undefined;
	try {
		const response = await fetchImpl(url, {
			method: "GET",
			headers: {
				Authorization: `Bearer ${options.apiKey}`,
				Accept: "application/json",
				...(attribution ? { [PROVIDER_ATTRIBUTION_HEADER]: attribution } : {}),
			},
			cache: "no-store",
			signal: controller.signal,
		});
		if (!response.ok) {
			const retryAfter = Number(response.headers.get("retry-after"));
			let detail: string | undefined;
			try {
				const body = (await response.json()) as {
					error?: { message?: string };
				};
				detail = body?.error?.message;
			} catch {
				// Not a JSON body: the status alone is enough.
			}
			return {
				ok: false,
				error: {
					status: response.status,
					...(Number.isFinite(retryAfter) && retryAfter > 0 ? { retryAfterSeconds: retryAfter } : {}),
					...(detail ? { detail } : {}),
				},
			};
		}
		const report = (await response.json()) as UsageReport;
		if (!report || typeof report !== "object" || !report.totals) {
			return {
				ok: false,
				error: { detail: "unexpected payload from /v1/usage (no totals)" },
			};
		}
		return { ok: true, report };
	} catch (error) {
		return {
			ok: false,
			error: { detail: error instanceof Error ? error.message : String(error) },
		};
	} finally {
		clearTimeout(timeout);
	}
}
