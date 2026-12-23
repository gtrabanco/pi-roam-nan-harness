// The NaN usage on the page, beside the provider's Settings face: the same
// rows (credit balance, tokens by kind, requests, window) in the coding rail's
// own section — in sight without opening anything — and in the transcript, as
// the `usage` tool's card. `/nan-usage` in the composer is the command that
// asks the agent for it: the text reaches the agent as typed and the NaN
// prompt section tells it to call `usage`, whose card draws these rows.

import { Stack } from "@earendil-works/elanor-react";
import type { IdOf, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { rankLabel } from "@earendil-works/pi-roam/v1/mentions";
import {
	ErrorLine,
	RowList,
	RowNote,
	useAction,
	useMessages,
	useThing,
	useThings,
	ValueRow,
} from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import type { TextItem, TextSourceProps, ToolCall } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect } from "react";
import { NanModels, type UsageSnapshot } from "../../contract.ts";
import { messages } from "../../messages.ts";

/** The command the composer's `/` list offers; picking it inserts `/nan-usage `. */
export const USAGE_COMMAND = "nan-usage";

/** `/nan-usage` in the composer's `/` list: the person's way to ask for the usage card. */
export function UsageCommandSource({ query, report }: TextSourceProps) {
	const { t } = useMessages(messages);
	const hint = t("usageCommandHint");
	useEffect(() => {
		const score = rankLabel(query, USAGE_COMMAND);
		const items: readonly TextItem[] =
			score > 0 ? [{ key: USAGE_COMMAND, label: USAGE_COMMAND, hint, score, insert: `/${USAGE_COMMAND} ` }] : [];
		report({ query, items, done: true });
	}, [query, report, hint]);
	return null;
}

/** The coding rail's NaN usage section: each NaN model provider at or above `root`, with its rows. */
export function NanUsageSection({ root }: { readonly root: WorkspaceId; readonly model: RailModel }) {
	const listed = useThings(root, { kind: NanModels });
	if (listed.kind !== "ready" || listed.rows.length === 0) return null;
	return (
		<Stack align="stretch" data-nan-usage-section="" gap="xSmall">
			{listed.rows.map((row) => (
				<ProviderUsage key={row.thing} thing={row.thing as IdOf<typeof NanModels>} workspace={root} />
			))}
		</Stack>
	);
}

/** Provider `thing`'s usage rows, live, with Refresh when the reader has the Usage tick (`refresh`). */
function ProviderUsage({
	workspace,
	thing,
}: {
	readonly workspace: WorkspaceId;
	readonly thing: IdOf<typeof NanModels>;
}) {
	const hold = useThing(NanModels, workspace, thing, ["usage"] as const);
	const owned = hold.kind === "ready" ? hold.held : undefined;
	const action = useAction(owned);
	if (owned === undefined) return null;
	const refresh = owned.can.refresh?.refreshUsage;
	return (
		<Stack data-nan-usage-widget="" gap="xSmall">
			<UsageWidget raw={owned.data.usage} />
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

/** The `usage` tool's card: the same rows the Settings face draws, from the snapshot the call kept. */
export function UsageToolResult({ call }: { readonly call: ToolCall; readonly inline?: boolean }) {
	const raw = usageOf(call);
	return raw === undefined ? null : <UsageWidget raw={raw} />;
}

/** The snapshot a `usage` call kept: its subject's (a settled script's call), else its answer's JSON. */
function usageOf(call: ToolCall): UsageSnapshot | undefined {
	const kept = call.subject?.usage;
	if (kept !== undefined && kept !== null && typeof kept === "object" && !Array.isArray(kept)) {
		return kept as UsageSnapshot;
	}
	if (call.output === "") return undefined;
	try {
		const answer: unknown = JSON.parse(call.output);
		return answer !== null && typeof answer === "object" && !Array.isArray(answer)
			? (answer as UsageSnapshot)
			: undefined;
	} catch {
		return undefined;
	}
}

/** The usage widget: credits first (frozen warned), then the window's totals, cache share named. */
export function UsageWidget({ raw }: { readonly raw: UsageSnapshot }) {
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
export function UsageActions({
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
