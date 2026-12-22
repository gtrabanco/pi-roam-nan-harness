// The NaN model provider on a session's worker: the kind's interface part
// (`thingHarness` — `authorize` runs with Use, the auth lives in memory for
// that request only) and its request code, pi-ai's openai-completions and
// -responses behind the shared NaN defense chain. Each model's own `baseUrl`
// (the thing's endpoint) and request auth are laid over the request before
// dispatch.
import { defineFacet } from "@earendil-works/pi-roam/v1";
import { thingHarness } from "@earendil-works/pi-roam/v1/worker/harness";
import { ModelProviderCode } from "@earendil-works/pi-roam/v1/worker/providers";
import { NanModels } from "./contract.ts";
import { nanProvider } from "./nan-code.ts";

export default defineFacet((_host, self) => {
	// The interface part: nothing else to give (the models tool and the
	// configuration tools are the providers plugin's own).
	thingHarness(self, NanModels);
	// The kind's request code, loaded at the first request.
	self.contribute(ModelProviderCode, [{ kind: NanModels.name, load: async () => nanProvider() }]);
});
