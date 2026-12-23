// The NaN usage on the page: the styled card — credits with a meter, tokens by
// kind, the cache hit rate, the window's spend bar and the credits-per-model
// donut — in the coding rail's own section, in the transcript as the `usage`
// tool's card, and on the composer's chip row: **NaN usage** opens the picker
// over the providers' holds, whose Refresh and pin run through the page's own
// holds — no agent round, no tokens. `/nan-usage` in the composer stays the
// agent's way in, when the person wants the figures read and commented; the
// pin lives on the card's switch (and the picker's): toggling it writes this
// page's own slot (`WidgetShown`), which the rail section reads — pinned
// widgets stay in the rail on every page of this device until unpinning.

import { Meter } from "@earendil-works/elanor-react";
import type { IdOf, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { rankLabel } from "@earendil-works/pi-roam/v1/mentions";
import {
	ErrorLine,
	PickerShell,
	RowHeading,
	RowList,
	RowNote,
	SwitchRow,
	useAction,
	useMessages,
	usePageSlot,
	useThing,
	useThings,
	ValueRow,
} from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import type {
	ComposerButtonProps,
	TextItem,
	TextSourceProps,
	ToolCall,
} from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useMemo } from "react";
import { NanModels, type UsageSnapshot, type UsageSnapshotModel } from "../../contract.ts";
import { messages } from "../../messages.ts";
import styles from "./usage.module.css";
import { nanProviderWeb } from "./web-plugin.ts";

/** How many models the breakdown lists before it folds the rest into Other. */
const MODELS_SHOWN = 5;

/** The command the composer's `/` list offers; picking it inserts `/nan-usage `. */
export const USAGE_COMMAND = "nan-usage";

/** Whether the provider's usage widget is pinned in the coding rail (a person's own choice, per device). */
export const WidgetShown = nanProviderWeb.pageSlot<boolean>("widget-shown", { initial: false });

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

/** The coding rail's NaN usage section: each NaN provider at or above `root` whose widget is pinned, with its card. */
export function NanUsageSection({ root }: { readonly root: WorkspaceId; readonly model: RailModel }) {
	const [shown] = usePageSlot(WidgetShown);
	const listed = useThings(root, { kind: NanModels });
	if (!shown || listed.kind !== "ready" || listed.rows.length === 0) return null;
	return (
		<RowList data={{ "data-nan-usage-section": "" }}>
			{listed.rows.map((row) => (
				<ProviderUsage key={row.thing} thing={row.thing as IdOf<typeof NanModels>} workspace={root} />
			))}
		</RowList>
	);
}

/** Provider `thing`'s usage card, live, with Refresh when the reader has the Usage tick (`refresh`). */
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
	// The pin switch: the reader's own Widget tick (a person who may run the widget in the rail may pin it).
	const pin = owned.can.widget !== undefined;
	return (
		<RowList data={{ "data-nan-usage-widget": "", "data-compact": "" }}>
			<UsageWidget pin={pin} raw={owned.data.usage} />
			{refresh === undefined ? null : (
				<UsageActions
					onRefresh={(days) => action.run((ctx) => refresh({ days }, ctx))}
					pending={action.pending}
					error={action.error}
				/>
			)}
		</RowList>
	);
}

/** The `usage` tool's card: the same parts the Settings face draws, from the snapshot the call kept (no pin: the
 * transcript's reader doesn't hold the provider thing; the pin lives on the Settings face and in the rail). */
