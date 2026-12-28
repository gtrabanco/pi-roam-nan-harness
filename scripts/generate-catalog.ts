// Regenerate `src/nan-catalog.generated.ts` from `src/nan-catalog-overrides.ts`
// through pi-provider-core's catalog tooling (unit 13, P3): deriveTwins copies
// each `/v1/responses` twin's capability fields from its base, applyOverrides
// folds the table over the previous snapshot, validateCatalog answers the
// whole verdict before a byte is written. The emitted module keeps the shipped
// TypeScript literal shape and is Biome-normalized right after the write.
// Provenance notes are carried byte for byte; the meta block's catalog-wide
// notes list (ids removed before the table existed) rides forward verbatim.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
	applyOverrides,
	deriveTwins,
	validateCatalog,
	type CatalogOverride,
	type CatalogSnapshotEntry,
} from "pi-provider-core/pi-roam";
import { MANUAL_OVERRIDES, MODEL_DETAIL_NOTES, type ManualModelOverride } from "../src/nan-catalog-overrides.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SNAPSHOT = resolve(ROOT, "src/nan-catalog.generated.ts");
const SNAPSHOT_NAME = "NAN_GENERATED_MODELS";
const SOURCE = "src/nan-catalog-overrides.ts";

// The compat shape every NaN model carries (LiteLLM-confirmed).
const DEFAULT_COMPAT = { supportsDeveloperRole: false, supportsReasoningEffort: true, supportsUsageInStreaming: true, supportsFinishReason: true, maxTokensField: "max_tokens", supportsMidConvoSystemMessages: true } as const;

/** Cost stays 0 on every model: NaN bills a credit pool, not per-token USD. */
const ZERO_COST = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } as const;

// The fields every row declares (the validator's required list); optional
// fields (`api`, `twinBaseId`, `tools*`, `promptCache`) stay out.
const FIELDS = ["name", "reasoning", "input", "cost", "contextWindow", "maxTokens", "reasoningEffortValues", "thinkingLevelMap", "compat", "notes"] as const;

// The order an emitted row prints its fields in.
const EMIT_ORDER = ["id", ...FIELDS, "promptCache", "api", "twinBaseId", "toolsRequireEffortNone", "toolsNeverOnChat"] as const;

function compatOf(o: ManualModelOverride): Record<string, unknown> {
	const compat: Record<string, unknown> = { ...DEFAULT_COMPAT };
	if (o.maxTokensField !== undefined) compat.maxTokensField = o.maxTokensField;
	if (o.midConvoSystemMessages !== undefined) compat.supportsMidConvoSystemMessages = o.midConvoSystemMessages;
	if (o.midConvoToolAdditions !== undefined) compat.supportsMidConvoToolAdditions = o.midConvoToolAdditions;
	if (o.cacheControlFormat !== undefined) compat.cacheControlFormat = o.cacheControlFormat;
	if (o.supportsLongCacheRetention !== undefined) compat.supportsLongCacheRetention = o.supportsLongCacheRetention;
	if (o.promptCacheKeyMode !== undefined) compat.promptCacheKeyMode = o.promptCacheKeyMode;
	return compat;
}

// The shared notes every row opens with, read from the shipped snapshot.
const SHARED_NOTES = { compat: "", cost: "" };

function loadSharedNotes(rows: readonly CatalogSnapshotEntry[]): void {
	const notes = rows.find((row) => Array.isArray(row.notes) && (row.notes as string[]).length >= 2)?.notes as
		| string[]
		| undefined;
	if (!notes) throw new Error("the previous snapshot carries no notes");
	SHARED_NOTES.compat = notes[0];
	SHARED_NOTES.cost = notes[1];
}

// The flag fragments the override note splits onto their own notes.
const FLAG_NOTE_SPLIT = /(?= supportsMidConvoToolAdditions| promptCacheKeyMode)/;

// The notes one override emits, in the shipped order (flags first when the
// row carries no detail note).
function notesOf(id: string, override: ManualModelOverride): string[] {
	const segments = override.note.split(FLAG_NOTE_SPLIT);
	const detail = MODEL_DETAIL_NOTES[id];
	const flagSegments = segments.filter((segment) => segment.startsWith(" "));
	const bodySegments = segments.filter((segment) => !segment.startsWith(" "));
	const compat = [SHARED_NOTES.compat, SHARED_NOTES.cost];
	if (detail === undefined) return [...compat, ...flagSegments, ...bodySegments];
	return [...compat, `detail: "${id}" — ${detail}`, ...bodySegments, ...flagSegments];
}

