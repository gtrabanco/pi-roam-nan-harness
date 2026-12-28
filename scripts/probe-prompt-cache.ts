#!/usr/bin/env bun
/**
 * probe-prompt-cache — the live prompt-cache probe (issue #1, step 1).
 *
 * It answers, against the real gateway, the two questions the shipped catalog
 * declares on the Claude trio (`cacheControlFormat: "anthropic"`,
 * `promptCache: { short: 300, long: 3600 }`, `supportsLongCacheRetention`) from
 * the card alone: does the gateway honour an explicit `cache_control` block
 * (short tier, 5 minutes), and does it honour `ttl: "1h"` plus the
 * `prompt_cache_retention: "24h"` opt-in (long tier)?
 *
 * The record it writes is note-ready: the exact wording the catalog notes cite
 * as evidence for a declared tier (`promptCache`, `supportsLongCacheRetention`)
 * — a model may declare a tier only after a run of this probe says the gateway
 * honours it. Nothing here ships in the catalog: the run is owed to the owner
 * and the result is pasted into the entry's note by a later change.
 *
 * Usage (no key needed for the help):
 *   bun --run probe-prompt-cache --help
 *   NAN_API_KEY=sk-… bun --run probe-prompt-cache
 *   NAN_API_KEY=sk-… bun --run probe-prompt-cache --model claude-opus-5-5 --out probe.json
 */
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { DEFAULT_NAN_BASE_URL, NAN_BASE_URL_ENV, resolveValidatedBaseUrl } from "../src/nan-catalog.ts";

const HELP = `probe-prompt-cache — does NaN honour the prompt-cache levers the catalog declares?

Reads a key from the environment (never from a flag: it must not land in shell
history): ${"NAN_API_KEY"}. The endpoint is ${NAN_BASE_URL_ENV} when set,
otherwise ${DEFAULT_NAN_BASE_URL}.

Each model in scope runs a three-legged probe against /chat/completions on a
prompt large enough for the route to report the cache metric:

  1. cold   — the same prompt twice, no cache_control: the baseline (does the
              gateway cache at all, and does usage report cached tokens?)
  2. short  — the prompt with cache_control { type: "ephemeral" }: the 5-minute
              short tier (promptCache.short)
  3. long   — the prompt with cache_control { type: "ephemeral", ttl: "1h" } and
              prompt_cache_retention: "24h": the ttl 1h option
              (supportsLongCacheRetention + promptCache.long)

A leg is honoured when the warm-up request reports cached prompt tokens and
the gateway answers 200 to both requests. A 200 without cached tokens is a
metric gap, not a capability claim; the record keeps the observed numbers so a
later catalog edit cites what was measured, not a guess.

The record is written to --out (default: probe-prompt-cache.json beside the
cwd) and printed to stdout. A model with no cached tokens on the 1h leg must
NOT widen supportsLongCacheRetention.

Flags:
  -h, --help            this block; exits 0 without a key (no network)
      --model <id>      probe only this catalog model id (default: the
                        catalog's prompt-cache scope, all three Claude 5.5)
      --out <file>      where the record is written (default probe-prompt-cache.json)
      --base-url <url>  override the resolved base URL (validated: https or loopback)
      --timeout <ms>    per-request timeout (default 120000)
`;

interface Options {
	help: boolean;
	model: string | undefined;
	out: string;
	baseUrl: string;
	timeout: number;
}

function parse(argv: string[]): Options {
	const { values } = parseArgs({
		args: argv,
		options: {
			help: { type: "boolean", short: "h", default: false },
			model: { type: "string" },
			out: { type: "string", default: "probe-prompt-cache.json" },
			"base-url": { type: "string" },
			timeout: { type: "string", default: "120000" },
		},
		strict: true,
	});
	const help = values.help === true;
	// The help must answer without a key, a network or a valid endpoint: only
	// resolve the base URL once a probe will actually run.
	const baseUrl = help
		? (values["base-url"] ?? process.env[NAN_BASE_URL_ENV] ?? DEFAULT_NAN_BASE_URL)
		: resolveValidatedBaseUrl(values["base-url"]);
	const timeout = Number(values.timeout);
	if (!Number.isFinite(timeout) || timeout <= 0) {
		throw new Error(`--timeout must be a positive number of milliseconds, got "${values.timeout}"`);
	}
	return { help, model: values.model, out: values.out, baseUrl, timeout };
}

/** The warm prefix the probe sends: big enough to clear a cache minimum. */
const FILLER = "The prompt cache probe keeps the same warm prefix across two calls. ".repeat(120);

/** The three legs of one probe: no cache control, the 5-minute tier, the 1-hour tier. */
const LEG_NAMES = ["cold", "short", "long"] as const;
type LegName = (typeof LEG_NAMES)[number];

/** The declared prompt-cache scope: the models whose notes cite the card's Caching row. */
const SCOPED_MODELS = ["claude-haiku-5-5", "claude-sonnet-5-5", "claude-opus-5-5"] as const;

/**
 * The request one leg sends. Each leg gets its own nonce in the warm prefix so
 * two legs never read each other's cache entry — a leg is honoured only when
 * its own first call warmed the prefix its own second call reads.
 */
