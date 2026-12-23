// The NaN model provider on a session's worker: the kind's interface part
// (`thingHarness` — `authorize` runs with Use, the auth lives in memory for
// that request only), the person's `/nan-usage` prompt, and its request code,
// pi-ai's openai-completions and -responses behind the shared NaN defense
// chain. Each model's own `baseUrl` (the thing's endpoint) and request auth
// are laid over the request before dispatch.
import { contribute, defineFacet } from "@earendil-works/pi-roam/v1";
import type { PromptSection } from "@earendil-works/pi-roam/v1/worker";
import { WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { MachineUploads } from "@earendil-works/pi-roam/v1/worker/environments";
import type { SessionObjects } from "@earendil-works/pi-roam/v1/worker/harness";
import { KindTools, thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { ModelProviderCode } from "@earendil-works/pi-roam/v1/worker/providers";
import { NanModels } from "./contract.ts";
import { nanProvider } from "./nan-code.ts";
import { nanProviderPlugin } from "./plugin.ts";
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
		"A person sees the NaN Builders usage by sending `/nan-usage`: the composer inserts that text at the start " +
		"of a message. When a message is `/nan-usage`, or the person asks for their NaN usage, credits or account, " +
		"call the NaN provider's `usage` tool with the provider thing's id and let the card under the call show the " +
		"figures. Say in one line what stands out (credits remaining, cache hit rate, requests) and that the figures " +
		"are the last snapshot read. `/nan-usage widget` asks for the card with its pin: call `usage` the same way and " +
		"add one line telling the person the Show-in-the-sidebar switch sits on the card itself — they toggle it there " +
		"(an agent cannot pin a page widget). A typed `--days=N` or a named window is only wording: the tool reads the " +
		"stored snapshot; refreshing it is the person's Refresh.",
};

export default defineFacet((host, self) => {
	// The interface part (the models tool and the configuration tools are the providers plugin's own) and the request
	// code, loaded at the first request. The prompt section teaches the agent what `/nan-usage` asks for.
	thingHarness(self, NanModels, () => ({ prompt: [USAGE_PROMPT] }));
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
				tools: (_objects: SessionObjects) => [
					...audioTools({
						session: () => runtime.value.session,
						uploads: (env, context) => uploads.value.folder(env, context),
					}),
					usageTool(),
				],
			},
		]);
	});
});
