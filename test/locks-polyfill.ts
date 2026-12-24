// Bun (≤1.5) lacks the Web Locks API (`navigator.locks`): pi-roam's secrets server awaits it. One polyfill covers the
// uses the server makes — `request(name, { mode, ifAvailable }, callback)` in-process, shared and exclusive modes,
// queued grants — so the plugin's tests run under Bun. A preload (`bunfig.toml`'s `[test] preload`) applies it.
//
// The page tests publish a jsdom window's `navigator` over the runtime's (pi-roam's window stand-in), so the polyfill
// follows swaps: `globalThis`'s `navigator` is only ever read through here, and each read adds `locks` to the answer.

/** The one manager: its grants span the process (a browser's span the origin). */
const manager = (() => {
	/** The locks held now, by name (a name holds one exclusive grant or any number of shared ones). */
	const held = new Map<string, { readonly mode: string; count: number }>();
	/** Grants waiting for a name to free, in order. */
	const queue: Array<() => void> = [];

	const wake = (): void => {
		const tryGrant = queue.shift();
		if (tryGrant !== undefined) tryGrant();
		// One grant per waking: the next waits for its own event-loop turn (a browser's order is its own alike).
	};

	const release = (name: string): void => {
		const now = held.get(name);
		if (now !== undefined) {
			const count = now.count - 1;
			if (count <= 0) held.delete(name);
			else held.set(name, { mode: now.mode, count });
		}
		wake();
	};

	const request = (
		name: string,
		options: {
			mode?: "shared" | "exclusive";
			ifAvailable?: boolean;
			signal?: AbortSignal;
		},
		granted: (lock: { readonly name: string; readonly mode: string } | null) => unknown,
	): Promise<unknown> => {
		const mode = options?.mode ?? "exclusive";
		const take = (): boolean => {
			const now = held.get(name);
			if (now === undefined) {
				held.set(name, { mode, count: 1 });
				return true;
			}
			if (mode === "shared" && now.mode === "shared") {
				held.set(name, { mode, count: now.count + 1 });
				return true;
			}
			return false;
		};
		const settleWith = (lock: { readonly name: string; readonly mode: string } | null): Promise<unknown> =>
			Promise.resolve()
				.then(() => granted(lock))
				.finally(() => {
					if (lock !== null) release(name);
				});
		if (take()) return settleWith({ name, mode });
		if (options?.ifAvailable) return settleWith(null);
		return new Promise<unknown>((resolve) => {
			const tryGrant = (): void => {
				if (take()) settleWith({ name, mode }).then(resolve, resolve);
				else queue.push(tryGrant);
			};
			queue.push(tryGrant);
		});
	};

	const query = (): Promise<unknown> =>
		Promise.resolve({
			held: [...held].flatMap(([name, { mode, count }]) =>
				Array.from({ length: count }, () => ({ name, mode, clientId: "" })),
			),
			waiting: queue.map(() => ({ name: "", mode: "exclusive", clientId: "" })),
			pending: [],
		});

	return { request, query };
})();

/** `locks` as a page's `navigator` carries it (only the members the tests' code touches). */
const locks = { request: manager.request, query: manager.query };

/** Adds `locks` to whatever answers as `navigator` now (with one, the answer itself: undisturbed). */
const withLocks = (nav: unknown): unknown => {
	if (nav !== null && typeof nav === "object" && !("locks" in nav)) {
		try {
			Object.defineProperty(nav, "locks", { configurable: true, value: locks });
		} catch {
			// A frozen navigator: none better in reach (none the tests meet is frozen).
		}
	}
	return nav;
};

const globalObject = globalThis as unknown as Record<string, unknown>;

// Every `navigator` read after a swap (pi-roam's window stand-in defines its own getter on `globalThis`) answers a
// `navigator` carrying `locks` (the runtime's navigator here before any window: the getter, read now, covers it).
const defineProperty = Object.defineProperty;
const wrapNavigator = (target: unknown, key: string | symbol, descriptor: PropertyDescriptor): PropertyDescriptor =>
	target === globalObject && key === "navigator" && typeof descriptor.get === "function"
		? {
				...descriptor,
				get(this: unknown) {
					return withLocks(descriptor.get!.call(this));
				},
			}
		: descriptor;
Object.defineProperty = ((target: unknown, key: string | symbol, descriptor: PropertyDescriptor) =>
	defineProperty(target, key, wrapNavigator(target, key, descriptor))) as typeof Object.defineProperty;
// The getter standing at the process's start (Bun's own `navigator`): one wrap covers it too.
withLocks(globalObject.navigator);
