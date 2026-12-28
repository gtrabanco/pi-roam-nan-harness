// The page suite's server setup (`// roam-test: server`): the test Pi starts
// its built-ins from a copy outside the plugin's folder, as `test/server.test.ts`
// does — the checkout's `node_modules` nests pi-roam's built-ins inside the
// plugin's directory, and a plugin build resolving its API imports through the
// nested copy refuses them as outside the plugin's root. Copies, never links —
// the built-ins' shared manifest lists them, and a link reads out of the root.

import { cp, mkdir, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

/** The built-ins copy the server starts from, made once per process. */
let copied: Promise<string> | undefined;
function builtInsRoot(): Promise<string> {
	copied ??= (async () => {
		const root = join(tmpdir(), `pi-roam-nan-builtins-${process.pid}`);
		await mkdir(root, { recursive: true });
		const from = join(ROOT, "node_modules", "@earendil-works", "pi-roam", "plugins");
		for (const name of await readdir(from)) {
			await cp(join(from, name), join(root, name), { recursive: true, dereference: true }).catch(() => undefined);
		}
		return root;
	})();
	return copied;
}

/** What the page suite's test server starts with: the copied built-in root. */
export async function server(): Promise<{ readonly options: { readonly builtIn: string } }> {
	return { options: { builtIn: await builtInsRoot() } };
}
