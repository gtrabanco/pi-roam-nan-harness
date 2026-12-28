// The NaN kind's audio tools on a session's worker, behind code mode:
// `transcribe` (an audio file of this machine, its text back) and `speak`
// (text, the audio written beside the session's uploads). Each call opens the
// provider thing the agent names (its `audio` tick, `getThingWith`), so the
// consent runs on the thing's own reference; the audio rides the call as
// bytes; the key stays on the server with the request's auth.
//
// The two tools are `pi-provider-core`'s `audioTools` over the NaN audio
// configuration; this file supplies the host toolkit the core's module leaves
// to the provider (the tool builder, the thing opener, the grammar, chord and
// the answered wrapper) and the session's machine source.

import {
	bytes,
	type Context,
	described,
	obj,
	oneOf,
	opt,
	str,
} from "@earendil-works/pi-roam/v1";
import type { ExecutionEnv } from "@earendil-works/pi-roam/v1/worker";
import { chord } from "@earendil-works/pi-roam/v1/worker";
import { answered, defineTool, getThingWith } from "@earendil-works/pi-roam/v1/worker/harness";
import {
	type AudioEngineConfig,
	type AudioThing,
	type AudioToolHost,
	audioTools as coreAudioTools,
} from "pi-provider-core/pi-roam";
import { NanModels } from "../../contract.ts";
import type { SpeechFormat } from "pi-provider-core/pi-roam";

/** What the tools read of the session: its id and the machine's uploads folder. */
export type AudioSource = {
	readonly session: () => string;
	readonly uploads: (env: ExecutionEnv, context: Context) => Promise<string>;
};

/** The host toolkit the core's audio tools are built with (the grammar subset they read). */
export function nanAudioToolHost(): AudioToolHost {
	return {
	defineTool: defineTool as unknown as AudioToolHost["defineTool"],
	getThingWith: (provider, tick, context) =>
		getThingWith(NanModels, provider as never, tick as never, context as never) as Promise<AudioThing>,
	grammar: { obj, str, opt, oneOf, described, bytes } as unknown as AudioToolHost["grammar"],
	chord: <T>(call: (context: unknown) => Promise<T>, context: unknown): Promise<T> =>
		chord(call as never, context as never) as Promise<T>,
	answered: (value: unknown) => answered(value as never),
	};
}

/** The audio tools over `source` and the NaN audio configuration. */
export function audioTools(source: AudioSource, config: AudioEngineConfig): readonly unknown[] {
	return coreAudioTools(
		source as unknown as Parameters<typeof coreAudioTools>[0],
		config,
		nanAudioToolHost(),
	);
}

export type { SpeechFormat };
