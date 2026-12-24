#!/usr/bin/env bun
/**
 * local-gate.ts — the verification gate as one script (issue #954, 9-B).
 *
 * Invoked bare, it runs the project's declared gate (AGENTS.md §Commands):
 *   bun run check && bun run test
 *
 * Invoked with `--json <path>`, it additionally writes the
 * `local-gate-result@1` handshake document the merge gate reads
 * (`runner gate-receipt run` is the producer that consumes it).
 *
 * One step per chained gate command; exits with the gate's own exit code and
 * short-circuits at the first failing step. Each step captures bounded
 * stdout/stderr tails and its measured duration, and the test step's count is
 * visible in its tail — a step whose count drops is a defect even when its
 * exit is 0 (the gate integrity floor: no masking of truncation).
 */

import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const steps: Array<{ id: string; command: string }> = [
	{ id: "check", command: "bun run check" },
	{ id: "test", command: "bun run test" },
];

const usage = "usage: bun scripts/local-gate.ts [--json <path>]";
const jsonIdx = process.argv.indexOf("--json");
if (process.argv.includes("--help") || process.argv.includes("-h")) {
	console.log(usage);
	process.exit(0);
}
const jsonPath = jsonIdx >= 0 ? process.argv[jsonIdx + 1] : undefined;
if (jsonPath === undefined || jsonPath === "") {
	if (jsonIdx >= 0) {
		console.error(usage);
		process.exit(2);
	}
}

const TAIL = 4000;
const tail = (s: string): string =>
	s.length <= TAIL ? s : `…${s.slice(s.length - TAIL)}`;

const startedAt = Date.now();
const rows: Array<{
	id: string;
	status: "passed" | "failed" | "skipped";
	exit_code: number;
	duration_ms: number;
	stdout_tail: string;
	stderr_tail: string;
}> = [];

let failed = false;
for (const step of steps) {
	if (failed) {
		rows.push({ id: step.id, status: "skipped", exit_code: 0, duration_ms: 0, stdout_tail: "", stderr_tail: "" });
		continue;
	}
	const t0 = Date.now();
	const proc = spawnSync("bash", ["-c", step.command], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
	const durationMs = Date.now() - t0;
	const code = proc.status ?? (proc.error ? 1 : 0);
	failed = code !== 0;
	rows.push({
		id: step.id,
		status: failed ? "failed" : "passed",
		exit_code: code,
		duration_ms: durationMs,
		stdout_tail: tail(proc.stdout ?? ""),
		stderr_tail: tail(proc.stderr ?? ""),
	});
	if (failed) {
		process.stderr.write(`local-gate: step ${step.id} failed (exit ${code})\n${proc.stderr ?? ""}`);
	}
}

const document = {
	schema: "local-gate-result@1",
	gate: "bun run check && bun run test",
	started_at: new Date(startedAt).toISOString(),
	duration_ms: Date.now() - startedAt,
	verdict: failed ? "fail" : "pass",
	steps: rows,
};

if (jsonPath) {
	writeFileSync(resolve(jsonPath), `${JSON.stringify(document, null, "\t")}\n`);
}
console.log(`local-gate: ${document.verdict} (${document.duration_ms} ms, ${rows.filter((r) => r.status === "passed").length}/${steps.length} steps passed)`);
process.exit(failed ? 1 : 0);
