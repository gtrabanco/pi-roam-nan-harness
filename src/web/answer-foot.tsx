// The answer's media, inline under the reply (`AnswerFoot` replacement): every
// local picture or sound the answer's Markdown names — a picture a generation
// wrote, a sound the speech tool made — as a thumbnail grid that opens the
// full-screen viewer, or a player, above the copy/quote row. Files are read
// from the conversation's machine through the Files contract, as
// pi-roam-inline-image does for pictures.

import { ImageGrid, ImageViewer, type ImageViewerItem, Stack } from "@earendil-works/elanor-react";
import {
	type Context,
	idOf,
	lastName,
	resolvedPath,
	type SessionId,
	sessionOf,
	withAbortSignal,
} from "@earendil-works/pi-roam/v1";
import { Machine, ThisDevice } from "@earendil-works/pi-roam/v1/environments";
import { Files } from "@earendil-works/pi-roam/v1/files";
import { type PlainAccess, useAction, useHeld, useThings } from "@earendil-works/pi-roam/v1/web";
import { useRoute } from "@earendil-works/pi-roam/v1/web/kit";
import { useConversationLocation } from "@earendil-works/pi-roam/v1/web/sessions";
import type { AnswerFootProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import { type LocalMedia, mediaIn } from "./media.ts";

/** The largest file an inline preview reads (25 MiB): past it the path stays text. */
const MAX_BYTES = 25 * 1024 * 1024;

/** The answer's foot: its media under the text, then the built-in row (Copy, Quote, the time). */
export function NanAnswerFoot(props: AnswerFootProps) {
	const media = useMemo(() => mediaIn(props.answer.markdown), [props.answer.markdown]);
	return (
		<>
			{media.length > 0 && <Previews media={media} />}
			<props.BuiltIn {...props} />
		</>
	);
}

/** `media` drawn from the session's route; nothing outside a conversation's page. */
function Previews({ media }: { readonly media: readonly LocalMedia[] }) {
	const route = useRoute();
	if (route.kind !== "target" && route.kind !== "at") return null;
	return <SessionMedia media={media} session={sessionOf(route.target.workspace)} />;
}

/**
 * `media` of `session`: the files loaded from the machine the conversation
 * works on (its chosen folder, else This device's home). Nothing while the
 * machine or the folder is unknown.
 */
export function SessionMedia({
	session,
	media,
}: {
	readonly session: SessionId;
	readonly media: readonly LocalMedia[];
}) {
	const location = useConversationLocation(session, undefined);
	const devices = useThings(session, { kind: ThisDevice });
	const device = devices.kind === "ready" ? devices.rows.at(-1) : undefined;
	const chosen = location.kind === "ready" ? location.chosen : undefined;
	const machine = chosen?.machine ?? (chosen === null && device ? idOf(Machine, device) : undefined);
	const hold = useHeld(Files, machine ? { workspace: session, machine } : undefined, ["home"] as const);
	if (hold.kind !== "ready") return null;
	const { home } = hold.held.data;
	const folder = chosen?.folder ?? (home.kind === "found" ? home.home : undefined);
	if (folder === undefined) return null;
	return (
		<Gallery key={JSON.stringify([session, machine, folder])} files={hold.held.plain} folder={folder} media={media} />
	);
}

type Access = PlainAccess<typeof Files>;

type Preview =
	| ({ readonly kind: "image" } & ImageViewerItem)
	| {
			readonly kind: "audio";
			readonly src: string;
			readonly alt: string;
			readonly filename: string;
	  };

/** `item`'s file loaded: the picture with its natural size, or the sound with its object URL. */
async function load(files: Access, item: LocalMedia, path: string, ctx: Context): Promise<Preview | undefined> {
	const info = await files.info({ path }, ctx);
	if (info.kind !== "file" || info.size > MAX_BYTES) return undefined;
	const { url } = await files.download({ path, lasts: "once" }, ctx);
	const response = await fetch(url, { signal: ctx.abortSignal });
	if (!response.ok) return undefined;
	const src = URL.createObjectURL(await response.blob());
	const filename = lastName(path);
	const alt = item.alt || filename;
	if (item.kind === "audio") return { kind: "audio", src, alt, filename };
	const image = new Image();
	image.src = src;
	try {
		await image.decode();
	} catch {
		URL.revokeObjectURL(src);
		return undefined;
	}
	return {
		kind: "image",
		src,
		alt,
		filename,
		width: image.naturalWidth,
		height: image.naturalHeight,
	};
}

/** The loaded previews, in `media`'s order: the pictures' grid and viewer, the sounds' players. */
function Gallery({
	files,
	folder,
	media,
}: {
	readonly files: Access;
	readonly folder: string;
	readonly media: readonly LocalMedia[];
}) {
	const [handle] = useState(() => ImageViewer.createHandle<ImageViewerItem>());
	const [items, setItems] = useState<readonly Preview[]>([]);
	const run = useEffectEvent(useAction().overlap);
	useEffect(() => {
		const controller = new AbortController();
		const { signal } = controller;
		// Markdown's order, even when a later download finishes first.
		const loaded: (Preview | undefined)[] = [];
		setItems([]);
		for (const [index, item] of media.entries()) {
			const path = resolvedPath(folder, item.path);
			if (!path) continue;
			void run((ctx) => load(files, item, path, withAbortSignal(signal, ctx))).then((result) => {
				if (result.kind !== "done" || result.value === undefined) return;
				if (signal.aborted) {
					URL.revokeObjectURL(result.value.src);
					return;
				}
				loaded[index] = result.value;
				setItems(loaded.filter((one): one is Preview => one !== undefined));
			});
		}
		return () => {
			controller.abort();
			for (const one of loaded) if (one !== undefined) URL.revokeObjectURL(one.src);
		};
	}, [files, folder, media]);
	if (items.length === 0) return null;
	const pictures = items.filter((one): one is ImageViewerItem & { kind: "image" } => one.kind === "image");
	const sounds = items.filter((one): one is Extract<Preview, { kind: "audio" }> => one.kind === "audio");
	return (
		<>
			{pictures.length > 0 && (
				<>
					<ImageGrid.Root data-inline-media="" style={{ marginBlock: "0.75em" }}>
						{pictures.map(({ src, alt, width, height }, index) => (
							<ImageGrid.Item
								key={src}
								render={<ImageViewer.Trigger handle={handle} pictures={pictures} index={index} />}
							>
								<ImageGrid.Image src={src} alt={alt} width={width} height={height} />
							</ImageGrid.Item>
						))}
					</ImageGrid.Root>
					<ImageViewer.Root handle={handle}>
						<ImageViewer.Popup data-inline-viewer="" zoom={{}}>
							<ImageViewer.Picture />
							<ImageViewer.Actions>
								<ImageViewer.Download />
							</ImageViewer.Actions>
							<ImageViewer.Close />
							{pictures.length > 1 && (
								<>
									<ImageViewer.Previous />
									<ImageViewer.Next />
								</>
							)}
						</ImageViewer.Popup>
					</ImageViewer.Root>
				</>
			)}
			{sounds.length > 0 && (
				<Stack align="stretch" data-inline-audio="" gap="xSmall" style={{ marginBlock: "0.75em" }}>
					{sounds.map((one) => (
						// biome-ignore lint/a11y/useMediaCaption: an audio file on a machine has no captions to give.
						<audio
							aria-label={one.alt}
							controls
							data-inline-audio-item={one.filename}
							key={one.src}
							preload="metadata"
							src={one.src}
						/>
					))}
				</Stack>
			)}
		</>
	);
}
