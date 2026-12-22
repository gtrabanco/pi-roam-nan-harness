/**
 * The NaN catalog entry shape (recycled from pi-nan-provider's
 * `src/fetch-models.ts`): one frozen declaration per documented chat model,
 * provenance-backed. Types ride `@earendil-works/pi-roam/v1/worker`, which
 * re-exports pi-ai's root.
 */
import type { ModelPromptCache, OpenAICompletionsCompat, ThinkingLevelMap } from "@earendil-works/pi-roam/v1/worker";

export interface GeneratedModelEntry {
	id: string;
	name: string;
	reasoning: boolean;
	input: ("text" | "image")[];
	cost: {
		input: number;
		output: number;
		cacheRead: number;
		cacheWrite: number;
	};
	contextWindow: number;
	maxTokens: number;
	/** NaN docs' reasoning effort values; [] = accepted but model-managed depth. */
	reasoningEffortValues?: string[];
	/**
	 * pi-ai thinking levels to model-specific effort strings. When `off` maps to
	 * undefined in pi-ai, thinkingLevelMap.off supplies the effort NaN
	 * understands (e.g. "none", "minimal") — without it no reasoning_effort is
	 * sent and NaN does NOT disable reasoning (runaway reasoning, #16).
	 */
	thinkingLevelMap?: ThinkingLevelMap;
	/** Compat applied to every NaN-compatible model (LiteLLM-confirmed). */
	compat?: OpenAICompletionsCompat;
	/**
	 * Prompt cache lifetimes per retention tier (seconds). Read by pi-ai's
	 * request path (`compat.cacheControlFormat` gates the emission) and by
	 * Pi Roam's Settings retention rows (`tiersIn`), which read each model's
	 * `promptCache` off its pi-ai definition. A tier is declared only for a
	 * model whose card documents the lifetime.
	 */
	promptCache?: ModelPromptCache;
	/** Streaming API: default `openai-completions`; `"openai-responses"` (#110). */
	api?: "openai-completions" | "openai-responses";
	/** Tools accepted on /v1/chat/completions only at reasoning_effort none. */
	toolsRequireEffortNone?: boolean;
	/** Chat tools rejected on /v1/chat/completions for every effort (#110). */
	toolsNeverOnChat?: boolean;
	/** Base chat id of a `-responses` twin; outgoing model rewritten to it (#114). */
	twinBaseId?: string;
	/** Provenance notes. */
	notes?: string[];
	/** Raw models.dev object preserved verbatim; informational only. */
	extras?: Record<string, unknown>;
}
