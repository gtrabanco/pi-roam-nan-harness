// The NaN provider's web face on page stand-ins (`/v1/testing/page`):
// the Settings part held as its host holds it, and the Make form the host's
// make step draws. These are the tests that would have caught the install
// failures tsc cannot see — the "Can't find variable: useState" crash (a free
// variable at render time), the missing `t("key", n)` argument form, the row
// tokens with no built-in loaded — before a rollout. Run with
// `node --import @earendil-works/pi-roam/v1/testing/page --test
// ./test/web-settings.test.tsx` (the `.tsx`: page stand-ins' tests).
import assert from "node:assert/strict";
import { after, before, beforeEach, it } from "node:test";
import { BACKGROUND_CONTEXT as context, invalid } from "@earendil-works/pi-roam/v1";
import type { ModelsRefreshedAt } from "@earendil-works/pi-roam/v1/providers";
import { ids } from "@earendil-works/pi-roam/v1/testing";
import { type PageStandIns, pageStandIns, standIn, standInValue } from "@earendil-works/pi-roam/v1/testing/page";
import { slotOf, useThing } from "@earendil-works/pi-roam/v1/web";
import type { TextItem, ToolCall } from "@earendil-works/pi-roam/v1/web/transcript";
import { waitFor } from "@testing-library/dom";
import { NanModels, type UsageSnapshot } from "../contract.ts";
import { messages } from "../messages.ts";
import {
	NanUsageSection,
	UsageChip,
	UsageCommandSource,
	UsageToolResult,
	UsageWidget,
	WidgetShown,
} from "../src/web/usage.tsx";
import nanWeb, { NanMake, NanSettings } from "../web.tsx";

const pi = ids.workspace("pi");
const provider = ids.thing("nan1", NanModels);
/** The plugin's own translator: the words the page draws for a key. */
const t = messages as unknown as (key: string, ...args: readonly unknown[]) => string;

/** A snapshot the endpoint's happy read returns. */
const SNAPSHOT: UsageSnapshot = {
	status: "ok",
	at: 1766400000000 as unknown as UsageSnapshot["at"],
	days: 30,
	totals: {
		promptTokens: 1200,
		cachedTokens: 200,
		completionTokens: 300,
		apiRequests: 5,
		credits: 0,
	},
	credits: {
		allowance: 100,
		used: 7,
		remaining: 93,
		packCredits: 0,
		frozen: false,
	},
};

/** A part's route: none (a Settings face takes no route piece). */
const NO_ROUTE = {
	value: undefined,
	inner: [],
	go: () => {},
	replace: () => {},
};

let page: PageStandIns;
/** Whether the stand-in's refresh read refuses (as a failed endpoint read would). */
let refusing = false;
/** The snapshot the stand-in serves, watched like the server's own. */
let snapshot: ReturnType<typeof standInValue<UsageSnapshot>>;
/** When the provider's models were last refreshed, watched like the server's own. */
let refreshed: ReturnType<typeof standInValue<ModelsRefreshedAt>>;

/** A snapshot with the period's calendar and limits (one read's richer answer).*/
const RICH: UsageSnapshot = {
	...SNAPSHOT,
	credits: {
		allowance: 14000,
		used: 11343.8,
		remaining: 2656.2,
		packCredits: 0,
		frozen: false,
		periodStart: "2026-12-02",
		periodEnd: "2027-01-02",
		modelLimits: [
			{
				model: "deepseek-v4-flash",
				usedCredits: 5781,
				limitCredits: 10000,
				limitReached: false,
			},
			{
				model: "glm5.3",
				usedCredits: 20.4,
				limitCredits: 20,
				limitReached: true,
			},
		],
	},
	byDay: [
		{
			date: "2026-12-20",
			credits: 376.3,
			promptTokens: 1000,
			cachedTokens: 900,
			completionTokens: 100,
			apiRequests: 10,
		},
		{
			date: "2026-12-21",
			credits: 0,
			promptTokens: 1000,
			cachedTokens: 0,
			completionTokens: 0,
			apiRequests: 1,
		},
		{
			date: "2026-12-22",
			credits: 88.4,
			promptTokens: 2000,
			cachedTokens: 500,
			completionTokens: 400,
			apiRequests: 20,
		},
	],
};

