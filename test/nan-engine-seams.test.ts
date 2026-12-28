// The pi-provider-core seams installed at load (issue #13, P2): the profile,
// the catalog access and the catalog meta, pinned through the core's own reads.

import assert from "node:assert/strict";
import { test } from "node:test";
import {
	activeProfile,
	catalogMeta,
	catalogRegistry,
	chatCompletionsToolPolicyFor,
	isDedicatedModelId,
	PROVIDER_ATTRIBUTION_HEADER,
	providerAttributionHeaderValue,
	responsesTwinBaseId,
	withProviderAttribution,
} from "pi-provider-core";
import "./../src/nan-engine.ts";
import { defineModelProviderContract, defineRoamProviderPlugin } from "pi-provider-core/pi-roam";
import { nanContract } from "../contract.ts";
import { nanDefinition } from "../definition.ts";
import { MEASURED_PINS, NON_CHAT_MODEL_IDS } from "../src/nan-catalog.ts";
import { GENERATED_CATALOG_META, NAN_GENERATED_MODELS } from "../src/nan-catalog.generated.ts";

test("the NaN profile is installed with the measured gateway signals and this package's identity", () => {
	const profile = activeProfile();
	assert.equal(profile.id, "nan");
	assert.equal(profile.envPrefix, "NAN");
	assert.equal(profile.packageName, "gtrabanco/pi-roam-nan-harness");
	assert.equal(profile.defaultBaseUrl, "https://api.nan.builders/v1");
	assert.equal(profile.logTag, "[pi-roam-nan-provider]");
	assert.equal(profile.signals.genericBadRequest, "Invalid request. Check your request parameters.");
	assert.equal(profile.signals.coldCacheCeilingTokens, 200_000);
	assert.equal(profile.signals.truncationMarker, "nan_truncation");
});

test("the catalog access carries the shipped rows and the catalog meta is installed", () => {
	assert.equal(catalogRegistry().generatedModels, NAN_GENERATED_MODELS);
	assert.equal(catalogRegistry().generatedModels.length, GENERATED_CATALOG_META.modelCount);
	const meta = catalogMeta();
	assert.equal(meta.source, GENERATED_CATALOG_META.source);
	assert.equal(meta.fetchedAt, GENERATED_CATALOG_META.fetchedAt);
	assert.equal(meta.modelCount, GENERATED_CATALOG_META.modelCount);
});

test("the non-chat ids answer through the installed adapter", () => {
	const installed = catalogRegistry().nonChatModelIds?.();
	assert.ok(installed, "nonChatModelIds must be installed");
	assert.equal(installed, NON_CHAT_MODEL_IDS);
	assert.ok(installed.whisper, "whisper stays non-chat");
	assert.ok(installed.kokoro, "kokoro stays non-chat");
});

test("the measured pin answers through the installed adapter", () => {
	const pins = catalogRegistry().measuredPins;
	assert.ok(pins, "measuredPins must be installed");
	assert.deepEqual(pins.get("mimo-v2.6-flash"), MEASURED_PINS["mimo-v2.6-flash"]);
	assert.equal(pins.size, Object.keys(MEASURED_PINS).length);
});

test("the dedicated route marker is the prefix only", () => {
	assert.equal(isDedicatedModelId("dedicated/9f0e7c2a"), true);
	assert.equal(isDedicatedModelId("dedicated/"), false);
	assert.equal(isDedicatedModelId("gpt-6.1-terra"), false);
});

test("a -responses twin answers its base chat id, anything else undefined", () => {
	assert.equal(responsesTwinBaseId("gpt-6.1-terra-responses"), "gpt-6.1-terra");
	assert.equal(responsesTwinBaseId("glm5.4-responses"), "glm5.4");
	assert.equal(responsesTwinBaseId("gpt-6.1-terra"), undefined);
	assert.equal(responsesTwinBaseId("not-a-twin-responses"), undefined);
});

test("the chat tool policy answers the catalog pins with no live row loaded", () => {
	// toolsRequireEffortNone pin (issue #110)
	assert.equal(chatCompletionsToolPolicyFor("gpt-6.1-terra"), "drop-unless-effort-none");
	// toolsNeverOnChat pins (issue #110)
	assert.equal(chatCompletionsToolPolicyFor("gpt-6-astra"), "drop");
	assert.equal(chatCompletionsToolPolicyFor("gpt-6.1-sol"), "drop");
	// everything else keeps the unmeasured fallback
	assert.equal(chatCompletionsToolPolicyFor("qwen4-max"), "keep");
	assert.equal(chatCompletionsToolPolicyFor("claude-opus-5-5"), "keep");
});

test("the attribution header value carries this package's identity (AC6 / INV-011)", () => {
	// The core resolves the value as `${profile.packageName}@${its own version}`
	// (core attribution.ts), so the identity is pinned here and the version
	// tells which core release served the request.
	const value = providerAttributionHeaderValue();
	assert.ok(value !== undefined, "attribution resolves a value");
	assert.match(value, /^gtrabanco\/pi-roam-nan-harness@\d+\.\d+\.\d+$/);
	const model: { id: string; headers?: Record<string, string> } = { id: "m" };
	const tagged = withProviderAttribution(model);
	assert.equal(tagged.headers?.[PROVIDER_ATTRIBUTION_HEADER], value);
});

test("the NaN definition wires through the core kit and the contract is the core blueprint's own", () => {
	// P5: the facets compose from the definition through the core's kit —
	// validation at wire-up, the three facet names, and the kind contract the
	// blueprint answers for the NaN identity.
	const kit = defineRoamProviderPlugin(nanDefinition.profile, nanDefinition);
	assert.deepEqual(kit.names, {
		kind: "nan.model-provider",
		server: "nan.server",
		worker: "nan.worker",
		images: "nan.images",
	});
	const blueprint = defineModelProviderContract({
		providerId: "nan",
		providerName: "NaN",
		kindLabel: "nan.model-provider",
	});
	assert.deepEqual(nanContract.identity, blueprint.identity);
	assert.deepEqual(nanContract.kindLabel, blueprint.kindLabel);
	assert.deepEqual(nanContract.values, blueprint.values);
});
