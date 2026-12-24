// The plugin's web facet: the NaN provider's look, its make form (the
// address, then the key through the kind's own flow), its Settings part — the
// connection's rows and the usage widget (the totals of the window read and
// the credits, with the Manage Refresh) — the answer's inline media, the
// NaN tools' cards, the coding rail's usage section, and the composer's
// `/nan-usage` command. One kind, configuration: shared through its place,
// never on its own.

import { Stack } from "@earendil-works/elanor-react";
import type { InputOf } from "@earendil-works/pi-roam/v1";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import type { AttemptId } from "@earendil-works/pi-roam/v1/auth";
import { flowOf } from "@earendil-works/pi-roam/v1/auth";
import { ModelProvider } from "@earendil-works/pi-roam/v1/providers";
import {
	Components,
	componentOf,
	InputRow,
	interfaceHeading,
	type MakeProps,
	NeurologyIcon,
	RowHeading,
	RowList,
	RowNote,
	thingPage,
	useAction,
	useMakeState,
	useMessages,
	useWatch,
	ValueRow,
} from "@earendil-works/pi-roam/v1/web";
import { SignInForm } from "@earendil-works/pi-roam/v1/web/auth";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { AnswerFoot, composerPart, toolCard } from "@earendil-works/pi-roam/v1/web/transcript";
import { useState } from "react";
import { NanModels } from "./contract.ts";
import { messages } from "./messages.ts";
import { nanProviderPlugin } from "./plugin.ts";
import { NanAnswerFoot } from "./src/web/answer-foot.tsx";
import { ModelsRefreshedRow, useModelsRefresh } from "./src/web/models-refreshed.tsx";
import { NAN_TOOL_CARDS } from "./src/web/tool-cards.tsx";
import { NanUsageSection, UsageActions, UsageChip, UsageCommandSource, UsageWidget } from "./src/web/usage.tsx";

export default defineFacet((_host, self) => {
	// A model provider is configuration (the providers plugin's own heading): no Share face, no invite.
	interfaceHeading(self, ModelProvider, {
		title: messages.message("kindTitle"),
		icon: NeurologyIcon,
		face: { share: false },
	});
	thingPage(self, NanModels, {
		title: messages.message("kindTitle"),
		icon: NeurologyIcon,
		views: [],
		configuration: true,
		make: { component: NanMake },
		settings: { component: NanSettings },
	});
	// The answers' media, inline (the `AnswerFoot` token): pictures and sounds a
	// reply names, from the conversation's machine.
	self.contribute(Components, [componentOf(AnswerFoot, NanAnswerFoot, { replaces: true })]);
	// The NaN tools' cards: the speech's player, the transcription's text, the usage rows.
	for (const { tool, card } of NAN_TOOL_CARDS) toolCard(self, tool, card);
	// The usage in the coding rail's own section, always in sight.
	self.contribute(CodingRailSections, [
		{
			slot: "body",
			part: nanProviderPlugin.id("usage"),
			order: 60,
			title: messages.message("usageRailTitle"),
			component: NanUsageSection,
		},
	]);
	// `/nan-usage` in the composer's `/` list: inserts the command text, which the
	// NaN prompt section on the worker turns into the `usage` tool's card.
	composerPart(self, {
		slot: "suggestions",
		part: nanProviderPlugin.id("usage-command"),
		trigger: { character: "/", position: "start" },
		completes: {
			kind: "text",
			title: messages.message("usageCommandTitle"),
			source: UsageCommandSource,
		},
	});
	// The composer row's NaN usage chip: the picker over the providers' snapshots — its Refresh and its pin run
	// through the page's own holds, so the figures never cost a token (the agent only reads them when asked).
	composerPart(self, {
		slot: "below",
		part: nanProviderPlugin.id("usage-chip"),
		component: UsageChip,
	});
	self.contribute(Translations, messages.translations);
});

/** The make form: the address, then the key (the flow's one way), the Make ready with both. */
export function NanMake(props: MakeProps<InputOf<typeof NanModels>>) {
	const { onState, blocked, prefill } = props;
	void props;
	const { t } = useMessages(messages);
	const [address, setAddress] = useState((prefill?.baseUrl as string | undefined) ?? "https://api.nan.builders/v1");
	const [done, setDone] = useState<AttemptId | undefined>(undefined);
	useMakeState(onState, () => {
		const url = address.trim();
		if (!/^https:\/\//.test(url)) return { kind: "missing", line: t("badUrl") };
		if (done === undefined) return { kind: "missing", line: t("keyNeeded") };
		return {
			kind: "ready",
			input: { baseUrl: url, attempt: done },
			name: t("providerName"),
		};
	}, [address, done, t]);
	return (
		<div data-nan-make={blocked ? "blocked" : ""} inert={blocked}>
			<RowList>
				<InputRow label={t("address")} onChange={setAddress} value={address} />
			</RowList>
			<RowNote>{t("keyNeeded")}</RowNote>
			<SignInForm
				// The web facet names the flow (the kind's own, made by the kind's name);
				// the server half runs it, so no server module may enter this bundle.
				flow={flowOf(NanModels)}
				name={t("kindTitle")}
				onDone={setDone}
				onUndone={() => setDone(undefined)}
				press="choices"
			/>
		</div>
	);
}

/** The Settings part: the connection as stored, and the usage widget. */
export function NanSettings({
	held,
	readOnly,
}: import("@earendil-works/pi-roam/v1/web").ThingSettingsProps<typeof NanModels>) {
	const { t } = useMessages(messages);
	const usage = useWatch(held.can.read?.usage);
	const address = useWatch(held.can.read?.baseUrl);
	const modelsRefreshedAt = useWatch(held.can.read?.modelsRefreshedAt);
	// The Usage tick (`refresh`) gives the read and `refreshUsage`; the face shows
	// the Refresh action only for a reader with it and a writable face. The Widget
	// tick draws the pin switch on the card (a person who may pin the rail widget).
	const refresh = readOnly ? undefined : held.can.refresh?.refreshUsage;
	const pin = held.can.widget !== undefined;
	const action = useAction(held);
	// The models' own action, apart from the usage read: a models refresh in flight
	// leaves the card's button, and its refusal draws under its row.
	const models = useModelsRefresh(held);
	const modelsRefresh = readOnly ? undefined : models.actions;
	if (usage === undefined) return null;
	return (
		<Stack data-nan-settings gap="xSmall">
			<RowHeading>{t("connectionTitle")}</RowHeading>
			<ValueRow label={t("address")} value={address ?? ""} />
			{modelsRefreshedAt === undefined ? null : (
				<ModelsRefreshedRow actions={modelsRefresh} refreshedAt={modelsRefreshedAt} />
			)}
			<UsageWidget pin={pin} raw={usage} />
			{refresh === undefined ? null : (
				<UsageActions
					onRefresh={(days) => action.run((ctx) => refresh({ days }, ctx))}
					pending={action.pending}
					error={action.error}
				/>
			)}
		</Stack>
	);
}