// One page for every case: building the facet (and the things built-in the row
// tokens come from) is the slow part, seconds in the first case only.
before(async () => {
	snapshot = standInValue<UsageSnapshot>(SNAPSHOT);
	refreshed = standInValue<ModelsRefreshedAt>({ kind: "never" });
	page = await pageStandIns(
		{
			tree: {
				workspace: pi,
				kind: ids.kind("pi.things.pi"),
				name: "Root",
				things: [
					{
						thing: provider,
						kind: NanModels.name,
						name: "NaN",
						ticks: ["read", "manage", "refresh", "widget"],
					},
				],
			},
			serve: [
				standIn(NanModels, ({ self }) => ({
					baseUrl: standInValue("https://api.nan.builders/v1").watch(self),
					api: standInValue("openai-completions").watch(self),
					authHeader: standInValue(true).watch(self),
					// The interface's state the providers plugin's kind carries (its
					// `implements`): the face and the models' readers watch it.
					info: standInValue({
						providerType: "nan",
						providerName: "NaN Builders",
						method: "api_key",
						status: "signedIn",
						catalog: { kind: "listed" },
						details: "",
					} as never).watch(self),
					models: standInValue({ rows: [], moreAfter: null } as never).watch(self),
					modelsRefreshedAt: refreshed.watch(self),
					promptCache: standInValue({
						retention: "short",
						warm: false,
					} as never).watch(self),
					// A stand-in implements every contract member, the interface's
					// methods included; these the faces under test never call.
					setConnection: async () => null,
					transcribe: async () => ({ text: "" }),
					speak: async () => ({ audio: new Uint8Array(), mimeType: "mp3" }),
					signInAgain: async () => null,
					refreshModels: async () => null,
					setPromptCache: async () => ({ retention: "short", warm: false }),
					authorize: async () => ({
						auth: {
							apiKey: "sk-test-nan",
							baseUrl: "https://api.nan.builders/v1",
						},
					}),
					usage: snapshot.watch(self),
					refreshUsage: async ({ days }: { days?: number }) => {
						if (refusing) {
							throw invalid("args", "nan: the read failed", {
								message: {
									namespace: "gtrabanco.nan",
									key: "usageFailed",
									params: [],
								},
							});
						}
						return { ...snapshot.value, days: days ?? SNAPSHOT.days };
					},
				})),
			],
			// The things plugin's real page facet: the row tokens (`ValueRow`,
			// `RowList`, …) are its component registrations; without it the face
			// renders its stack with nothing inside it.
			builtIns: ["things", "preferences", "transcript", "coding"],
			facets: [{ name: "gtrabanco.nan", facet: nanWeb }],
		},
		context,
	);
});

beforeEach(() => {
	refusing = false;
	snapshot.set(SNAPSHOT);
	refreshed.set({ kind: "never" });
	// The pin is the page slot's own: no case starts pinned (the set runs before each case's render).
	slotOf(page.host as never, WidgetShown as never, "").set(false);
});

after(() => page.close(context));

/** The Settings face, held as its host holds it. */
function Settings() {
	// The face reads `usage` through the read tick (`useWatch(held.can.read?.usage)`), nothing through `data`.
	const hold = useThing(NanModels, pi, provider, [] as const);
	return hold.kind === "ready" ? (
		<NanSettings held={hold.held} readOnly={false} kept={null} route={NO_ROUTE} thing={provider} workspace={pi} />
	) : null;
}

/** The Make form, with the props a host's make step hands it. */
function Make() {
	return <NanMake workspace={pi} blocked={false} onState={() => {}} />;
}

