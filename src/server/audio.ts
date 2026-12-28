// The plugin's server audio: the NaN voices, endpoints and caps are the
// provider's data; the two calls (`transcribe`, `speak`) come from
// `pi-provider-core`'s audio engine (`pi-provider-core/pi-roam`) with that
// data injected — endpoint paths, model names, the voice catalog, the
// accepted formats, the 25 MiB cap and the attribution headers. The call's
// auth arrives as the request's key resolved by the kind's `authorize` (in
// memory, this call only); errors name the reason, never the key.

import type { AudioEngineConfig, SpeechFormat } from "pi-provider-core/pi-roam";

/** The largest audio upload accepted (the transcription endpoint's cap, 25 MiB). */
export const MAX_AUDIO_BYTES = 25 * 1024 * 1024;

/** The speech endpoint's accepted formats (NaN's Kokoro container list). */
export const SPEECH_FORMATS: readonly SpeechFormat[] = ["mp3", "wav", "flac", "aac", "pcm", "opus"];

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

export type { SpeechFormat };

/** The NaN audio configuration the core's engine consumes. */
export function nanAudioConfig(): AudioEngineConfig {
	return {
		providerName: "NaN",
		basePath: "https://api.nan.builders/v1",
		transcribePath: "/audio/transcriptions",
		speechPath: "/audio/speech",
		transcriptionModel: "whisper",
		speechModel: "kokoro",
		voices: VOICES,
		formats: SPEECH_FORMATS,
		maxBytes: MAX_AUDIO_BYTES,
	};
}