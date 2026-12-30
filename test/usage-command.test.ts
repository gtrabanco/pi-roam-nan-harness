// The NaN prompt section's routing (issue #17): the bare `/nan-usage` command
// names no tool call — the figures are the page's NaN usage chip (zero tokens)
// — and the `usage` tool answers a natural-language ask about the figures.

import assert from "node:assert/strict";
import { test } from "node:test";
import { USAGE_PROMPT_KEY, usagePromptText } from "../src/worker/usage-prompt.ts";

/** The section's sentences (a period-space split is enough: the text is prose). */
function sentences(text: string): readonly string[] {
	return text.split(/(?<=\.)\s+/u);
}

test("the prompt section keeps its key", () => {
	assert.equal(USAGE_PROMPT_KEY, "nan_usage");
});

test("the retired routing is gone: the bare command is no longer an instruction to call the tool", () => {
	const text = usagePromptText();
	assert.doesNotMatch(text, /On such a message, call/);
	const bare = sentences(text).find(
		(sentence) => sentence.includes("/nan-usage") && !sentence.includes("/nan-usage widget"),
	);
	assert.ok(bare !== undefined, "a sentence names the bare /nan-usage command");
	assert.match(bare, /is not a request/i, "the bare command is not a request for the figures");
	assert.match(bare, /do not call/i, "the bare command forbids the tool call");
	assert.match(bare, /chip/i, "the bare command points at the NaN usage chip");
});

test("the usage tool is for a natural-language ask about the figures", () => {
	const ask = sentences(usagePromptText()).find(
		(sentence) => sentence.includes("`usage` tool") && /in words/i.test(sentence),
	);
	assert.ok(ask !== undefined, "a sentence routes the tool to an ask in words");
	assert.match(ask, /only when/i, "the tool is the ask's, not the command's");
});

test("the chip is the page's card, and the pin and window guidance stay", () => {
	const text = usagePromptText();
	assert.match(text, /NaN usage chip/);
	assert.match(text, /zero tokens/);
	assert.match(text, /Show-in-the-sidebar/);
	assert.match(text, /--days=N/);
});
