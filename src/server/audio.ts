// The plugin's own media calls on the server: one transcription (NaN's
// Whisper, `/audio/transcriptions`, multipart) and one speech (NaN's Kokoro,
// `/audio/speech`, JSON in, bytes out). The call's auth arrives as the
// request's key resolved by the kind's `authorize` (in memory, this call
// only); bytes ride the kind's contract (`bytes`), and errors name the
// reason, never the key.

import type { Context } from "@earendil-works/pi-roam/v1";
import { activateNanProfile } from "../nan-profile.ts";
import {
	PROVIDER_ATTRIBUTION_HEADER,
	providerAttributionEnabled,
	providerAttributionHeaderValue,
	resolveValidatedBaseUrl,
} from "pi-provider-core";

// Reading the core's env families needs the profile active.
activateNanProfile();

/** The largest audio upload accepted (the transcription endpoint's cap, 25 MiB). */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

/** The voices Kokoro takes, by language (static catalog, server 1.5.0). */
export const VOICES: Readonly<Record<string, readonly string[]>> = {
	"American English": [
		"af_heart",
		"af_alloy",
		"af_aoede",
		"af_bella",
		"af_jessica",
		"af_kore",
		"af_nicole",
		"af_nova",
		"af_river",
		"af_sarah",
		"af_sky",
		"am_adam",
		"am_echo",
		"am_eric",
		"am_fenrir",
		"am_liam",
		"am_michael",
		"am_onyx",
		"am_puck",
		"am_santa",
	],
	"British English": [
		"bf_alice",
		"bf_emma",
		"bf_isabella",
		"bf_lily",
		"bm_daniel",
		"bm_fable",
		"bm_george",
		"bm_lewis",
	],
	Japanese: ["jf_alpha", "jf_gongitsune", "jf_nezumi", "jf_tebukuro", "jm_kumo"],
	"Mandarin Chinese": [
		"zf_xiaobei",
		"zf_xiaoni",
		"zf_xiaoxiao",
		"zf_xiaoyi",
		"zm_yunjian",
		"zm_yunxi",
		"zm_yunxia",
		"zm_yunyang",
	],
	Spanish: ["ef_dora", "em_alex", "em_santa"],
	French: ["ff_siwis"],
	Hindi: ["hf_alpha", "hf_beta", "hm_omega", "hm_psi"],
	Italian: ["if_sara", "im_nicola"],
	"Brazilian Portuguese": ["pf_dora", "pm_alex", "pm_santa"],
};

/** Whether `voice` is one the catalog lists. */
export function knownVoice(voice: string): boolean {
	return Object.values(VOICES).some((voices) => voices.includes(voice));
}

/**
 * A recognised audio container by its opening bytes (the families the
 * transcription endpoint takes: wav's RIFF, mp3's ID3 or frame sync,
 * ogg, flac, mp4's ftyp, matroska, aiff/caf's FORM).
 */
export function isAudioContainer(bytes: Uint8Array): boolean {
	if (bytes.length < 12) return false;
	const at = (offset: number, text: string): boolean => {
		for (const [index, char] of text.split("").entries()) {
			if (bytes[offset + index] !== char.charCodeAt(0)) return false;
		}
		return true;
	};
	return (
		at(0, "RIFF") ||
		at(0, "ID3") ||
		(bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) ||
		at(0, "OggS") ||
		at(0, "fLaC") ||
		at(4, "ftyp") ||
		base(bytes) ||
		at(0, "FORM")
	);
}

/** Matroska/Webm's EBML opening (a family of its own, one comparison). */
function base(bytes: Uint8Array): boolean {
	return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
}

/** The endpoint's bearer headers, with the attribution the other surfaces carry. */
function headers(apiKey: string, extra?: HeadersInit): HeadersInit {
	const attribution = providerAttributionEnabled() ? providerAttributionHeaderValue() : undefined;
	return {
		Authorization: `Bearer ${apiKey}`,
		...(attribution ? { [PROVIDER_ATTRIBUTION_HEADER]: attribution } : {}),
		...(extra ?? {}),
	};
}

