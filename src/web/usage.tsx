// The NaN usage on the page: the styled card — credits with a meter, tokens by
// kind, the cache hit rate, the window's spend bar and the credits-per-model
// donut — in the coding rail's own section, in the transcript as the `usage`
// tool's card, and on the composer's chip row: **NaN usage** opens the picker
// over the providers' holds, whose Refresh and pin run through the page's own
// holds — no agent round, no tokens. Typing the composer's `/nan-usage` command
// opens that same card from the page (the chip owns it, the `/` list's source
// asks it open), so the figures and the command cost zero model rounds; a sent
// `/nan-usage` message reaches the agent, whose prompt section reads the chip as
// the figures' place. The pin lives on the card's switch (and the picker's):
// toggling it writes this page's own slot (`WidgetShown`), which the rail
// section reads — pinned widgets stay in the rail on every page of this device
// until unpinning.

import { Meter } from "@earendil-works/elanor-react";
import type { IdOf, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { bool } from "@earendil-works/pi-roam/v1";
import { rankLabel } from "@earendil-works/pi-roam/v1/mentions";
import {
	ErrorLine,
	Popover,
	RowHeading,
	RowList,
	RowNote,
	SheetFrame,
	SwitchRow,
	useAction,
	useMessages,
	useNarrowViewport,
	usePageSlot,
	usePopup,
	useSheet,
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
import { type CSSProperties, cloneElement, useEffect, useMemo } from "react";
import {
	NanModels,
	type UsageSnapshot,
	type UsageSnapshotDay,
	type UsageSnapshotLimit,
	type UsageSnapshotModel,
} from "../../contract.ts";
import { messages } from "../../messages.ts";
import styles from "./usage.module.css";
import { nanProviderWeb } from "./web-plugin.ts";

/** How many models the breakdown lists before it folds the rest into Other. */
const MODELS_SHOWN = 5;

/** The command the composer's `/` list offers; picking it inserts `/nan-usage `. */
export const USAGE_COMMAND = "nan-usage";

/** Whether the provider's usage widget is pinned in the coding rail (a person's own choice, per device). */
export const WidgetShown = nanProviderWeb.pageSlot<boolean>("widget-shown", {
	initial: false,
	stored: { version: 1, schema: bool() },
});

/** The card's sheet id on a phone (the chip's own sheet, the field its picker draws in). */
const CARD_SHEET = "usage-card";

/**
 * The page's one way to open the usage card from code: the composer's `/nan-usage`
 * command asks for it, so typing the command draws the figures with zero model
 * rounds. A request reaches the card's owner — the chip under the composer — and nobody
 * else: a page with no chip has no card to open, so nothing is left behind.
 */
const cardRequests = new Set<() => void>();

/** Asks the composer's usage card to open: no agent round, no tokens. */
export function openUsageCard(): void {
	for (const open of cardRequests) open();
}

/** Listens for a card request; answers the stop. */
function onUsageCardRequest(open: () => void): () => void {
	cardRequests.add(open);
	return () => {
		cardRequests.delete(open);
	};
}

/**
 * `/nan-usage` in the composer's `/` list: the person's way to ask for the usage card. Typing
 * the command whole opens the card on the page — the chip's own path, zero tokens.
 */
export function UsageCommandSource({ query, report }: TextSourceProps) {
	const { t } = useMessages(messages);
	const hint = t("usageCommandHint");
	useEffect(() => {
		const score = rankLabel(query, USAGE_COMMAND);
		const items: readonly TextItem[] =
			score > 0
				? [
						{
							key: USAGE_COMMAND,
							label: USAGE_COMMAND,
							hint,
							score,
							insert: `/${USAGE_COMMAND} `,
						},
					]
				: [];
		report({ query, items, done: true });
	}, [query, report, hint]);
	// The command, whole: the figures card opens here instead of becoming an agent round.
	useEffect(() => {
		if (query === USAGE_COMMAND) openUsageCard();
	}, [query]);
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
	/** The window's per-day usage, the served days in order (absent in an older snapshot). */
	readonly byDay: readonly UsageSnapshotDay[];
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
	return <UsageCard credits={raw.credits} pin={pin} totals={totals} byDay={raw.byDay} byModel={raw.byModel} />;
}

/** The card: credits first (frozen warned), the cache rate's meter, the tokens by kind, the spend bar, the donut,
 * the billing limits, and the billing calendar: the window's days as a month grid. */
function UsageCard({
	byDay,
	byModel,
	credits,
	pin,
	totals,
}: {
	readonly byDay: UsageSnapshot["byDay"];
	readonly byModel: UsageSnapshot["byModel"];
	readonly credits: UsageSnapshot["credits"];
	readonly pin: boolean;
	readonly totals: NonNullable<UsageSnapshot["totals"]>;
}) {
	const { t } = useMessages(messages);
	// The card's own views, before any drawing: hooks run unconditionally.
	const [on, setOn] = usePageSlot(WidgetShown);
	const togglePin = useMemo(() => () => setOn((before) => !before), [setOn]);
	const data: WidgetData = {
		totals,
		credits: credits ?? undefined,
		byModel: byModel ?? [],
		byDay: byDay ?? [],
	};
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
			<Calendar data={data} />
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
			<LimitRows limits={credits?.modelLimits} />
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

/**
 * The period's per-model credit limits (the endpoint's `credits.model_limits`, where the account sets any): one row
 * per model, the used against the limit with its own meter — the same three variants as the allowance's, plus the
 * reached state in the negative colour. Nothing without rows (the snapshot keeps them optional), and nothing in the
 * compact tile (the allowance head covers the break there).
 */
function LimitRows({ limits }: { readonly limits: readonly UsageSnapshotLimit[] | undefined }) {
	const { t } = useMessages(messages);
	if (limits === undefined || limits.length === 0) return null;
	return (
		<RowList data={{ "data-nan-usage-limits": "" }}>
			<RowHeading>{t("usageLimits")}</RowHeading>
			{limits.map((limit) => {
				const semantic = meterSemantic(limit.usedCredits, limit.limitCredits);
				return (
					<div className={styles.limitRow} data-limit-model={limit.model} key={limit.model}>
						<span className={styles.limitName}>{limit.model}</span>
						<span className={styles.limitMeter}>
							<Meter.Root
								aria-label={`${t("usageLimits")}: ${limit.model}`}
								className={styles.meter}
								max={limit.limitCredits}
								min={0}
								semantic={limit.limitReached ? "negative" : semantic}
								value={limit.usedCredits}
							>
								<Meter.Track className={styles.track} />
								<Meter.Indicator />
							</Meter.Root>
						</span>
						<span className={styles.limitValue}>
							{limit.limitReached ? (
								<span className={styles.limitReached}>{t("usageLimitReached")}</span>
							) : (
								<span>
									<span className={styles.limitShare}>
										{Math.round((100 * limit.usedCredits) / Math.max(limit.limitCredits, 1))}%
									</span>
									{` ${t("usageLimitOf", fmt(limit.limitCredits))}`}
								</span>
							)}
						</span>
					</div>
				);
			})}
		</RowList>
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

/**
 * The billing period's calendar (the `data.byDay` days of the snapshot's first day's month): one cell per day, the
 * day's spend shading its block, so the month's shape reads at a glance. A day in the window the rows never name
 * draws as an empty one; each cell carries `title` (the date and its credits). Nothing while the snapshot names no
 * days (older snapshots), and none where no day has credits (the grid would be all track).
 */
function Calendar({ data }: { readonly data: WidgetData }) {
	const { t } = useMessages(messages);
	// Hooks before any return: the month's cut is made once (a memo over the read).
	const month = useMemo(() => calendarDays(data), [data]);
	if (month === undefined) return null;
	return (
		<div data-nan-usage-calendar="">
			<div className={styles.calendarHead}>
				<span className={styles.monthName}>{month.title}</span>
				<span className={styles.window}>{t("usageCalendarNote")}</span>
			</div>
			<div aria-hidden className={styles.weekdayRow}>
				{WEEKDAYS.map((day, index) => (
					// The row is aria-hidden decoration of a fixed 7: the index is the weekday's own identity, never an order.
					<span data-weekday={index} key={day + String(index)}>
						{day}
					</span>
				))}
			</div>
			<div aria-label={t("usageCalendarLabel", fmt(month.total))} className={styles.monthGrid} role="img">
				{month.cells.map((cell, index) =>
					cell === undefined ? (
						// The lead's empty cells have no date of their own; the grid is a fixed 7-wide month, the position theirs.
						// biome-ignore lint/suspicious/noArrayIndexKey: a fixed month grid's hole, never reordered
						<span className={styles.dayCell} data-lead={index} key={`lead-${index}`} />
					) : (
						<span
							className={styles.dayCell}
							data-empty={cell.credits <= 0 || undefined}
							key={cell.date}
							style={dayShare(cell.credits, month.top)}
							title={`${cell.date}: ${fmt(cell.credits)} ${t("usageCreditsUnit")}`}
						>
							<span className={styles.dayFill} />
							<span className={styles.dayNum}>{cell.day}</span>
						</span>
					),
				)}
			</div>
		</div>
	);
}

/** The creator of the day cell's fill style: one CSS variable, cut clean for React's style typing. */
function dayShare(credits: number, top: number): CSSProperties {
	return {
		"--day-share": `${Math.round((100 * credits) / Math.max(top, 1))}%`,
	} as CSSProperties;
}

/** The weekday headers, Monday first (the calendar's own order). */
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"] as const;

/** One day cell of the calendar (see `Calendar`). */
interface CalendarCell {
	readonly date: string;
	readonly day: number;
	readonly credits: number;
}

/**
 * The snapshot's days as one month's grid: the first day's month, its lead (Monday first), each day of the month —
 * the rows naming it, or an empty one to the month's end. `undefined` when no day carries credits or the snapshot
 * names no days.
 */
function calendarDays(data: WidgetData):
	| {
			readonly title: string;
			readonly cells: (CalendarCell | undefined)[];
			readonly total: number;
			readonly top: number;
	  }
	| undefined {
	const first = data.byDay[0];
	if (first === undefined) return undefined;
	const monthOf = first.date.slice(0, 7);
	const year = Number(monthOf.slice(0, 4));
	const month = Number(monthOf.slice(5, 7));
	const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
	const lead = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
	const byDate = new Map(data.byDay.map((day) => [day.date, day]));
	const cells: (CalendarCell | undefined)[] = Array.from({ length: lead }, () => undefined);
	let total = 0;
	let top = 0;
	for (let day = 1; day <= last; day++) {
		const date = `${monthOf}-${String(day).padStart(2, "0")}`;
		const row = byDate.get(date);
		const cell: CalendarCell = { date, day, credits: row?.credits ?? 0 };
		cells.push(cell);
		total += cell.credits;
		if (cell.credits > top) top = cell.credits;
	}
	if (top <= 0) return undefined;
	return {
		title: monthTitle(year, month - 1),
		cells,
		total,
		top,
	};
}

/** A month's name, the reader's own (their language's month name). */
function monthTitle(year: number, month0: number): string {
	const name = new Date(Date.UTC(year, month0, 1)).toLocaleDateString(undefined, {
		month: "long",
		timeZone: "UTC",
	});
	return `${name} ${year}`;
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
 * page's own slot — no agent, no tool call, no tokens. The card is this component's own (the `/nan-usage`
 * command reaches it through `openUsageCard()`), so it outlives the `/` list that asked for it, and it opens
 * as a popover beside the chip or a sheet on a phone, as the platform's pickers do. Where the reader holds no
 * providers, nothing.
 */
export function UsageChip({ where }: ComposerButtonProps) {
	const { t } = useMessages(messages);
	const listed = useThings(where.workspace, { kind: NanModels });
	const rows = listed.kind === "ready" ? listed.rows : [];
	const popup = usePopup();
	const narrow = useNarrowViewport();
	const sheet = useSheet();
	const shown = rows.length > 0;
	// Two entrances, one open: the chip's own press and the `/nan-usage` command's request. A page without the chip
	// has no card, so the request is dropped rather than kept as a flag a later mount would open on.
	useEffect(
		() =>
			shown
				? onUsageCardRequest(() => {
						if (narrow) sheet.open(CARD_SHEET);
						else popup.onOpenChange(true);
					})
				: undefined,
		[narrow, sheet, popup, shown],
	);
	// The popover gone with the width (the phone's form): it closes (its state is this component's), so widening
	// again doesn't reopen it unasked — the rule of the platform's picker shell (`plugins/things/picker-shell.tsx`)
	// that this chip's own picker keeps.
	if (narrow && popup.open) popup.onOpenChange(false);
	if (!shown) return null;
	const body = (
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
	);
	const trigger = (
		<button data-nan-usage-chip="" type="button">
			{t("usageChip")}
		</button>
	);
	if (narrow || sheet.isOpen(CARD_SHEET))
		return (
			<>
				{cloneElement(trigger, { onClick: () => sheet.open(CARD_SHEET) })}
				{sheet.isOpen(CARD_SHEET) ? (
					<SheetFrame onClose={sheet.close} title={t("usageChip")}>
						<div data-nan-usage-picker="">{body}</div>
					</SheetFrame>
				) : null}
			</>
		);
	return (
		<Popover.Root popup={popup}>
			<Popover.Trigger render={trigger} />
			<Popover.Portal>
				<Popover.Positioner align="end" sideOffset={4}>
					<Popover.Popup aria-label={t("usageChip")} data-nan-usage-picker="">
						{body}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

/** One provider's row of the picker: its widget (the pin's switch there) and Refresh calling the thing's method. */
export function ChipRow({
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
		{
			kind: "input" as const,
			credits: Math.max(totals.credits - cachedCredits(totals) - outputCredits(totals), 0),
		},
		{ kind: "cached" as const, credits: cachedCredits(totals) },
		{ kind: "output" as const, credits: outputCredits(totals) },
	];
	const total = kinds.reduce((sum, part) => sum + part.credits, 0);
	return kinds
		.filter((part) => part.credits > 0)
		.map((part) => ({
			...part,
			share: total > 0 ? Math.round((1000 * part.credits) / total) / 10 : 0,
		}));
}

/** The label a spend bar names itself by, its parts in the bar's own order. */
function spendLabel(parts: readonly SpendPart[], t: ReturnType<typeof messages.in>): string {
	const names = {
		input: t("usageSpendInput"),
		cached: t("usageSpendCached"),
		output: t("usageSpendOutput"),
	};
	return parts.map((part) => `${names[part.kind]} ${Math.round(part.share)}%`).join(", ");
}

/** The donut's rows: the top models by credits, the rest folded into one Other line. */
function modelRows(data: WidgetData): {
	readonly list: readonly {
		readonly model: string;
		readonly credits: number;
		readonly share: number;
	}[];
	readonly rings: readonly {
		readonly model: string;
		readonly share: number;
		readonly before: number;
	}[];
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
