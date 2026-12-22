// The plugin's texts people read.

import { nanProviderPlugin } from "./plugin.ts";

export const messages = nanProviderPlugin.messages({
	en: {
		kindTitle: "NaN model provider",
		keyPrompt: "NaN API key",
		keyNeeded: "A NaN API key signs this provider in.",
		notSignedIn: "Not signed in: no API key kept.",
		refreshUnsupported: "NaN's models refresh with the sign-in; nothing to refresh here.",
		badUrl: "The endpoint's address must be an https:// URL.",
	},
});
