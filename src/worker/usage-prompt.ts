// The NaN prompt section's text: what the agent is told about the person's
// usage (issue #17). The figures are the page's — the NaN usage chip under the
// composer draws them with zero tokens — so the bare `/nan-usage` command the
// `/` list inserts names no tool call, and the `usage` tool answers a
// natural-language ask about the figures. Kept out of `worker.ts` so the
// routing is readable and testable on its own; the section's key and its
// per-request render are all the worker facet needs from here.

/** The prompt section's key, `nan_usage`. */
export const USAGE_PROMPT_KEY = "nan_usage";

/**
 * The section's text, rendered before each request: `/nan-usage` in the
 * composer is both the `/` list's command and the chip's card, and this tells
 * the agent which of the two is a tool call.
 */
export function usagePromptText(): string {
	return (
		"The person reads the NaN Builders usage figures on the page, with zero tokens: the NaN usage chip under the " +
		"composer, the provider's Settings face and the pinned rail widget draw them, with Refresh and the pin. A " +
		"message that is just the composer's `/nan-usage` command is not a request for the figures: do not call the " +
		"NaN provider's `usage` tool for it — answer in one line that the figures are in the NaN usage chip under the " +
		"composer. Call the `usage` tool only when the person asks for the figures or the commentary in words (for " +
		'example "how much NaN usage is left?"): pass the provider thing\'s id, let the card under the call show the ' +
		"figures, say in one line what stands out (credits remaining, cache hit rate, requests) and that the figures " +
		'are the last snapshot read. If the person also asks to keep the widget in view ("pin it", `/nan-usage ' +
		"widget`), point at the Show-in-the-sidebar switch on the card or the chip — a person's page control, so their " +
		"toggle keeps it pinned. A typed `--days=N` or a named window is only wording: the tool reads the stored " +
		"snapshot; refreshing it is the person's Refresh."
	);
}
