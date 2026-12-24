// The NaN kind's audio tools on a session's worker, behind code mode:
// `transcribe` (an audio file of this machine, its text back) and `speak`
// (text, the audio written beside the session's uploads). Each call opens the
// provider thing the agent names (its `audio` tick, `getThingWith`), so the
// consent runs on the thing's own reference; the audio rides the call as
// bytes; the key stays on the server with the request's auth.

import {
	bytes,
	type Context,
	described,
	type JsonObject,
	obj,
	oneOf,
	opt,
	type Static,
	str,
} from "@earendil-works/pi-roam/v1";
import type { ExecutionEnv } from "@earendil-works/pi-roam/v1/worker";
import { chord } from "@earendil-works/pi-roam/v1/worker";
import { answered, type CodeModeTool, defineTool, getThingWith } from "@earendil-works/pi-roam/v1/worker/harness";
import { NanModels } from "../../contract.ts";
import { knownVoice, MAX_AUDIO_BYTES, type SpeechFormat } from "../server/audio.ts";

/** What the tools read of the session: its id and the machine's uploads folder. */
export type AudioSource = {
	readonly session: () => string;
	readonly uploads: (env: ExecutionEnv, context: Context) => Promise<string>;
};

/** The audio tools over `source` (the tools close over nothing else). */
export function audioTools(source: AudioSource): readonly CodeModeTool[] {
	return [transcribe(), speak(source)];
}

/** A file this machine holds: its absolute path, its name and its bytes. */
interface LocalAudio {
	readonly path: string;
	readonly name: string;
	readonly bytes: Uint8Array;
}

/** Reads `path`'s bytes through the call's environment; refused without a machine. */
async function readAudio(env: ExecutionEnv, path: string, context: Context): Promise<LocalAudio> {
	const absolute = await env.absolutePath(path, context);
	if (!absolute.ok) throw new Error(`nan: "${path}" is no file this session can read`);
	const read = await env.readBinaryFile(absolute.value, context);
	if (!read.ok) throw new Error(`nan: "${path}" could not be read (${read.error.message})`);
	if (read.value.byteLength === 0 || read.value.byteLength > MAX_AUDIO_BYTES) {
		throw new Error(
			`nan: "${path}" is ${read.value.byteLength} bytes; at most ${MAX_AUDIO_BYTES} (25 MiB) is uploaded`,
		);
	}
	const name = path.includes("/") ? path.slice(path.lastIndexOf("/") + 1) : path;
	return {
		path: absolute.value,
		name: name === "" ? "audio" : name,
		bytes: read.value,
	};
}

/** The session's folder in the machine's uploads folder (the images' writer names it so). */
async function sessionFolder(source: AudioSource, env: ExecutionEnv, context: Context): Promise<string> {
	const uploads = await source.uploads(env, context).catch((error: unknown) => {
		throw new Error(
			`nan: the uploads folder could not be reached (${error instanceof Error ? error.message : String(error)})`,
		);
	});
	const folder = `${uploads.replace(/\/+$/, "")}/${source.session()}`;
	const made = await env.createDir(folder, { recursive: true }, context);
	if (!made.ok) throw new Error(`nan: the uploads folder could not be made (${made.error.message})`);
	return folder;
}

/** Writes `bytes` at `path` through `env`; refused with the machine's reason, never its contents. */
async function writeBytes(env: ExecutionEnv, path: string, bytes: Uint8Array, context: Context): Promise<string> {
	const absolute = await env.absolutePath(path, context);
	const target = absolute.ok ? absolute.value : path;
	const written = await env.writeFile(target, bytes, context);
	if (!written.ok) throw new Error(`nan: "${path}" could not be written (${written.error.message})`);
	return target;
}

/** The file's extension by its container. */
const EXTENSIONS: Readonly<Record<SpeechFormat, string>> = {
	mp3: ".mp3",
	wav: ".wav",
	flac: ".flac",
	aac: ".aac",
	pcm: ".raw",
	opus: ".opus",
};

/** The audio file the tool uploads (`transcribe`'s `audio` argument's shape). */
const AudioBytes = bytes({ max: MAX_AUDIO_BYTES });

/** `transcribe`: the text an audio file of this machine carries. */
function transcribe(): CodeModeTool {
	const Answer = obj({
		text: described(str({ max: 500_000 }), "The transcription."),
		characters: str(),
	});
	return defineTool({
		name: "transcribe",
		description:
			"Transcribes an audio file of this session's machine with NaN Whisper (`provider` is this session's NaN " +
			"model provider, as `pi__things__workspace__things` names it). `path` is a file the session's tools read; " +
			'`language` (a code like "en") narrows it; `verbose` answers the endpoint\'s segment-level JSON. Answers ' +
			"`{ text, characters }` (the transcript draws the transcription under the call). Needs a machine; the file is " +
			"uploaded once (25 MiB at most).",
		parameters: obj({
			provider: described(str({ min: 1, max: 200 }), "The NaN model provider's thing."),
			path: described(str({ min: 1, max: 4096 }), "The audio file's path on this machine."),
			language: opt(str({ min: 2, max: 20 })),
			verbose: opt(described(str({ max: 10, pattern: "^true$" }), 'The segment-level JSON ("true").')),
		}),
		structuredOutputSchema: Answer,
		// A settled script's call keeps no output: the transcription rides its subject
		// (capped: a subject holds 1024 characters) so the card draws it after the script.
		subject: transcriptionSubject,
		execute: async ({ provider, path, language, verbose }, api, context) => {
			if (api.env === undefined) throw noMachine("transcribe");
			const file = await readAudio(api.env, path, context);
			const held = await chord(async (ctx) => getThingWith(NanModels, provider as never, "audio", ctx), context);
			const made = await held.transcribe(
				{
					audio: file.bytes,
					name: file.name,
					...(language === undefined ? {} : { language }),
					...(verbose === undefined ? {} : { verbose: verbose === "true" }),
				},
				context,
			);
			const value: Static<typeof Answer> = {
				text: made.text,
				characters: String(made.text.length),
			};
			return answered(value);
		},
	});
}

