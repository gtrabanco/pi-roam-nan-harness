// The NaN provider's web face in a real Chromium (`componentPage`): the
// Settings part held as its host holds it, the Make form the host's make step
// draws, and the usage parts (the card, the transcript's card, the composer's
// `/nan-usage` list and the card its command opens, the chip and its picker,
// the coding rail's section).
// These are the tests that would have caught the install failures tsc cannot
// see — the "Can't find variable: useState" crash (a free variable at render
// time), the missing `t("key", n)` argument form, the row tokens with no
// built-in loaded — before a rollout. Run with `node --import
// @earendil-works/pi-roam/v1/testing/register --test --test-force-exit
// test/*.test.tsx` (the page suite's runner).
// roam-test: server test/web-settings.server.ts
import assert from "node:assert/strict";
import { it } from "node:test";
import { invalid, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { DESKTOP, PHONE } from "@earendil-works/pi-roam/v1/testing";
import { componentPage, type ComponentPage } from "@earendil-works/pi-roam/v1/testing/component";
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
import { NanMake, NanSettings } from "../web.tsx";
import { seedCredential, seedRefreshed, seedUsage } from "./web-settings.node.ts";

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

/** A provider thing made by the page's person, seeded with `snapshot` and (unless none) a key. */
async function provider(
	page: ComponentPage,
	snapshot: UsageSnapshot = SNAPSHOT,
	key: string | null = "sk-test-nan",
): Promise<{ readonly thing: string; readonly workspace: WorkspaceId }> {
	// Made by the page's person (the thing's Admin, so it holds Manage): the kind's make is open to an editor.
	const made = await page.things.make({
		kind: NanModels.name,
		workspace: page.team,
		name: "NaN",
		input: {},
		by: { kind: "person", person: page.person },
	});
	await seedUsage(made as string, snapshot);
	if (key !== null) await seedCredential(made as string, key);
	return { thing: made as string, workspace: page.team };
}

/** The Settings face, held as its host holds it. */
function Settings({ thing, workspace }: { readonly thing: string; readonly workspace: WorkspaceId }) {
	const hold = useThing(NanModels, workspace, thing as never, [] as const);
	return hold.kind === "ready" ? (
		<NanSettings held={hold.held} readOnly={false} kept={null} route={NO_ROUTE} thing={thing as never} workspace={workspace} />
	) : null;
}

/** The Make form, with the props a host's make step hands it. */
function Make({ workspace }: { readonly workspace: WorkspaceId }) {
	return <NanMake workspace={workspace} blocked={false} onState={() => {}} />;
}

it("draws the stored connection's rows (a render with hooks runs, no free-variable crash)", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
	await waitFor(() => assert.ok(page.screen.getByText("https://api.nan.builders/v1"), "the address row's value"));
	assert.deepEqual(page.errors, [], "no render error");
});

it("draws the usage card for a stored ok snapshot (balance, kinds, cache rate)", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the usage card"));
	assert.ok(document.querySelector("[data-nan-usage-credits]"), "the credits head");
	assert.ok(document.querySelector("[data-nan-usage-kinds]"), "the tokens by kind");
	assert.ok(document.querySelector("[data-nan-usage-cache]"), "the cache rate's meter");
	assert.ok(page.screen.getByText(/17%/), "the cache rate's figure (200 of 1200 cached)");
	assert.deepEqual(page.errors, []);
});

it("draws the models refreshed-at row: not yet, then the merge's own time, nothing for none", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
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
	// A landed merge stamps the row as refreshed: the never line is gone and the time shows.
	const at = 1766400000000;
	await seedRefreshed(thing, at);
	await waitFor(() =>
		assert.equal(
			(document.querySelector("[data-nan-models-refreshed]") as HTMLElement | null)?.getAttribute(
				"data-nan-models-refreshed",
			),
			String(at),
		),
	);
	assert.ok(page.screen.queryByText(t("modelsNotRefreshedYet")) === null, "the never line is gone");
	assert.deepEqual(page.errors, []);
});

it("offers Refresh models with Manage on the full-role page", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-models-refreshed]")));
	const action = document.querySelector<HTMLElement>("[data-nan-models-refresh]");
	assert.ok(action, "the Refresh models row");
	await page.user.click(action);
	assert.deepEqual(page.errors, []);
});