/** One override block as the core's fold reads it (declared fields + compat + notes). */
function overrideBlock(id: string, o: ManualModelOverride): CatalogOverride {
	// The compat record, the cost pin and the notes are what the snapshot row
	// declares — a field left undefined is dropped so the fold sees only the row's shape.
	const block: Record<string, unknown> = {
		note: o.note,
		name: o.name,
		reasoning: o.reasoning,
		input: o.input ? [...o.input] : undefined,
		cost: { ...ZERO_COST },
		contextWindow: o.contextWindow,
		maxTokens: o.maxTokens,
		reasoningEffortValues: o.reasoningEffortValues ? [...o.reasoningEffortValues] : undefined,
		thinkingLevelMap: o.thinkingLevelMap ? { ...o.thinkingLevelMap } : undefined,
		compat: compatOf(o),
		notes: notesOf(id, o),
		api: o.api,
		twinBaseId: o.twinBaseId,
		toolsRequireEffortNone: o.toolsRequireEffortNone,
		toolsNeverOnChat: o.toolsNeverOnChat,
		promptCache: o.promptCache ? { ...o.promptCache } : undefined,
	};
	for (const key of Object.keys(block)) if (block[key] === undefined) delete block[key];
	return block as CatalogOverride;
}

// The twin base map the overrides table declares (each `/v1/responses` twin by base id).
function twinBases(): Record<string, string> {
	return Object.fromEntries(
		Object.entries(MANUAL_OVERRIDES).filter(([, o]) => o.twinBaseId !== undefined).map(([id, o]) => [id, o.twinBaseId!]),
	);
}

// Ids NaN retired from api.nan.builders. The fold base drops them so the
// snapshot drops them with it: applyOverrides only merges, it never deletes.
// `qwen3.6`: retired 2026-12-23, and a chat completion to that id answers
// HTTP 400 "has been retired" (live probe 2026-12-28); the docs point at
// qwen4-35b-a3b as its replacement. The live GET /v1/models read the same day
// drops it and keeps gemma4 and qwen4-35b-a3b.
const RETIRED_IDS = new Set(["qwen3.6"]);

// The fold base: the shipped rows plus the `note` the core's fold reads.
const foldBase = (rows: readonly CatalogSnapshotEntry[]): CatalogSnapshotEntry[] =>
	rows.map((row) => ({ ...row, note: (Array.isArray(row.notes) ? (row.notes as string[]) : []).join("\n") }));

// The previous snapshot, imported from the module that ships.
async function previousSnapshot(): Promise<CatalogSnapshotEntry[]> {
	const module = (await import(`${SNAPSHOT}?t=${Date.now()}`)) as { NAN_GENERATED_MODELS?: readonly CatalogSnapshotEntry[] };
	return [...(module.NAN_GENERATED_MODELS ?? [])];
}

// Quote a string as a one-line TS literal.
const quote = (value: string): string => JSON.stringify(value);

// Render one leaf value as TypeScript source.
function emitValue(value: unknown): string {
	if (typeof value === "string") return quote(value);
	if (typeof value === "number" || typeof value === "boolean" || value === null) return String(value);
	throw new Error(`unexpected catalog value ${JSON.stringify(value)}`);
}

const emitInlineRecord = (value: Record<string, unknown>): string =>
	`{ ${Object.entries(value).map(([key, inner]) => `${key}: ${emitValue(inner)}`).join(", ")} }`;

const emitInlineArray = (values: readonly unknown[]): string => `[${values.map(emitValue).join(", ")}]`;

// A row keeps the previous snapshot's order (new fields fall in after).
function orderedFields(row: CatalogSnapshotEntry, previous: CatalogSnapshotEntry | undefined): string[] {
	const keys = [...new Set([...Object.keys(previous ?? {}), ...EMIT_ORDER, ...Object.keys(row)])];
	return keys.filter((key) => row[key] !== undefined);
}

// The leaf shapes: inline arrays/records and block records.
const INLINE_ARRAYS = new Set(["input", "reasoningEffortValues"]);
const BLOCK_RECORDS = new Set(["cost", "thinkingLevelMap", "compat"]);

// Render one row in field order, indented for the emitted const.
function emitRow(row: CatalogSnapshotEntry, previous: CatalogSnapshotEntry | undefined): string {
	const lines: string[] = ["\t{"];
	for (const field of orderedFields(row, previous)) {
		const value = row[field];
		if (value === undefined) continue;
		if (field === "notes") {
			lines.push(`\t\tnotes: [`, ...(value as string[]).map((note) => `\t\t\t${quote(note)},`), "\t\t],");
		} else if (BLOCK_RECORDS.has(field)) {
			const entries = Object.entries(value as Record<string, unknown>).map(([k, v]) => `\t\t\t${k}: ${emitValue(v)},`);
			lines.push(`\t\t${field}: {`, ...entries, "\t\t},");
		} else if (INLINE_ARRAYS.has(field)) {
			lines.push(`\t\t${field}: ${emitInlineArray(value as unknown[])},`);
		} else if (field === "promptCache") {
			lines.push(`\t\t${field}: ${emitInlineRecord(value as Record<string, unknown>)},`);
		} else {
			lines.push(`\t\t${field}: ${emitValue(value)},`);
		}
	}
	lines.push("\t},");
	return lines.join("\n");
}