/** `speak`: the audio file a text is spoken into. */
function speak(source: AudioSource): CodeModeTool {
	const Answer = obj({
		path: described(str({ max: 4096 }), "Where the audio was written."),
		mimeType: str(),
	});
	return defineTool({
		name: "speak",
		description:
			"Speaks `text` with NaN Kokoro into a file on this session's machine (`voice` from the catalog " +
			'("af_heart", "ef_dora", ...), `format`: "mp3" by default, `speed` 0.25-4.0 as its number in text). Answers ' +
			"`{ path, mimeType }` — the transcript draws its player under the call; mention `path` in your reply (a code " +
			"span or a Markdown link) to show it there too. Needs a machine.",
		parameters: obj({
			provider: described(str({ min: 1, max: 200 }), "The NaN model provider's thing."),
			text: described(str({ min: 1, max: 10_000 }), "The text spoken."),
			voice: opt(str({ min: 2, max: 40 })),
			format: opt(oneOf("mp3", "wav", "flac", "aac", "pcm", "opus")),
			speed: opt(described(str({ min: 1, max: 10 }), "The pace, 0.25 to 4.0, as text (the endpoint's number).")),
		}),
		structuredOutputSchema: Answer,
		// A settled script's call keeps no output: where the audio landed rides its
		// subject so the card draws its player after the script.
		subject: spokenSubject,
		execute: async ({ provider, text, voice, format, speed }, api, context) => {
			if (api.env === undefined) throw noMachine("speak");
			if (voice !== undefined && !knownVoice(voice)) {
				throw new Error(`nan: "${voice}" is no voice Kokoro lists`);
			}
			const held = await chord(async (ctx) => getThingWith(NanModels, provider as never, "audio", ctx), context);
			const made = await held.speak(
				{
					text,
					...(voice === undefined ? {} : { voice }),
					...(format === undefined ? {} : { format }),
					...(speed === undefined ? {} : { speed: Number(speed) }),
				},
				context,
			);
			const folder = await sessionFolder(source, api.env, context);
			const base = `tts-${(voice ?? "kokoro").replace(/[^a-zA-Z0-9_-]/g, "")}-${nowHash(text)}`;
			const path = `${folder}/${base}${EXTENSIONS[made.mimeType]}`;
			await writeBytes(api.env, path, made.audio, context);
			const value: Static<typeof Answer> = { path, mimeType: made.mimeType };
			return answered(value);
		},
	});
}

/** The longest transcription text a subject holds (its compact JSON stays under the 1,024-character bound). */
const SUBJECT_TEXT = 800;

/** `speak`'s subject: the audio file it wrote, as its card draws it. */
function spokenSubject(_args: object, outcome: { readonly structuredOutput?: unknown } | undefined): JsonObject {
	const answer = recordOf(outcome?.structuredOutput);
	return typeof answer?.path === "string"
		? {
				path: answer.path,
				...(typeof answer.mimeType === "string" ? { mimeType: answer.mimeType } : {}),
			}
		: {};
}

/** `transcribe`'s subject: the start of the text, so its card shows the transcription after a settled script. */
function transcriptionSubject(_args: object, outcome: { readonly structuredOutput?: unknown } | undefined): JsonObject {
	const text = recordOf(outcome?.structuredOutput)?.text;
	return typeof text === "string" && text !== ""
		? {
				text: text.length > SUBJECT_TEXT ? `${text.slice(0, SUBJECT_TEXT - 1)}…` : text,
			}
		: {};
}

/** `value` when strict JSON's object, else `undefined`. */
function recordOf(value: unknown): Record<string, unknown> | undefined {
	return typeof value === "object" && value !== null && !Array.isArray(value)
		? (value as Record<string, unknown>)
		: undefined;
}

/** A short name-hash of `text` (its own words are nobody's filename). */
function nowHash(text: string): string {
	let hash = 5381;
	for (const char of text.slice(0, 4096)) hash = ((hash * 33) ^ char.charCodeAt(0)) >>> 0;
	return hash.toString(36);
}

/** The refusal where the conversation works on no machine. */
function noMachine(tool: string): Error {
	return new Error(`nan: ${tool} reaches the machines where this session works, and it works on none`);
}

void AudioBytes;