it("answers a refused refresh with the error line and keeps the stored rows", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
	await waitFor(() => assert.ok(page.screen.getByText("https://api.nan.builders/v1")));
	page.calls.refuse(
		NanModels,
		"refreshUsage",
		invalid("args", "nan: the read failed", {
			message: { namespace: "gtrabanco.nan", key: "usageFailed", params: [] },
		}),
	);
	await page.user.click(await page.screen.findByRole("button", { name: t("usageRefresh") }));
	await waitFor(() => assert.ok(document.querySelector("[data-error-line]") !== null, "the refusal's line"));
	// The stored rows still stand: the failed read replaced nothing.
	assert.ok(page.screen.getByText("https://api.nan.builders/v1"), "the address row stands");
	assert.deepEqual(page.errors, []);
});

it("hides the pin switch from a reader with no rank that gives it", async () => {
	// The thing is not the reader's (the test server made it): no Manage, and a Viewer in Team holds no widget tick.
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const made = await page.make(NanModels, { name: "NaN", input: {} });
	await seedUsage(made as string, SNAPSHOT);
	await seedCredential(made as string, "sk-test-nan");
	await page.setRole("viewer");
	page.render(<Settings thing={made as string} workspace={page.team} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the card draws"));
	assert.ok(page.screen.queryByRole("switch") === null, "no pin without the widget tick");
	assert.deepEqual(page.errors, []);
});

it("shows the pin switch for an editor whose rank gives the widget tick", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { thing, workspace } = await provider(page);
	page.render(<Settings thing={thing} workspace={workspace} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the card draws"));
	assert.ok(page.screen.queryByRole("switch") !== null, "the pin with the widget tick");
	assert.deepEqual(page.errors, []);
});

it("draws the Make form with its address field", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	page.render(<Make workspace={page.team} />);
	// The address field starts at the documented endpoint.
	await waitFor(() => assert.ok(document.querySelector("[data-nan-make] input") !== null, "the address field"));
	const input = document.querySelector<HTMLInputElement>("[data-nan-make] input");
	assert.equal(input?.value, "https://api.nan.builders/v1");
	assert.deepEqual(page.errors, [], "no render error");
});

it("draws the billing calendar and the model limits from a rich snapshot", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	page.render(<UsageWidget raw={RICH} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-calendar]"), "the calendar"));
	assert.ok(document.querySelector("[data-nan-usage-limits]"), "the limit rows");
	assert.ok(document.querySelector("[data-nan-usage-limits] [data-limit-model=deepseek-v4-flash]"), "a limit row");
	assert.ok(page.screen.getByText(t("usageLimitReached")), "the reached limit said");
	assert.deepEqual(page.errors, []);
});

it("draws the usage tool's card from the snapshot its call kept", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	page.render(<UsageToolResult call={usageCall(SNAPSHOT)} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the styled card in the transcript"));
	assert.ok(document.querySelector("[data-nan-usage-credits]"), "the credits head in the card");
	assert.deepEqual(page.errors, []);
});

