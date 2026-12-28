// Bun-compat patches on the installed Pi Roam (`postinstall`): the runtime gaps Bun has that pi-roam's code needs,
// repaired in place after every `bun install` (bun rewrites `node_modules` each install):
//
// 1. `node:module.findPackageJSON` — Bun ≤1.5 doesn't ship it (oven-sh/bun#23898); pi-roam-code.js uses it to find its
//    own package. The patch inlines the filesystem walk Node implements.
// 2. `node:module.registerHooks` — Bun has no module customization hooks and needs none: its loader compiles TS/TSX
//    natively. The patch guards the test registers' hook installs off, so Node keeps its hooks and Bun skips them.
//
// Run by `bun install`'s postinstall (`bun run patch:bun-compat`); idempotent — each patch applies once.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const root = join(require.resolve("@earendil-works/pi-roam/package.json"), "..", "dist");

const read = (path: string): string => readFileSync(path, "utf8");
const write = (path: string, source: string): void => writeFileSync(path, source);
const patched: string[] = [];

/** 1 — `findPackageJSON` inlined into pi-roam's own module (its only use in the shipped code). */
const piRoamCode = join(root, "src", "pi-roam-code.js");
if (read(piRoamCode).includes('import { findPackageJSON } from "node:module";')) {
	const original = read(piRoamCode);
	const walk = `
// findPackageJSON: Bun (<=1.5) lacks node:module's (oven-sh/bun#23898); this walk answers as Node's does.
function findPackageJSON(specifier, base) {
	const spec = specifier instanceof URL ? specifier.href : String(specifier);
	let from;
	if (spec.startsWith("file:")) from = fileURLToPath(spec);
	else if (spec.startsWith("/")) from = spec;
	else {
		try {
			const resolved = import.meta.resolve(spec, base ?? import.meta.url);
			if (typeof resolved !== "string" || !resolved.startsWith("file:")) return undefined;
			from = fileURLToPath(resolved);
		} catch {
			return undefined;
		}
	}	let dir = resolve(dirname(from));
	for (;;) {
		const candidate = join(dir, "package.json");
		if (existsSync(candidate)) return candidate;
		const parent = dirname(dir);
		if (parent === dir) return undefined;
		dir = parent;
	}
}`;
	// The walk needs `existsSync` and `resolve` beside the module's own imports: imports go at the top (bun's
	// compiler choked on imports placed after the function that uses them — CI, bun 1.5.0).
	write(
		piRoamCode,
		original
			// Imports first: bun (1.5.0) does not hoist imports placed after the code that uses them.
			.replace(
				'import { readFileSync, realpathSync } from "node:fs";',
				'import { existsSync, readFileSync, realpathSync } from "node:fs";',
			)
			.replace(
				'import { dirname, join } from "node:path";',
				'import { dirname, join, resolve } from "node:path";\nimport { fileURLToPath } from "node:url";',
			)
			.replace(`import { findPackageJSON } from "node:module";`, walk),
	);
	patched.push("pi-roam-code.js: findPackageJSON walk");
}

/**
 * 2 — the test registers' `registerHooks` guarded off under Bun (`node --import …/testing/register` aims at Node's
 * loader; Bun's loads TS natively, and the page register's `dom.ts` hook handles `.tsx` the same way).
 */
const register = join(root, "src", "api", "v1", "testing-register.js");
let source = read(register);
if (!source.includes("typeof registerHooks")) {
	write(
		register,
		source
			.replace(
				'import { registerHooks, stripTypeScriptTypes } from "node:module";',
				'import * as __nodeModule from "node:module";\nconst registerHooks = __nodeModule.registerHooks;\nconst stripTypeScriptTypes = __nodeModule.stripTypeScriptTypes;',
			)
			.replace("registerHooks({", 'if (typeof registerHooks === "function") registerHooks({'),
	);
	patched.push("testing-register.js: registerHooks guarded");
}

// pi-roam 1.12.0 dropped the jsdom page kit this guarded (`testing/page/dom.js`); newer trees ship no such file.
const dom = join(root, "src", "api", "v1", "testing", "page", "dom.js");
if (existsSync(dom)) {
	source = read(dom);
	if (!source.includes("typeof registerHooks")) {
		write(
			dom,
			source
				.replace(
					'import { registerHooks } from "node:module";',
					'import * as __nodeModule from "node:module";\nconst registerHooks = __nodeModule.registerHooks;',
				)
				.replace("registerHooks({", 'if (typeof registerHooks === "function") registerHooks({'),
		);
		patched.push("testing/page/dom.js: registerHooks guarded");
	}
}

console.log(patched.length > 0 ? `bun-compat patched: ${patched.join("; ")}` : "bun-compat: already patched");
