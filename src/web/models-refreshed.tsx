// The provider's models state on the Settings face: when the live /v1/models
// merge last ran (the kind's `modelsRefreshedAt`: `none` when there is no live
// catalog to refresh, `never` until one ran, `refreshed { at }` after), and
// the `refreshModels` action under it — the page runs the merge through the
// thing's own method, so the stamp the row reads moves with the same call.
//
// A row placed in the Settings face's `RowList`, the built-in kinds' pattern
// (the same three states, the same label): the member is the only source, so
// the row never guesses a time the server did not stamp.

import type { ModelsRefreshedAt } from "@earendil-works/pi-roam/v1/providers";
import { ActionRow, ErrorLine, useAction, useMessages, ValueRow } from "@earendil-works/pi-roam/v1/web";
import type { ThingSettingsProps } from "@earendil-works/pi-roam/v1/web";
import { messages } from "../../messages.ts";
import type { NanModels } from "../../contract.ts";

/** How `refreshedAt` shows a time: one options object, so a reader keeps one formatter per language. */
const REFRESHED = { dateStyle: "medium", timeStyle: "short" } as const;

/** A stamp as a person reads it (a locale time; the epoch alone for a value the formatter refuses). */
function readableAt(at: number): string {
	const date = new Date(at);
	return Number.isNaN(date.getTime()) ? String(at) : date.toLocaleString(undefined, REFRESHED);
}

/**
 * "Models last refreshed" for a provider whose member is `refreshedAt`:
 * nothing for `none` (no live catalog to refresh), "Not yet" for `never`, the
 * time for `refreshed`. A writable reader gets `actions.refreshModels` under
 * the row ("Refresh models"): the page runs the merge through the thing's own
 * method, `actions.pending` holding the row while it runs and
 * `actions.error` drawing the refusal beneath it.
 */
export function ModelsRefreshedRow({
	refreshedAt,
	actions,
}: {
	readonly refreshedAt: ModelsRefreshedAt;
	readonly actions?: {
		readonly pending: boolean;
		readonly error: string | undefined;
		readonly run: () => void;
	};
}) {
	const { t } = useMessages(messages);
	if (refreshedAt.kind === "none") return null;
	return (
		<>
			<ValueRow
				data={{ "data-nan-models-refreshed": refreshedAt.kind === "never" ? "never" : String(refreshedAt.at) }}
				label={t("modelsRefreshedLabel")}
				value={
					refreshedAt.kind === "never"
						? t("modelsNotRefreshedYet")
						: t("modelsRefreshedAt", readableAt(refreshedAt.at))
				}
			/>
			{actions === undefined ? null : (
				<>
					<ActionRow
						data={{ "data-nan-models-refresh": "" }}
						disabled={actions.pending}
						label={t("modelsRefresh")}
						onChoose={actions.run}
					/>
					<ErrorLine text={actions.error} />
				</>
			)}
		</>
	);
}

/**
 * The `refreshModels` action's own state, kept apart from the usage Refresh: a
 * models refresh in flight leaves the card's button alone, and its refusal
 * draws under the row it belongs to.
 */
export function useModelsRefresh(held: ThingSettingsProps<typeof NanModels>["held"]) {
	const action = useAction(held);
	const refresh = held.can.manage?.refreshModels;
	return {
		action,
		actions:
			refresh === undefined
				? undefined
				: {
						pending: action.pending,
						error: action.error,
						run: () => {
							void action.run((ctx) => refresh({}, ctx));
						},
					},
	};
}