it("draws the stored connection's rows (a render with hooks runs, no free-variable crash)", async () => {
	page.render(<Settings />);
	await waitFor(() => assert.ok(page.screen.getByText("https://api.nan.builders/v1"), "the address row's value"));
	assert.deepEqual(page.errors, [], "no render error");
});

it("draws the usage card for a stored ok snapshot (balance, kinds, cache rate)", async () => {
	page.render(<Settings />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the usage card"));
	assert.ok(document.querySelector("[data-nan-usage-credits]"), "the credits head");
	assert.ok(document.querySelector("[data-nan-usage-kinds]"), "the tokens by kind");
	assert.ok(document.querySelector("[data-nan-usage-cache]"), "the cache rate's meter");
	assert.ok(page.screen.getByText(/17%/), "the cache rate's figure (200 of 1200 cached)");
	assert.deepEqual(page.errors, []);
});

it("draws the models refreshed-at row: not yet, then the merge's own time, nothing for none", async () => {
	page.render(<Settings />);
	await waitFor(() =>
		assert.equal(
			(document.querySelector("[data-nan-models-refreshed]") as HTMLElement | null)?.getAttribute(
				"data-nan-models-refreshed",
			),
			"never",
		),
	);
	assert.ok(page.screen.getByText(t("modelsRefreshedLabel")), "the row's label");
	assert.ok(page.screen.getByText(t("modelsNotRefreshedYet")), "the never state said");
	const at = 1766400000000 as unknown as ModelsRefreshedAt & { at: never };
	refreshed.set({ kind: "refreshed", at } as never);
	await waitFor(() =>
		assert.equal(
			(document.querySelector("[data-nan-models-refreshed]") as HTMLElement | null)?.getAttribute(
				"data-nan-models-refreshed",
			),
			String(at),
		),
	);
	assert.equal(page.screen.queryByText(t("modelsNotRefreshedYet")), null, "the never line is gone");
	assert.deepEqual(page.errors, []);
});

it("offers Refresh models with Manage on the full-role page", async () => {
	page.render(<Settings />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-models-refreshed]")));
	const action = document.querySelector<HTMLElement>("[data-nan-models-refresh]");
	assert.ok(action, "the Refresh models row");
	await page.user.click(action);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-models-refresh]")));
	assert.deepEqual(page.errors, []);
});

it("answers a refused refresh with the error line and keeps the stored rows", async () => {
	page.render(<Settings />);
	await waitFor(() => assert.ok(page.screen.getByText("https://api.nan.builders/v1")));
	refusing = true;
	await page.user.click(await page.screen.findByRole("button", { name: t("usageRefresh") }));
	await waitFor(() => assert.ok(document.querySelector("[data-error-line]") !== null, "the refusal's line"));
	// The stored rows still stand: the failed read replaced nothing.
	assert.ok(page.screen.getByText("https://api.nan.builders/v1"), "the address row stands");
	assert.deepEqual(page.errors, []);
});

it("draws the Make form with its address field", async () => {
	page.render(<Make />);
	// The address field starts at the documented endpoint.
	await waitFor(() => assert.ok(document.querySelector("[data-nan-make] input") !== null, "the address field"));
	const input = document.querySelector<HTMLInputElement>("[data-nan-make] input");
	assert.equal(input?.value, "https://api.nan.builders/v1");
	assert.deepEqual(page.errors, [], "no render error");
});

/** A `ToolCall` as the transcript's card sees one: the usage tool's, with its subject. */
function usageCall(usage: UsageSnapshot): ToolCall {
	return {
		name: "gtrabanco__nan__nan__usage",
		args: { kind: "object", value: {} },
		status: "done",
		session: "s1",
		toolCall: "c1",
		output: "",
		images: [],
		diagnostics: [],
		subject: { usage },
	} as unknown as ToolCall;
}

