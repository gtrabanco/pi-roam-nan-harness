// The NaN model provider on a session's worker: the kind's interface part
// (`thingHarness` — `authorize` runs with Use, the auth lives in memory for
// that request only) and its request code, pi-ai's openai-completions and
// -responses behind the shared NaN defense chain. Each model's own `baseUrl`
// (the thing's endpoint) and request auth are laid over the request before
// dispatch.
import { contribute, defineFacet } from "@earendil-works/pi-roam/v1";
import { WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { MachineUploads } from "@earendil-works/pi-roam/v1/worker/environments";
import type { SessionObjects } from "@earendil-works/pi-roam/v1/worker/harness";
import { KindTools, thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { ModelProviderCode } from "@earendil-works/pi-roam/v1/worker/providers";
import { NanModels } from "./contract.ts";
import { nanProvider } from "./nan-code.ts";
import { nanProviderPlugin } from "./plugin.ts";
import { audioTools } from "./src/worker/audio-tools.ts";

export default defineFacet((host, self) => {
	// The interface part (the models tool and the configuration tools are the providers plugin's own) and the request
	// code, loaded at the first request.
	thingHarness(self, NanModels);
	self.contribute(ModelProviderCode, [{ kind: NanModels.name, load: async () => nanProvider() }]);
	// The kind's own acting half, on an object of its own: the audio tools read the session's id (WorkerRuntime) and
	// the machine's uploads folder (MachineUploads), both object-level registries.
	contribute(host, nanProviderPlugin.id("audio"), (object) => {
		const runtime = object.registry(WorkerRuntime);
		const uploads = object.registry(MachineUploads);
		object.contribute(KindTools, [
			{
				kind: NanModels.name,
				description: "NaN audio: transcribe a file, speak text into one.",
				tools: (_objects: SessionObjects) =>
					audioTools({
						session: () => runtime.value.session,
						uploads: (env, context) => uploads.value.folder(env, context),
					}),
			},
		]);
	});
});
