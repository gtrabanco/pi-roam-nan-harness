// The plugin's web facet: the NaN provider's look, its make form (the
// address, then the key through the kind's own flow), and its Settings part —
// the connection's rows and the usage widget (the totals of the window read
// and the credits, with the Manage Refresh). One kind, configuration: shared
// through its place, never on its own.

import { Stack } from "@earendil-works/elanor-react";
import type { InputOf } from "@earendil-works/pi-roam/v1";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import type { AttemptId } from "@earendil-works/pi-roam/v1/auth";
import { flowOf } from "@earendil-works/pi-roam/v1/auth";
import { ModelProvider } from "@earendil-works/pi-roam/v1/providers";
import {
	ErrorLine,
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
import { useState } from "react";
import { NanModels, type UsageSnapshot } from "./contract.ts";
import { messages } from "./messages.ts";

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
		return { kind: "ready", input: { baseUrl: url, attempt: done }, name: t("providerName") };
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
	// The Usage tick (`refresh`) gives the read and `refreshUsage`; the face shows
	// the Refresh action only for a reader with it and a writable face.
	const refresh = readOnly ? undefined : held.can.refresh?.refreshUsage;
	const action = useAction(held);
	if (usage === undefined) return null;
	return (
		<Stack data-nan-settings gap="xSmall">
			<RowHeading>{t("connectionTitle")}</RowHeading>
			<ValueRow label={t("address")} value={address ?? ""} />
			<UsageWidget raw={usage} />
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

/** The usage widget: credits first (frozen warned), then the window's totals, cache share named. */
function UsageWidget({ raw }: { raw: UsageSnapshot }) {
	const { t } = useMessages(messages);
	if (BigInt(raw.at) === 0n) return <RowNote>{t("usageNever")}</RowNote>;
	if (raw.status === "noKey") return <RowNote>{t("usageNoKey")}</RowNote>;
	if (raw.status === "failed") return <ErrorLine text={t("usageFailed")} />;
	const totals = raw.totals;
	if (totals === undefined) return <RowNote>{t("usageFailed")}</RowNote>;
	const cacheShare = totals.promptTokens > 0 ? Math.round((100 * totals.cachedTokens) / totals.promptTokens) : 0;
	return (
		<RowList data-nan-usage>
			{raw.credits === undefined ? null : (
				<>
					<ValueRow
						label={t("usageRemaining")}
						value={`${fmt(raw.credits.remaining)} / ${fmt(raw.credits.allowance)}`}
					/>
					{raw.credits.packCredits > 0 ? (
						<ValueRow label={t("usagePack")} value={fmt(raw.credits.packCredits)} />
					) : null}
					{raw.credits.frozen ? <ErrorLine text={t("usageFrozen")} /> : null}
				</>
			)}
			<ValueRow
				label={t("usagePromptTokens")}
				value={`${fmt(totals.promptTokens)} (${t("usageCachedTokens").toLowerCase()} ${cacheShare}%)`}
			/>
			<ValueRow label={t("usageOutputTokens")} value={fmt(totals.completionTokens)} />
			<ValueRow label={t("usageRequests")} value={fmt(totals.apiRequests)} />
			<ValueRow label={t("usageWindow")} value={t("usageWindowDays", raw.days)} />
		</RowList>
	);
}

/** The window's length and the Refresh (Manage). */
function UsageActions({
	onRefresh,
	pending,
	error,
}: {
	onRefresh: (days?: number) => void;
	pending: boolean;
	error: string | undefined;
}) {
	const { t } = useMessages(messages);
	return (
		<div data-nan-usage-actions>
			<button type="button" disabled={pending} onClick={() => onRefresh()}>
				{pending ? t("usageRefreshing") : t("usageRefresh")}
			</button>
			<ErrorLine text={error} />
		</div>
	);
}

/** A count with thousands' separators (the model calls' credits carry one decimal). */
function fmt(n: number): string {
	return n.toLocaleString();
}