export function UsageToolResult({ call }: { readonly call: ToolCall; readonly inline?: boolean }) {
	const raw = usageOf(call);
	return raw === undefined ? null : <UsageWidget pin={false} raw={raw} />;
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

/** The widget's parts, as one read of the snapshot cut them. */
interface WidgetData {
	readonly totals: Extract<UsageSnapshot["totals"], object>;
	/** `undefined`: not billed in credits — the balance block draws the totals line alone. */
	readonly credits: Extract<UsageSnapshot["credits"], object> | undefined;
	readonly byModel: readonly UsageSnapshotModel[];
}

/**
 * The widget: the states first (never read, no key, failed), then the card.
 * `pin` (`undefined` for a caller that doesn't know the reader's Widget tick: the transcript's card) draws the
 * switch that pins the widget to the coding rail.
 */
export function UsageWidget({ raw, pin = true }: { readonly raw: UsageSnapshot; readonly pin?: boolean }) {
	const { t } = useMessages(messages);
	if (BigInt(raw.at) === 0n) return <RowNote>{t("usageNever")}</RowNote>;
	if (raw.status === "noKey") return <RowNote>{t("usageNoKey")}</RowNote>;
	if (raw.status === "failed") return <ErrorLine text={t("usageFailed")} />;
	const totals = raw.totals;
	if (totals === undefined) return <RowNote>{t("usageFailed")}</RowNote>;
	return <UsageCard credits={raw.credits} pin={pin} totals={totals} byModel={raw.byModel} />;
}

/** The card: credits first (frozen warned), the cache rate's meter, the tokens by kind, the spend bar, the donut. */
function UsageCard({
	byModel,
	credits,
	pin,
	totals,
}: {
	readonly byModel: UsageSnapshot["byModel"];
	readonly credits: UsageSnapshot["credits"];
	readonly pin: boolean;
	readonly totals: NonNullable<UsageSnapshot["totals"]>;
}) {
	const { t } = useMessages(messages);
	// The pin's own piece of state (a person's choice, per device), before any drawing: hooks run unconditionally.
	const [on, setOn] = usePageSlot(WidgetShown);
	const togglePin = useMemo(() => () => setOn((before) => !before), [setOn]);
	const data: WidgetData = { totals, credits: credits ?? undefined, byModel: byModel ?? [] };
	const rate = cacheRate(data);
	return (
		<div className={styles.card} data-nan-usage="">
			<Credits data={data} pin={pin ? { on, toggle: togglePin } : undefined} />
			<div className={styles.meterRow} data-nan-usage-cache="">
				<span className={styles.meterLabel}>
					{t("usageCacheRate")}
					<span className={styles.window}>{rate}%</span>
				</span>
				<Meter.Root aria-label={t("usageCacheRate")} className={styles.meter} max={100} min={0} value={rate}>
					<Meter.Track className={styles.track} />
					<Meter.Indicator style={{ background: rateColor(rate) }} />
				</Meter.Root>
			</div>
			<KindRows data={data} />
			<SpendBar data={data} />
			<Donut data={data} />
		</div>
	);
}

/** The credits head: the balance, its meter, the pack line, the renew line, and the rail pin switch (`pin`). */
function Credits({
	data,
	pin,
}: {
	readonly data: WidgetData;
	readonly pin?: { readonly on: boolean; readonly toggle: () => void };
}) {
	const { t } = useMessages(messages);
	const credits = data.credits;
	const head = credits === undefined ? fmt(data.totals.credits) : `${fmt(credits.used)} / ${fmt(credits.allowance)}`;
	const semantic = credits === undefined ? "neutral" : meterSemantic(credits.used, credits.allowance);
	const renews = renewsIn(credits?.periodEnd);
	return (
		<div data-nan-usage-credits="">
			<div className={styles.head}>
				<p className={styles.balance}>
					<strong>{head}</strong>
					<span className={styles.unit}>
						{credits === undefined ? "" : `/ ${fmt(credits.allowance)} `}
						{t("usageCreditsUnit")}
					</span>
				</p>
				{renews === undefined ? null : <span className={styles.window}>{t("usagePeriodLeft", renews)}</span>}
			</div>
			{credits === undefined ? null : (
				<Meter.Root
					aria-label={t("usageCredits")}
					className={styles.meter}
					max={credits.allowance}
					min={0}
					semantic={semantic}
					value={credits.used}
				>
					<Meter.Track className={styles.track} />
					<Meter.Indicator />
				</Meter.Root>
			)}
			{credits?.packCredits ? (
				<ValueRow label={t("usagePack")} value={`${fmt(credits.packCredits)} ${t("usageCreditsUnit")}`} />
			) : null}
			{credits?.frozen ? <ErrorLine text={t("usageFrozen")} /> : null}
			{pin === undefined ? null : (
				<SwitchRow
					data-nan-usage-pin=""
					description={t("usagePinNote")}
					checked={pin.on}
					label={t("usagePin")}
					onChange={pin.toggle}
				/>
			)}
		</div>
	);
}

/** The tokens-by-kind rows: input, cached, output, requests. */
function KindRows({ data }: { readonly data: WidgetData }) {
	const { t } = useMessages(messages);
	const { totals } = data;
	return (
		<div className={styles.kinds} data-nan-usage-kinds="">
			<span className={styles.kind}>
				<span className={styles.dot} data-kind="input" />
				{t("usagePromptTokens")} <strong>{fmt(totals.promptTokens)}</strong>
			</span>
			<span className={styles.kind}>
				<span className={styles.dot} data-kind="cached" />
				{t("usageCachedTokens")} <strong>{fmt(totals.cachedTokens)}</strong>
			</span>
			<span className={styles.kind}>
				<span className={styles.dot} data-kind="output" />
				{t("usageOutputTokens")} <strong>{fmt(totals.completionTokens)}</strong>
			</span>
			<span className={styles.kind}>
				{t("usageRequests")} <strong>{fmt(totals.apiRequests)}</strong>
			</span>
		</div>
	);
}

/** The window's spend as one bar of segments (new input, from cache, responses), its total at the end. */
function SpendBar({ data }: { readonly data: WidgetData }) {
	const { t } = useMessages(messages);
	const parts = spendParts(data.totals);
	return (
		<div className={styles.spend} data-nan-usage-spend="">
			<div aria-label={`${t("usageSpendLegend")}: ${spendLabel(parts, t)}`} className={styles.spendBar} role="img">
				{parts.map((part) => (
					<span data-part={part.kind} key={part.kind} style={{ width: `${part.share}%` }} />
				))}
			</div>
			<span className={styles.spendTotal}>
				{t("usageTotal")} <strong>{fmt(data.totals.credits)}</strong>
			</span>
		</div>
	);
}

/** The credits-per-model donut beside its legend: the top models, the rest folded into Other. */
function Donut({ data }: { readonly data: WidgetData }) {
	const { t } = useMessages(messages);
	const rows = useMemo(() => modelRows(data), [data]);
	if (rows.list.length === 0) return null;
	return (
		<div className={styles.breakdown} data-nan-usage-breakdown="">
			<div className={styles.donut} role="img" aria-label={t("usageByModel")}>
				<svg viewBox="0 0 36 36" aria-hidden="true">
					<circle className={styles.donutTrack} cx="18" cy="18" pathLength={100} r="15.9155" />
					{rows.rings.map((ring) => (
						<circle
							className={styles.donutSlice}
							cx="18"
							cy="18"
							key={ring.model}
							pathLength={100}
							r="15.9155"
							strokeDasharray={`${ring.share} ${100 - ring.share}`}
							strokeDashoffset={-ring.before}
						/>
					))}
				</svg>
				<div className={styles.donutCenter}>
					<strong>{fmt(data.totals.credits)}</strong>
					<span>{t("usageCreditsUnit")}</span>
				</div>
			</div>
			<ul aria-label={t("usageByModel")} className={styles.models}>
				{rows.list.map((row) => (
					<li key={row.model}>
						<span>{row.model}</span>
						<span>
							{fmt(row.credits)} · {t("usageOfInput", row.share)}
						</span>
					</li>
				))}
				{rows.otherCount > 0 ? (
					<li>
						<span>{t("usageModelsOther", rows.otherCount)}</span>
						<span>{fmt(rows.otherCredits)}</span>
					</li>
				) : null}
			</ul>
		</div>
	);
}

/** The window's length and the Refresh (Manage): the read stays a person's call, never the page's. */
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
			<button data-disabled={pending || undefined} disabled={pending} onClick={() => onRefresh()} type="button">
				{pending ? t("usageRefreshing") : t("usageRefresh")}
			</button>
			<ErrorLine text={error} />
		</div>
	);
}

