// The plugin's texts people read.

import { nanProviderPlugin } from "./plugin.ts";

export const messages = nanProviderPlugin.messages({
	en: {
		kindTitle: "NaN model provider",
		providerName: "NaN Builders",
		keyPrompt: "NaN API key",
		keyNeeded: "A NaN API key signs this provider in.",
		notSignedIn: "Not signed in: no API key kept.",
		refreshUnsupported: "NaN's models refresh with the sign-in; nothing to refresh here.",
		badUrl: "The endpoint's address must be an https:// URL.",
		connectionTitle: "Connection",
		address: "Address",
		api: "API",
		tickRead: "Read",
		tickAudio: "Audio",
		tickUsage: "Usage",
		usageTitle: "Consumption",
		usageWindow: "Window",
		usageWindowDays: (n: number) => `${n} days`,
		usageRefresh: "Refresh",
		usageRefreshing: "Refreshing…",
		usageNever: "Nothing read yet.",
		usageNoKey: "Not signed in: nothing to read.",
		usageFailed: "NaN's endpoint answered an error. Try again in a moment.",
		usagePromptTokens: "Input",
		usageCachedTokens: "Cached",
		usageOutputTokens: "Output",
		usageRequests: "Requests",
		usageCredits: "Credits",
		usageAllowance: "Allowance",
		usageRemaining: "Remaining",
		usagePack: "Pack credits",
		usageFrozen: "The subscription is inactive.",
		audioTranscribe: "Transcribe",
		audioTranscribeNote:
			"Writes an audio file's transcription from the session's machine (NaN Whisper, /audio/transcriptions).",
		audioSpeak: "Speak",
		audioSpeakNote:
			"Writes a spoken audio file from text (NaN Kokoro, /audio/speech) into the session's uploads folder.",
		audioFile: "Audio file",
		audioText: "Text",
		audioVoice: "Voice",
		audioTranscribed: "Transcription",
		audioWritten: "Audio file",
	},
});
