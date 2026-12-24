// The NaN usage tool on a session's worker (`usage`, behind code mode): the
// last usage snapshot a NaN model provider keeps, the same figures the
// Settings face and the coding rail's widget show. An agent reads the snapshot
// through the thing's `use` tick; refreshing it is a person's (`refresh` tick,
// the Settings Refresh), so the tool never calls the endpoint.

import { described, type JsonObject, type JsonValue, obj, type Static, str } from "@earendil-works/pi-roam/v1";
import { chord } from "@earendil-works/pi-roam/v1/worker";
import { answered, type CodeModeTool, defineTool, getThingWith } from "@earendil-works/pi-roam/v1/worker/harness";
import { NanModels, UsageSnapshot } from "../../contract.ts";

/** `usage`: the provider thing's stored usage snapshot. */
export function usageTool(): CodeModeTool {
	return defineTool({
		name: "usage",
		description:
			"Reads a NaN model provider's last usage snapshot (`provider`: its thing, as `pi__things__workspace__things` " +
			"names it): credits remaining and allowance, tokens in, cached and out, requests and the window's days, as " +
			"the provider's Settings face shows them. It reads the stored snapshot (a person refreshes it with " +
			"Refresh in the provider's settings); it never calls the endpoint.",
		parameters: obj({
			provider: described(str({ min: 1, max: 200 }), "The NaN model provider's thing."),
		}),
		structuredOutputSchema: UsageSnapshot,
		// A settled script's call keeps no output: the snapshot rides its subject so
		// the card draws the figures after the script.
		subject: usageSubject,
		replay: "safe",
		execute: async ({ provider }, _api, context) =>
			answered(
				await chord(async (ctx) => {
					const held = await getThingWith(NanModels, provider as never, "use", ctx);
					return held.usage.value as Static<typeof UsageSnapshot>;
				}, context),
			),
	});
}

/** `usage`'s subject: the snapshot it read, as the card draws it. */
function usageSubject(_args: object, outcome: { readonly structuredOutput?: unknown } | undefined): JsonObject {
	const answer = outcome?.structuredOutput;
	return typeof answer === "object" && answer !== null && !Array.isArray(answer) ? { usage: answer as JsonValue } : {};
}
