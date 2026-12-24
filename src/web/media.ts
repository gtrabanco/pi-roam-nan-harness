// The local media a reply names: pictures and sounds written in its Markdown
// (an image token, or a path in a code span — the answer's foot shows them
// inline, as pi-roam-inline-image does for pictures alone).

import { marked } from "marked";

/** What an inline preview can draw: a raster picture or a sound file. */
export type MediaKind = "image" | "audio";

/** One local file a reply names: its path as written, the kind it is and the image's alt text (none: `""`). */
export type LocalMedia = {
	readonly kind: MediaKind;
	readonly path: string;
	readonly alt: string;
};

/** Raster picture extensions: the ones an `<img>` draws everywhere. */
const IMAGE = /\.(?:png|jpe?g|gif|webp|avif|bmp|ico)$/i;
/** Sound extensions: the speech formats and the common containers. */
const SOUND = /\.(?:mp3|m4a|aac|wav|flac|ogg|oga|opus|raw)$/i;
/** Anything that names another origin or a data: source. */
const NONLOCAL = /^(?:[a-z][\w+.-]*:|[/\\]{2})/i;

/** Whether `text` holds a control character (`U+0000`-`U+001F`), which no path written in Markdown does. */
function hasControl(text: string): boolean {
	for (let index = 0; index < text.length; index++) {
		if (text.charCodeAt(index) <= 0x1f) return true;
	}
	return false;
}

function kindOf(path: string): MediaKind | undefined {
	if (IMAGE.test(path)) return "image";
	return SOUND.test(path) ? "audio" : undefined;
}

/**
 * `markdown`'s local media, in the order each path first appears: image
 * tokens (`![alt](path)`) and code spans (`` `path` ``) whose path has a
 * picture's or a sound's extension and is local. A code span holding spaces is
 * read as a path only when it starts at `/` (a command's words are no file).
 * An image token's alt text stands for the path when both name it.
 */
export function mediaIn(markdown: string): readonly LocalMedia[] {
	if (!markdown.includes("![") && !markdown.includes("`")) return [];
	const found = new Map<string, LocalMedia>();
	marked.walkTokens(marked.lexer(markdown), (token) => {
		if (token.type !== "image" && token.type !== "codespan") return;
		let path = token.text;
		if (token.type === "image") {
			try {
				path = decodeURIComponent(token.href);
			} catch {
				return;
			}
		}
		const kind = kindOf(path);
		if (kind === undefined || NONLOCAL.test(path) || hasControl(path)) return;
		if (token.type === "codespan" && /\s/.test(path) && !path.startsWith("/")) return;
		if (!found.has(path) || token.type === "image") {
			found.set(path, {
				kind,
				path,
				alt: token.type === "image" ? token.text : "",
			});
		}
	});
	return [...found.values()];
}