it("hides the pin switch while the widget tick is off, and draws it back when it returns", async () => {
	// Nothing mounted while the grant turns (the previous case's holds go first).
	page.render(null);
	page.behavior.setTicks(provider, ["read", "manage", "refresh"]);
	page.render(<Settings />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the card draws"));
	assert.equal(page.screen.queryByRole("switch"), null, "no pin without the widget tick");
	page.behavior.setTicks(provider, ["read", "manage", "refresh", "widget"]);
	await waitFor(() => assert.ok(page.screen.getByRole("switch"), "the pin with the tick"));
	assert.deepEqual(page.errors, []);
});

it("draws the billing calendar and the model limits from a rich snapshot", async () => {
	page.render(<UsageWidget raw={RICH} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-calendar]"), "the calendar"));
	assert.ok(document.querySelector("[data-nan-usage-limits]"), "the limit rows");
	assert.ok(document.querySelector("[data-nan-usage-limits] [data-limit-model=deepseek-v4-flash]"), "a limit row");
	assert.ok(page.screen.getByText(t("usageLimitReached")), "the reached limit said");
	assert.deepEqual(page.errors, []);
});

it("draws the usage tool's card from the snapshot its call kept", async () => {
	page.render(<UsageToolResult call={usageCall(SNAPSHOT)} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the styled card in the transcript"));
	assert.ok(document.querySelector("[data-nan-usage-credits]"), "the credits head in the card");
	assert.deepEqual(page.errors, []);
});

it("offers `/nan-usage` in the composer's `/` list, inserting the command", async () => {
	let items: readonly TextItem[] = [];
	function Source({ query }: { readonly query: string }) {
		return (
			<UsageCommandSource
				query={query}
				where={{ workspace: pi }}
				scope={{ workspace: pi }}
				report={(found) => {
					items = found.items;
				}}
			/>
		);
	}
	page.render(<Source query="nan" />);
	await waitFor(() => assert.equal(items.length, 1, "one command for a matching query"));
	assert.deepEqual(
		items.map((item) => ({
			key: item.key,
			label: item.label,
			insert: item.insert,
		})),
		[{ key: "nan-usage", label: "nan-usage", insert: "/nan-usage " }],
	);
	page.render(<Source query="zzz" />);
	await waitFor(() => assert.equal(items.length, 0, "none for a query that names nothing"));
	assert.deepEqual(page.errors, []);
});

it("draws the coding rail's usage card once the widget is pinned, and hides it unpinned", async () => {
	// Unpinned (the slot's initial): the section draws nothing.
	page.render(<NanUsageSection model={undefined as never} root={pi} />);
	await waitFor(() => assert.equal(document.querySelector("[data-nan-usage-section]"), null, "nothing unpinned"));
	// The pin is the page's own slot; the card's switch writes it (the next case draws it on the card). Pinned, the
	// same section draws the provider's widget.
	slotOf(page.host as never, WidgetShown as never, "").set(true);
	page.render(<NanUsageSection model={undefined as never} root={pi} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-widget]"), "the rail's widget once pinned"));
	assert.ok(document.querySelector("[data-nan-usage]"), "the styled card in the rail");
	assert.deepEqual(page.errors, []);
});

it("draws the composer chip and its picker; Refresh runs the write through the page", async () => {
	page.render(null);
	page.render(<UsageChip focus={() => {}} insert={() => {}} where={{ workspace: pi }} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-chip]"), "the chip"));
	await page.user.click(page.screen.getByText(t("usageChip")));
	await waitFor(() =>
		assert.ok(document.querySelector("[data-nan-usage-chiprow]"), "the provider's row in the picker"),
	);
	// Refresh inside the picker: the read refuses today, so the line lands under the row.
	refusing = true;
	await page.user.click(await page.screen.findByRole("button", { name: t("usageRefresh") }));
	await waitFor(() => assert.ok(document.querySelector("[data-error-line]"), "the refusal's line"));
	assert.deepEqual(page.errors, []);
});