/** The composer row's chip: opens the usage picker (the providers' snapshots, Refresh and the railpin).
 *
 * It is page code over the holds alone: Refresh calls the thing's `refreshUsage` and the pin writes this
 * page's own slot — no agent, no tool call, no tokens. Where the reader holds none of the providers, nothing.
 */
export function UsageChip({ where }: ComposerButtonProps) {
	const { t } = useMessages(messages);
	const listed = useThings(where.workspace, { kind: NanModels });
	const rows = listed.kind === "ready" ? listed.rows : [];
	if (rows.length === 0) return null;
	return (
		<PickerShell
			align="end"
			title={t("usageChip")}
			trigger={
				<button data-nan-usage-chip="" type="button">
					{t("usageChip")}
				</button>
			}
		>
			{() => (
				<RowList>
					{rows.map((row) => (
						<ChipRow
							key={row.thing}
							name={row.name}
							root={where.workspace}
							thing={row.thing as IdOf<typeof NanModels>}
						/>
					))}
				</RowList>
			)}
		</PickerShell>
	);
}

/** One provider's row of the picker: its widget (the pin's switch there) and Refresh calling the thing's method. */
function ChipRow({
	name,
	root,
	thing,
}: {
	readonly name: string;
	readonly root: WorkspaceId;
	readonly thing: IdOf<typeof NanModels>;
}) {
	const hold = useThing(NanModels, root, thing, ["usage"] as const);
	// Hooks before any return: the hold's states draw nothing (the picker rows do not placeholder).
	const action = useAction(hold.kind === "ready" ? hold.held : undefined);
	const held = hold.kind === "ready" ? hold.held : undefined;
	if (held === undefined) return null;
	const refresh = held.can.refresh?.refreshUsage;
	const pin = held.can.widget !== undefined;
	return (
		<RowList data={{ "data-nan-usage-chiprow": "" }}>
			<RowHeading>{name}</RowHeading>
			<UsageWidget pin={pin} raw={held.data.usage} />
			{refresh === undefined ? null : (
				<UsageActions
					onRefresh={(days) => action.run((ctx) => refresh({ days }, ctx))}
					pending={action.pending}
					error={action.error}
				/>
			)}
		</RowList>
	);
}