it("offers `/nan-usage` in the composer's `/` list, inserting the command", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	let items: readonly TextItem[] = [];
	function Source({ query }: { readonly query: string }) {
		return (
			<UsageCommandSource
				query={query}
				where={{ workspace: page.team }}
				scope={{ workspace: page.team }}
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
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	const { workspace } = await provider(page);
	// Unpinned (the slot's initial): the section draws nothing.
	page.render(<NanUsageSection model={undefined as never} root={workspace} />);
	await page.loaded();
	assert.equal(document.querySelector("[data-nan-usage-section]"), null, "nothing unpinned");
	// The pin is the page's own slot; the card's switch writes it (the next case draws it on the card). Pinned, the
	// same section draws the provider's widget.
	slotOf(page.host as never, WidgetShown as never, "").set(true);
	page.render(<NanUsageSection model={undefined as never} root={workspace} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-widget]"), "the rail's widget once pinned"));
	assert.ok(document.querySelector("[data-nan-usage]"), "the styled card in the rail");
	assert.deepEqual(page.errors, []);
});

it("opens the usage card when the composer's `/nan-usage` command is typed, with no agent call", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	await provider(page);
	function Composer({ query }: { readonly query: string }) {
		return (
			<>
				<UsageChip focus={() => {}} insert={() => {}} where={{ workspace: page.team }} />
				<UsageCommandSource
					query={query}
					where={{ workspace: page.team }}
					scope={{ workspace: page.team }}
					report={() => {}}
				/>
			</>
		);
	}
	page.render(<Composer query="nan" />);
	await page.loaded();
	assert.equal(document.querySelector("[data-nan-usage]"), null, "no card for a query that is not the command");
	page.render(<Composer query="nan-usage" />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage]"), "the figures card"));
	assert.ok(document.querySelector("[data-nan-usage-chiprow]"), "the provider's row in the card");
	assert.ok(document.querySelector("[data-nan-usage-credits]"), "the credits head");
	// The card is the page's: the page called nothing at all, so no agent round ran.
	assert.deepEqual(page.calls.log, [], "no call: the card is the page's, zero model rounds");
	assert.deepEqual(page.errors, []);
});

it("keeps the usage chip's card closed across a narrow→wide viewport crossing", async () => {
	// The blocking find of the 2026-12-30 external verify: the platform's picker shell (the
	// picker the chip replaced — `plugins/things/picker-shell.tsx`) closes its popover when the
	// viewport narrows and leaves it closed, so a widening never reopens the card unasked; the
	// chip's own popover must keep that rule (`overlay-wrappers` roots are open-state controlled
	// by `usePopup()`, so the stored open would remount the card when the popover's branch
	// renders again).
	const page = await componentPage({ viewport: DESKTOP, builtIns: ["things", "preferences", "transcript", "coding"] });
	await provider(page);
	page.render(<UsageChip focus={() => {}} insert={() => {}} where={{ workspace: page.team }} />);
	await page.loaded();
	await page.user.click(await page.screen.findByRole("button", { name: t("usageChip") }));
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-chiprow]"), "the provider's row in the picker"));
	// Narrow (phone) while open: the popover's branch is dropped, the card goes with it.
	await page.setViewport(PHONE);
	await waitFor(() => assert.equal(document.querySelector("[data-nan-usage-chiprow]"), null, "the card gone with the narrow"));
	// Widen again (a person resizing the window back): the card stays closed — no unasked reopen.
	await page.setViewport(DESKTOP);
	await new Promise((done) => setTimeout(done, 250));
	assert.equal(document.querySelector("[data-nan-usage-chiprow]"), null, "the card stays closed on widen");
	// The chip's own press still opens it normally afterwards.
	await page.user.click(await page.screen.findByRole("button", { name: t("usageChip") }));
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-chiprow]"), "the picker opens again on the chip"));
	assert.deepEqual(page.errors, []);
});

it("draws the composer chip and its picker; Refresh runs the write through the page", async () => {
	const page = await componentPage({ builtIns: ["things", "preferences", "transcript", "coding"] });
	await provider(page);
	page.render(<UsageChip focus={() => {}} insert={() => {}} where={{ workspace: page.team }} />);
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-chip]"), "the chip"));
	await page.user.click(page.screen.getByText(t("usageChip")));
	await waitFor(() => assert.ok(document.querySelector("[data-nan-usage-chiprow]"), "the provider's row in the picker"));
	// Refresh inside the picker: the read refuses today, so the line lands under the row.
	page.calls.refuse(
		NanModels,
		"refreshUsage",
		invalid("args", "nan: the read failed", {
			message: { namespace: "gtrabanco.nan", key: "usageFailed", params: [] },
		}),
	);
	await page.user.click(await page.screen.findByRole("button", { name: t("usageRefresh") }));
	await waitFor(() => assert.ok(document.querySelector("[data-error-line]"), "the refusal's line"));
	// The picker runs on the page: the only call made is the provider's own Refresh.
	assert.deepEqual(
		page.calls.log.map((call) => call.method),
		["refreshUsage"],
		"only the provider's Refresh ran: no agent call",
	);
	assert.deepEqual(page.errors, []);
});
