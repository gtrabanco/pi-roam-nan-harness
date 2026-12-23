// The inline media an answer names, parsed from its Markdown: pictures and
// sounds that are local files, in the order they first appear (the answer
// foot's previews). Run with the suite's register import: `test/*.test.ts`.

import assert from "node:assert/strict";
import { it } from "node:test";
import { mediaIn } from "../src/web/media.ts";

it("keeps media order, kinds and descriptions across Markdown and file chips", () => {
	assert.deepEqual(
		mediaIn(
			"`one.png` and ![Second](two%20words.JPG)\n\n![First](one.png)\n\n- `/tmp/my image.webp`\n\n- `/tmp/said.mp3`\n\nCheck `out.wav`.",
		),
		[
			{ kind: "image", path: "one.png", alt: "First" },
			{ kind: "image", path: "two words.JPG", alt: "Second" },
			{ kind: "image", path: "/tmp/my image.webp", alt: "" },
			{ kind: "audio", path: "/tmp/said.mp3", alt: "" },
			{ kind: "audio", path: "out.wav", alt: "" },
		],
	);
});

it("ignores examples, commands, ordinary links, unsupported formats and nonlocal sources", () => {
	assert.deepEqual(
		mediaIn(
			[
				"```md",
				"![Example](one.png)",
				"```",
				"",
				"[Link](two.png) `convert in.jpg out.png` ![](vector.svg) ![](bad%ZZ.png)",
				"![Remote](https://example.com/image.jpg) ![](//example.com/b.png) `data:image/png,abc.png`",
			].join("\n"),
		),
		[],
	);
});

it("reads a sound path in a code span and a picture's alt text over its path's name", () => {
	assert.deepEqual(mediaIn("`tts-kokoro-ab1.mp3`\n\n![A sunset](/home/ana/sunset.png)"), [
		{ kind: "audio", path: "tts-kokoro-ab1.mp3", alt: "" },
		{ kind: "image", path: "/home/ana/sunset.png", alt: "A sunset" },
	]);
});
