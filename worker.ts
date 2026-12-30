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
import { USAGE_PROMPT_KEY, usagePromptText } from "./src/worker/usage-prompt.ts";
import { usageTool } from "./src/worker/usage-tool.ts";

/**
 * The kind's prompt section: the NaN usage routing, rendered from its own
 * module (`src/worker/usage-prompt.ts`) so the text stays testable on its own.
 */
const USAGE_PROMPT: PromptSection = {
	key: USAGE_PROMPT_KEY,
	render: () => usagePromptText(),
};

export default defineFacet((host, self) => {
	// The worker facet's declarations come from the core's definition: the
	// harness part carries the NaN prompt section, and the request composition
	// mounts the defense chain with no evidence sink (`sinkMode: "none"`).
	const workerFacet = defineRoamWorkerFacet(nanDefinition);
	const harness = workerHarnessPart({
		prompt: [{ key: USAGE_PROMPT_KEY, render: () => usagePromptText() }],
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
