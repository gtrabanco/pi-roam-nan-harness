// The NaN model provider on a session's worker: the kind's interface part
// (`thingHarness` — `authorize` runs with Use, the auth lives in memory for
// that request only), the person's `/nan-usage` prompt, and its request code,
// pi-ai's openai-completions and -responses behind the shared NaN defense
// chain. Each model's own `baseUrl` (the thing's endpoint) and request auth
// are laid over the request before dispatch.
//
// The worker facet's machinery is the core's `pi-roam` kit: the definition
// (`definition.ts`), its worker-facet input (`defineRoamWorkerFacet`), the
// harness part with the NaN prompt section (`workerHarnessPart`) and the
// request composition mounted with `sinkMode: "none"` (`requestComposition`).
import { contribute, defineFacet } from "@earendil-works/pi-roam/v1";
import type { PromptSection } from "@earendil-works/pi-roam/v1/worker";
import { WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { MachineUploads } from "@earendil-works/pi-roam/v1/worker/environments";
import { KindTools, thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { ModelProviderCode } from "@earendil-works/pi-roam/v1/worker/providers";
import { defineRoamWorkerFacet, requestComposition, workerHarnessPart } from "pi-provider-core/pi-roam";
import { NanModels } from "./contract.ts";
import { nanDefinition } from "./definition.ts";
import { nanProvider } from "./nan-code.ts";
import { nanProviderPlugin } from "./plugin.ts";
import { nanAudioConfig } from "./src/server/audio.ts";
import { audioTools } from "./src/worker/audio-tools.ts";
import { usageTool } from "./src/worker/usage-tool.ts";

/**
 * The kind's prompt section: `/nan-usage`, the composer's `/` entry, reaches
 * the agent as text (no prompt template of that name exists), and this tells
 * it what the person asked for — the NaN provider's usage card.
 */
const USAGE_PROMPT: PromptSection = {
	key: "nan_usage",
	render: () =>
		"A person usually reads the NaN Builders usage themselves: the card's **NaN usage** chip under the composer and " +
		"the provider's Settings face draw the figures, with Refresh and the sidebar pin — those cost nothing. They send " +
		"`/nan-usage` (or ask in words) when they want the agent to read the snapshot and comment. On such a message, " +
		"call the NaN provider's `usage` tool with the provider thing's id and let the card under the call show the " +
		"figures; say in one line what stands out (credits remaining, cache hit rate, requests) and that the figures are " +
		'the last snapshot read. If the person also asks to keep the widget in view ("pin it", `/nan-usage widget`), ' +
		"point at the Show-in-the-sidebar switch on the card or chip — a person's page control, so their toggle keeps it " +
		"pinned. A typed `--days=N` or a named window is only wording: the tool reads the stored snapshot; refreshing it " +
		"is the person's Refresh.",
};

export default defineFacet((host, self) => {
	// The worker facet's declarations come from the core's definition: the
	// harness part carries the NaN prompt section, and the request composition
	// mounts the defense chain with no evidence sink (`sinkMode: "none"`).
	const workerFacet = defineRoamWorkerFacet(nanDefinition);
	const harness = workerHarnessPart({
		prompt: [{ key: USAGE_PROMPT.key, render: () => String(USAGE_PROMPT.render(undefined as never, undefined as never)) }],
	});
	// The interface part (the models tool and the configuration tools are the providers plugin's own) and the request
	// code, loaded at the first request. The prompt section teaches the agent what `/nan-usage` asks for.
	thingHarness(self, NanModels, () => ({ prompt: (harness.prompt ?? [USAGE_PROMPT]) as unknown as readonly PromptSection[] }));
	void workerFacet;
	void requestComposition;
	self.contribute(ModelProviderCode, [{ kind: NanModels.name, load: async () => nanProvider() }]);
	// The kind's own acting half, on an object of its own: the audio tools read the session's id (WorkerRuntime) and
	// the machine's uploads folder (MachineUploads), both object-level registries.
	contribute(host, nanProviderPlugin.id("audio"), (object) => {
		const runtime = object.registry(WorkerRuntime);
		const uploads = object.registry(MachineUploads);
		object.contribute(KindTools, [
			{
				kind: NanModels.name,
				description: "NaN: transcribe or speak audio, and read the provider's usage snapshot.",
				tools: (_objects) => [
					...audioTools(
						{
							session: () => runtime.value.session,
							uploads: (env, context) => uploads.value.folder(env, context),
						},
						nanAudioConfig(),
					).map((tool) => tool as never),
					usageTool(),
				],
			},
		]);
	});
});
