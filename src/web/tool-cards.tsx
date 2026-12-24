// The transcript's cards of the NaN tools (`speak`, `transcribe`, `usage`):
// the speech's player under its call, the transcription's text, and the usage
// rows — also after a script settled, whose calls keep their `subject` (not
// their output) for the card to draw.

import { Stack, Text } from "@earendil-works/elanor-react";
import { agentTool } from "@earendil-works/pi-roam/v1";
import type { CardCall, Label, ToolCall, ToolCard } from "@earendil-works/pi-roam/v1/web/transcript";
import { NanModels } from "../../contract.ts";
import { messages } from "../../messages.ts";
import { SessionMedia } from "./answer-foot.tsx";
import { UsageToolResult } from "./usage.tsx";

/** The NaN tools' cards, by the installed name the transcript keys them by. */
export const NAN_TOOL_CARDS: readonly {
	readonly tool: string;
	readonly card: ToolCard;
}[] = [
	{ tool: agentTool(NanModels.name, "speak"), card: speakCard() },
	{ tool: agentTool(NanModels.name, "transcribe"), card: transcribeCard() },
	{ tool: agentTool(NanModels.name, "usage"), card: usageCard() },
];

/** `speak`: its line and the player of the audio it wrote. */
function speakCard(): ToolCard {
	return {
		describe: () => words("cardSpoke"),
		running: () => words("cardSpeaking"),
		summary: (count, place) => ({
			message: messages.message("cardSpokeTimes", count, place),
			count,
		}),
		hasResult: (call) => call.status === "done",
		result: ({ call }) => <Spoken call={call} />,
	};
}

/** `transcribe`: its line and the transcription's text. */
function transcribeCard(): ToolCard {
	return {
		describe: () => words("cardTranscribed"),
		running: () => words("cardTranscribing"),
		summary: (count, place) => ({
			message: messages.message("cardTranscribedTimes", count, place),
			count,
		}),
		hasResult: (call) => call.status === "done",
		result: ({ call }) => <Transcribed call={call} />,
	};
}

/** `usage`: its line and the usage rows. */
function usageCard(): ToolCard {
	return {
		describe: () => words("cardUsage"),
		running: () => words("cardUsageRunning"),
		summary: (count, place) => ({
			message: messages.message("cardUsageTimes", count, place),
			count,
		}),
		hasResult: (call) => call.status === "done",
		result: ({ call }) => <UsageToolResult call={call} />,
	};
}

type WordKey = "cardSpoke" | "cardSpeaking" | "cardTranscribed" | "cardTranscribing" | "cardUsage" | "cardUsageRunning";

function words(key: WordKey): Label {
	return { kind: "tool", verb: messages.message(key) };
}

/** The audio `speak` wrote, played under its call: its subject's path, else its answer's. */
function Spoken({ call }: { readonly call: ToolCall }) {
	const path = spokenPath(call);
	if (path === undefined) return null;
	return <SessionMedia media={[{ kind: "audio", path, alt: "" }]} session={call.session} />;
}

/** The path of the audio a `speak` call wrote: its subject's (`{ path }`), else its answer's JSON. */
function spokenPath(call: CardCall & { readonly output?: string }): string | undefined {
	const kept = call.subject?.path;
	if (typeof kept === "string" && kept !== "") return kept;
	const answer = answerOf(call.output);
	return typeof answer?.path === "string" && answer.path !== "" ? answer.path : undefined;
}

/** The transcription a `transcribe` call gave: its subject's text, else its answer's. */
function Transcribed({ call }: { readonly call: ToolCall }) {
	const text = transcriptText(call);
	if (text === undefined || text === "") return null;
	return (
		<Stack data-nan-transcription="" gap="xSmall">
			<Text>{text}</Text>
		</Stack>
	);
}

/** The text a `transcribe` call gave: its subject's (`{ text }`), else its answer's JSON. */
function transcriptText(call: CardCall & { readonly output?: string }): string | undefined {
	const kept = call.subject?.text;
	if (typeof kept === "string") return kept;
	const answer = answerOf(call.output);
	return typeof answer?.text === "string" ? answer.text : undefined;
}

/** `output` parsed when it is a JSON object, else `undefined`. */
function answerOf(output: string | undefined): Record<string, unknown> | undefined {
	if (output === undefined || output === "") return undefined;
	try {
		const parsed: unknown = JSON.parse(output);
		return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
			? (parsed as Record<string, unknown>)
			: undefined;
	} catch {
		return undefined;
	}
}