function legRequest(model: string, name: LegName, nonce: string): Record<string, unknown> {
	const warmPrefix = `You are a probe [${name}:${nonce}]. ${FILLER}`;
	const systemPart: Record<string, unknown> = {
		type: "text",
		text: warmPrefix,
	};
	if (name !== "cold")
		systemPart.cache_control = name === "long" ? { type: "ephemeral", ttl: "1h" } : { type: "ephemeral" };
	const payload: Record<string, unknown> = {
		model,
		stream: false,
		max_tokens: 8,
		messages: [
			{ role: "system", content: [systemPart] },
			{
				role: "user",
				content: [{ type: "text", text: "Reply with the single word ok." }],
			},
		],
	};
	if (name === "long") payload.prompt_cache_retention = "24h";
	return payload;
}

interface CallResult {
	status: number;
	cachedTokens: number | undefined;
	promptTokens: number | undefined;
	error: string | undefined;
}

async function call(
	baseUrl: string,
	apiKey: string,
	payload: Record<string, unknown>,
	timeout: number,
): Promise<CallResult> {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), timeout);
	try {
		const response = await fetch(`${baseUrl}/chat/completions`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${apiKey}`,
			},
			body: JSON.stringify(payload),
			signal: controller.signal,
		});
		const text = await response.text();
		if (!response.ok)
			return {
				status: response.status,
				cachedTokens: undefined,
				promptTokens: undefined,
				error: text.slice(0, 400),
			};
		let body: {
			usage?: {
				prompt_tokens?: number;
				cached_tokens?: number;
				prompt_tokens_details?: { cached_tokens?: number };
			};
		};
		try {
			body = JSON.parse(text);
		} catch {
			return {
				status: response.status,
				cachedTokens: undefined,
				promptTokens: undefined,
				error: "response is not JSON",
			};
		}
		const usage = body.usage ?? {};
		const cached = usage.cached_tokens ?? usage.prompt_tokens_details?.cached_tokens;
		return {
			status: response.status,
			cachedTokens: cached,
			promptTokens: usage.prompt_tokens,
			error: undefined,
		};
	} catch (error) {
		return {
			status: 0,
			cachedTokens: undefined,
			promptTokens: undefined,
			error: error instanceof Error ? error.message : String(error),
		};
	} finally {
		clearTimeout(timer);
	}
}

interface LegRecord {
	leg: LegName;
	cold: CallResult;
	warm: CallResult;
	honoured: boolean;
}

interface ModelRecord {
	model: string;
	baseUrl: string;
	legs: LegRecord[];
	verdict: { shortTier: boolean; longTier: boolean };
	note: string;
}

async function probeModel(baseUrl: string, apiKey: string, model: string, timeout: number): Promise<ModelRecord> {
	const nonce = randomUUID().slice(0, 8);
	const records: LegRecord[] = [];
	for (const name of LEG_NAMES) {
		const request = legRequest(model, name, nonce);
		const cold = await call(baseUrl, apiKey, request, timeout);
		const warm = await call(baseUrl, apiKey, request, timeout);
		records.push({
			leg: name,
			cold,
			warm,
			honoured:
				cold.status === 200 && warm.status === 200 && warm.cachedTokens !== undefined && warm.cachedTokens > 0,
		});
	}
	const short = records.find((record) => record.leg === "short");
	const long = records.find((record) => record.leg === "long");
	const cold = records.find((record) => record.leg === "cold");
	const shortTier = short?.honoured === true;
	const longTier = long?.honoured === true;
	const note = [
		`prompt-cache probe (${new Date().toISOString().slice(0, 10)}, scripts/probe-prompt-cache.ts):`,
		`cold baseline warm-up reported ${cold?.warm.cachedTokens ?? "no"} cached tokens,`,
		`short tier (cache_control ephemeral) ${shortTier ? "honoured" : "NOT honoured"} (${short?.warm.cachedTokens ?? 0} cached),`,
		`long tier (ttl 1h + prompt_cache_retention 24h) ${longTier ? "honoured" : "NOT honoured"} (${long?.warm.cachedTokens ?? 0} cached).`,
		shortTier ? "The 300s short tier is measured on this route." : "The 300s short tier is unmeasured on this route.",
		longTier
			? "supportsLongCacheRetention may stay true on this model."
			: "supportsLongCacheRetention must NOT widen on this model.",
	].join(" ");
	return {
		model,
		baseUrl,
		legs: records,
		verdict: { shortTier, longTier },
		note,
	};
}

async function main(): Promise<void> {
	const argv = process.argv.slice(2);
	let options: Options;
	try {
		options = parse(argv);
	} catch (error) {
		console.error(error instanceof Error ? error.message : String(error));
		process.exitCode = 2;
		return;
	}
	if (options.help) {
		process.stdout.write(HELP);
		return;
	}
	const apiKey = process.env.NAN_API_KEY?.trim();
	if (!apiKey) {
		console.error(`NAN_API_KEY is not set: export a key and run again (the endpoint is ${options.baseUrl}).`);
		process.exitCode = 2;
		return;
	}
	const models = options.model ? [options.model] : SCOPED_MODELS;
	const records: ModelRecord[] = [];
	for (const model of models) records.push(await probeModel(options.baseUrl, apiKey, model, options.timeout));
	const record = {
		probedAt: new Date().toISOString(),
		baseUrl: options.baseUrl,
		models: records,
	};
	const body = `${JSON.stringify(record, null, 2)}\n`;
	await writeFile(options.out, body);
	process.stdout.write(body);
}

await main();
