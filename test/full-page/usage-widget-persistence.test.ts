// The usage widget's rail pin survives a reload (issue #16, S2/S3): the
// full-page tier, because the reload is a literal `Browser.reload()` of the
// real page — `componentPage` is one document per case with no reload
// primitive and its origin storage cleared between cases.
//
// The page is signed in as the machine's owner (the maker of the provider
// thing, so the card draws its pin switch: the Widget tick lives on Manage),
// drives the real coding app to the thing's Settings face, toggles the real
// switch, and reloads. The coding rail's NaN usage section reads the same page
// slot (`WidgetShown`), so the reload proves pin → reload → still in the rail
// and unpin → reload → gone.
import assert from "node:assert/strict";
import { it } from "node:test";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import { BROWSER_SKIP, DESKTOP, openPage, owner, TEST_PLACES, thingsStore } from "@earendil-works/pi-roam/v1/testing";
import { server as testServerOptions } from "../web-settings.server.ts";
import { seedProvider } from "./usage-widget-persistence.node.ts";

/** The pin switch: the card's own `SwitchRow` (its data attribute lands on the switch root). */
const PIN = "[data-nan-usage] [role=switch]";

/** The coding rail's NaN usage section, and the provider's widget inside it. */
const RAIL_SECTION = "[data-nan-usage-section]";
const RAIL_WIDGET = "[data-nan-usage-widget]";

/** The visible element (a selector can match a hidden copy beside the drawn one). */
const SHOWN = (selector: string) =>
	`[...document.querySelectorAll(${JSON.stringify(selector)})].some((el) => el.checkVisibility({ visibilityProperty: true, opacityProperty: true }))`;

/** The FIRST stored record of the slot, as the page's `localStorage` holds it (`{ version, lastUse, value, evict }`). */
const RECORD = `Object.entries(localStorage).find(([key]) => key.startsWith("pi.page-slot:") && key.includes(":gtrabanco.nan.widget-shown:"))`;
const storedValueIs = (value: boolean) => `(() => { const found = ${RECORD}; return found !== undefined && JSON.parse(found[1]).value === ${value}; })()`;

it(
	"pins the widget: reload keeps it in the rail; unpinning and reloading drops it",
	{ skip: BROWSER_SKIP },
	async () => {
		const built = await testServerOptions();
		const opened = await openPage(
			{
				plugins: [process.cwd(), TEST_PLACES],
				builtIn: built.options.builtIn,
				as: owner,
				viewport: DESKTOP,
			},
			context,
		);
		try {
			const me = await owner(opened.server, context);
			const store = await thingsStore(opened.server.host, context);
			// The provider lives at Pi, the rail's root (`path[0]` of the address): the rail section lists
			// `useThings(root, { kind: NanModels })` — the thing at the root or coming down to it.
			const thing = await seedProvider(opened.server, store.pi, undefined, {
				kind: "person",
				person: me.person,
			});
			const address = `/w/${store.pi}/t/${thing}/-/~settings?app=pi.coding.app`;
			const { browser } = opened;

			await browser.open(`${opened.origin}${address}`);
			// The card draws its pin switch (the Widget tick: the owner is the thing's maker).
			await browser.wait(SHOWN(PIN));
			// Before any pin: no stored record, nothing in the rail.
			assert.equal(await browser.evaluate<boolean>(`(${RECORD}) === undefined`), true, "no stored record yet");
			assert.equal(await browser.evaluate<boolean>(SHOWN(RAIL_WIDGET)), false, "nothing in the rail before the pin");

			// Pin through the real switch: the stored record lands with the slot's version.
			await browser.click(PIN);
			await browser.wait(storedValueIs(true));
			assert.equal(
				await browser.evaluate<number>(`JSON.parse((${RECORD})[1]).version`),
				1,
				"the record carries version 1",
			);

			// Reload: the pin survives — the switch reads on and the coding rail draws the pinned widget.
			await browser.reload();
			await browser.wait(SHOWN(PIN));
			assert.equal(
				await browser.evaluate<string>(
					`document.querySelector(${JSON.stringify(PIN)}).getAttribute("aria-checked")`,
				),
				"true",
				"the switch reads on after the reload",
			);
			await browser.wait(SHOWN(RAIL_WIDGET));
			assert.equal(await browser.evaluate<boolean>(SHOWN(RAIL_SECTION)), true, "the rail's usage section draws");

			// Unpin through the same switch, then reload again: the record is gone and the rail draws nothing.
			await browser.click(PIN);
			await browser.wait(storedValueIs(false));
			await browser.reload();
			await browser.wait(SHOWN(PIN));
			assert.equal(
				await browser.evaluate<string>(
					`document.querySelector(${JSON.stringify(PIN)}).getAttribute("aria-checked")`,
				),
				"false",
				"the switch reads off after the unpin reload",
			);
			assert.equal(await browser.evaluate<boolean>(SHOWN(RAIL_WIDGET)), false, "the rail widget is gone");
			assert.deepEqual(browser.errors, [], "the page reports no error");
			assert.deepEqual(opened.server.errors, [], "the server reports no error");
		} finally {
			await opened.close(context);
		}
	},
);
