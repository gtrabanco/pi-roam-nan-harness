// The NaN kind's sign-in flow: one method, a typed key, held on the server
// until the make or a sign-in again adopts it (the compatible kind's flow's
// shape). No pi-ai provider takes part: NaN's key is used as it is.

import type { JsonValue } from "@earendil-works/pi-roam/v1";
import type { CredentialFlow } from "@earendil-works/pi-roam/v1/server/auth";
import { messages } from "../../messages.ts";
import { NAN_FLOW } from "./credentials.ts";

/** The flow's one method: an API key. */
const API_KEY = "api_key";

/** The NaN kind's flow (named as the kind): the key the person types. */
export function nanFlow(): CredentialFlow {
	return {
		flow: NAN_FLOW,
		methods: [{ method: API_KEY, label: messages.message("keyPrompt") }],
		// Its one failure is the person's own cancel: nothing of a provider's to keep out.
		failures: "own",
		run: async (interaction) => {
			const key = await interaction.prompt({
				type: "secret",
				message: "NaN API key",
			});
			if (key === "") {
				throw new Error("nan-provider: the sign-in gave no key");
			}
			// pi-ai's API key credential, JSON.
			const credential: JsonValue = { type: "api_key", key };
			return credential;
		},
	};
}