// The header lines the emitted file carries above the export.
function headerOf(rows: number): string {
	return [
		"// This file is auto-generated by scripts/generate-catalog.ts through the",
		"// pi-provider-core catalog tooling (deriveTwins + applyOverrides +",
		"// validateCatalog). Do not edit manually — run `bun run generate-catalog`.",
		"//",
		`// Source: ${SOURCE} (no network at build time), ${rows} rows`,
		"// Provenance: every contextWindow/maxTokens/input/reasoning value traces to",
		"// the override's note below. Nothing is invented; a model without a complete",
		"// declaration fails the build instead of being guessed. The runtime merge",
		"// (src/fetch-models.ts) applies the live GET /v1/models numbers on top.",
	].join("\n");
}

// The meta literal: the previous block's catalog-wide provenance notes list
// rides forward verbatim (it records ids removed before the table existed).
function metaOf(entries: readonly CatalogSnapshotEntry[], previousMeta: string): string {
	const models = entries.map((entry) => String(entry.id));
	const notes = previousMeta.slice(previousMeta.indexOf("notes: ["));
	return [
		"export const GENERATED_CATALOG_META = {",
		`\tsource: "${SOURCE}",`,
		`\tfetchedAt: "${new Date().toISOString()}",`,
		`\tmodelCount: ${models.length},`,
		"\tmodels: [",
		...models.map((id) => `\t\t"${id}",`),
		"\t],",
		notes,
	].join("\n");
}

// The meta block the previous snapshot shipped.
function previousMeta(): string {
	const source = readFileSync(SNAPSHOT, "utf8");
	const start = source.indexOf("export const GENERATED_CATALOG_META");
	return start < 0 ? "} as const;\n" : source.slice(start);
}

// The full emitted module: header, typed row array, meta literal.
function emitSource(rows: readonly CatalogSnapshotEntry[], previousById: Map<string, CatalogSnapshotEntry>, previousMetaText: string): string {
	const body = rows.map((row) => emitRow(row, previousById.get(row.id))).join("\n");
	return [
		headerOf(rows.length),
		"",
		'import type { GeneratedModelEntry } from "pi-provider-core";',
		"",
		`export const ${SNAPSHOT_NAME}: readonly GeneratedModelEntry[] = [`,
		body,
		"];",
		"",
		metaOf(rows, previousMetaText),
		"",
	].join("\n");
}

// validateCatalog reads one `note` string per row; the projection hands it the
// joined `notes` text and leaves the emitted row untouched.
function validate(rows: readonly CatalogSnapshotEntry[], table: Record<string, CatalogOverride>): void {
	const projected = rows.map((row) => ({ ...row, note: (Array.isArray(row.notes) ? (row.notes as string[]) : []).join("\n") }));
	const verdict = validateCatalog(projected, table, { fields: FIELDS });
	if (verdict.ok) return;
	throw new Error(`catalog will not validate — ${verdict.problems.map((p) => `${p.code}:${p.id ?? ""} ${p.detail}`).join("; ")}`);
}

async function main(): Promise<void> {
	const previous = await previousSnapshot();
	loadSharedNotes(previous);
	const bases = twinBases();
	const blocks = Object.fromEntries(Object.entries(MANUAL_OVERRIDES).map(([id, o]) => [id, overrideBlock(id, o)]));
	const table = deriveTwins(blocks as Record<string, CatalogOverride>, bases);
	// A twin keeps its own transport flags: the base's chat-route tool flags
	// do not ride the `/v1/responses` twin.
	for (const id of Object.keys(bases)) {
		delete table[id].toolsRequireEffortNone;
		delete table[id].toolsNeverOnChat;
	}
	const folded = applyOverrides(
		foldBase(previous.filter((row) => !RETIRED_IDS.has(String(row.id)))),
		table,
	).map(({ note: _note, ...row }) => row as CatalogSnapshotEntry);
	validate(folded, table);
	writeFileSync(SNAPSHOT, emitSource(folded, new Map(previous.map((row) => [row.id, row])), previousMeta()));
	// Formatter-normalized so an unchanged regeneration is byte-identical.
	spawnSync("bunx", ["biome", "format", "--write", SNAPSHOT], { stdio: "ignore" });
	const notes = folded.reduce((total, row) => total + ((row.notes as string[] | undefined)?.length ?? 0), 0);
	console.log(`generated ${SNAPSHOT_NAME}: ${folded.length} rows, ${notes} notes`);
}

await main();