/** One segment of the spend bar: what it is, and how much of the bar it fills. */
interface SpendPart {
	readonly kind: "input" | "cached" | "output";
	readonly credits: number;
	readonly share: number;
}

/** The window's credits by kind against the total (zero shares dropped; credits stay rounded to one decimal). */
function spendParts(totals: Extract<UsageSnapshot["totals"], object>): readonly SpendPart[] {
	const kinds = [
		{ kind: "input" as const, credits: Math.max(totals.credits - cachedCredits(totals) - outputCredits(totals), 0) },
		{ kind: "cached" as const, credits: cachedCredits(totals) },
		{ kind: "output" as const, credits: outputCredits(totals) },
	];
	const total = kinds.reduce((sum, part) => sum + part.credits, 0);
	return kinds
		.filter((part) => part.credits > 0)
		.map((part) => ({ ...part, share: total > 0 ? Math.round((1000 * part.credits) / total) / 10 : 0 }));
}

/** The label a spend bar names itself by, its parts in the bar's own order. */
function spendLabel(parts: readonly SpendPart[], t: ReturnType<typeof messages.in>): string {
	const names = { input: t("usageSpendInput"), cached: t("usageSpendCached"), output: t("usageSpendOutput") };
	return parts.map((part) => `${names[part.kind]} ${Math.round(part.share)}%`).join(", ");
}

/** The donut's rows: the top models by credits, the rest folded into one Other line. */
function modelRows(data: WidgetData): {
	readonly list: readonly { readonly model: string; readonly credits: number; readonly share: number }[];
	readonly rings: readonly { readonly model: string; readonly share: number; readonly before: number }[];
	readonly otherCount: number;
	readonly otherCredits: number;
} {
	const models = [...data.byModel].toSorted((a, b) => b.credits - a.credits);
	const total = models.reduce((sum, row) => sum + row.credits, 0) || 1;
	const shown = models.slice(0, MODELS_SHOWN);
	const list = shown.map((row) => ({
		model: row.model,
		credits: row.credits,
		share: Math.round((100 * row.credits) / total),
	}));
	const rings: { model: string; share: number; before: number }[] = [];
	let before = 0;
	for (const row of list) {
		const share = Math.max((100 * row.credits) / total - 0.4, 0.4);
		rings.push({ model: row.model, share, before });
		before += 100 * (row.credits / total);
	}
	const rest = models.slice(MODELS_SHOWN);
	return {
		list,
		rings,
		otherCount: rest.length,
		otherCredits: rest.reduce((sum, row) => sum + row.credits, 0),
	};
}

/** The cache hit rate, whole percents (0 where no input read). */
function cacheRate(data: WidgetData): number {
	return data.totals.promptTokens > 0
		? Math.min(Math.round((100 * data.totals.cachedTokens) / data.totals.promptTokens), 100)
		: 0;
}

/** The meter's variant for `used` against `allowance`: warning near the line, negative at it. */
function meterSemantic(used: number, allowance: number): "neutral" | "warning" | "negative" {
	const share = allowance > 0 ? used / allowance : 0;
	return share < 0.8 ? "neutral" : share < 0.95 ? "warning" : "negative";
}

/** The cache meter's fill, in the positive colour past 80% (else the plain data-viz one). */
function rateColor(rate: number): string {
	return rate >= 80 ? "var(--semantic-color-icon-positive)" : "var(--semantic-color-background-fill-data-viz-100)";
}

/** Days until the period's `end` renews (`undefined` when the snapshot names no end). */
function renewsIn(end: string | undefined): number | undefined {
	if (end === undefined || end === "") return undefined;
	const last = new Date(`${end}T00:00:00Z`).getTime();
	if (Number.isNaN(last)) return undefined;
	const days = Math.ceil((last + 86_400_000 - Date.now()) / 86_400_000);
	return Math.max(days, 0);
}

/** A count with thousands' separators (the model calls' credits carry one decimal). */
function fmt(n: number): string {
	return n.toLocaleString();
}

/** The cached and output shares of the window's credits, cut from the tokens' shares of them. */
function cachedCredits(totals: Extract<UsageSnapshot["totals"], object>): number {
	return totals.promptTokens > 0 ? totals.credits * (totals.cachedTokens / totals.promptTokens) : 0;
}

function outputCredits(totals: Extract<UsageSnapshot["totals"], object>): number {
	const inTokens = totals.promptTokens + totals.completionTokens;
	return inTokens > 0 ? totals.credits * (totals.completionTokens / inTokens) : 0;
}