/**
 * `POST /audio/transcriptions` with `audio` (a recognised container, within
 * the cap) as `file`; `language` when given, `verbose_json` for the
 * segment-level answer. Answers the transcription's text (verbose: its JSON,
 * text with sections). `signal` bounds the call; a refused endpoint answers
 * its status in the thrown Error's message (its body, never the key).
 */
export async function transcribeAudio(options: {
	apiKey: string;
	audio: Uint8Array;
	name: string;
	language?: string;
	verbose?: boolean;
	signal?: AbortSignal;
	timeoutMs?: number;
	fetchImpl?: typeof fetch;
}): Promise<string> {
	if (options.audio.byteLength === 0 || options.audio.byteLength > MAX_AUDIO_BYTES) {
		throw new Error(
			`nan: the audio is ${options.audio.byteLength} bytes; at most ${MAX_AUDIO_BYTES} (25 MiB) is uploaded`,
		);
	}
	if (!isAudioContainer(options.audio)) {
		throw new Error(
			`nan: "${options.name}" is not a recognised audio container (wav, mp3, m4a, ogg, flac, webm, aiff, caf)`,
		);
	}
	const form = new FormData();
	form.append("model", "whisper");
	form.append(
		"file",
		new Blob([options.audio.buffer as ArrayBuffer], {
			type: "application/octet-stream",
		}),
		options.name,
	);
	if (options.language !== undefined) form.append("language", options.language);
	form.append("response_format", options.verbose === true ? "verbose_json" : "json");
	const controller = new AbortController();
	const signal =
		options.signal === undefined ? controller.signal : AbortSignal.any([options.signal, controller.signal]);
	const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 120_000);
	try {
		const response = await (options.fetchImpl ?? fetch)(`${resolveValidatedBaseUrl()}/audio/transcriptions`, {
			method: "POST",
			headers: headers(options.apiKey),
			body: form,
			signal,
		});
		if (!response.ok) {
			throw new Error(`nan: the transcription endpoint answered ${response.status}`);
		}
		const json = (await response.json()) as { text?: string };
		return options.verbose === true ? JSON.stringify(json, null, 2) : (json.text ?? "");
	} finally {
		clearTimeout(timer);
	}
}

/** The speech endpoint's accepted formats. */
export type SpeechFormat = "mp3" | "wav" | "flac" | "aac" | "pcm" | "opus";

/**
 * `POST /audio/speech` (Kokoro): `text` spoken by `voice` (`speed` 0.25–4.0)
 * as `format` bytes. Answers { bytes, mimeType }: `pcm` skips the header
 * (raw samples), the rest arrive as their container says.
 */
export async function speakAudio(options: {
	apiKey: string;
	text: string;
	voice?: string;
	format?: SpeechFormat;
	speed?: number;
	signal?: AbortSignal;
	timeoutMs?: number;
	fetchImpl?: typeof fetch;
}): Promise<{ bytes: Uint8Array; mimeType: SpeechFormat }> {
	const format = options.format ?? "mp3";
	const controller = new AbortController();
	const signal =
		options.signal === undefined ? controller.signal : AbortSignal.any([options.signal, controller.signal]);
	const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? 120_000);
	try {
		const response = await (options.fetchImpl ?? fetch)(`${resolveValidatedBaseUrl()}/audio/speech`, {
			method: "POST",
			headers: headers(options.apiKey, {
				"Content-Type": "application/json",
			}),
			body: JSON.stringify({
				model: "kokoro",
				input: options.text,
				response_format: format,
				...(options.voice === undefined ? {} : { voice: options.voice }),
				...(options.speed === undefined ? {} : { speed: options.speed }),
			}),
			signal,
		});
		if (!response.ok) {
			throw new Error(`nan: the speech endpoint answered ${response.status}`);
		}
		return {
			bytes: new Uint8Array(await response.arrayBuffer()),
			mimeType: format,
		};
	} finally {
		clearTimeout(timer);
	}
}

/** Whether `context`'s call is still live (a call cleanup uses nothing here). */
export type MediaContext = Context;
void (0 as unknown as MediaContext);
