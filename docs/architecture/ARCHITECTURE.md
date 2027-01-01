# Architecture

> Written 2026-12-31 from the tree at HEAD 96b5a2c (post unit 13's engine swap
> onto `pi-provider-core@1.12.1` → the #21 bump moved the pin to exactly
> `1.12.2`, `src/` untouched). The workflow is architecture-agnostic — this
> records the pattern the code actually carries, never imposes one.

## Pattern

**Plugin facets over a shared core, with the request engine outsourced to an
upstream package.** The package itself is a Pi Roam plugin whose assembly
bundles three facets — `worker`, `server`, `web` — over a plain-DATA contract
surface, with the defensive request chain (payload sanitizer, stream guards,
overflow classifier, mid-conversation repair) coming from `pi-provider-core`
and this repo keeping only the NaN profile: catalog data, injected usage
values, media tools and the page surfaces.

Why: a Pi Roam provider plugin must expose one contract (`contract.ts`) to the
host while the three facets have different runtimes (Node worker, server
handlers, browser-shared pages). Keeping the facets thin and the shared parts
plain data (`contract.ts` carries no imports beyond `pi-provider-core` types)
is what makes the plugin's assembly split possible; the core-swap (unit 13)
deletes the whole hand-maintained defense chain from this repo and replaces it
with the upstream engine's.

## Modules / layers

| Module / layer | Responsibility | May depend on | Must NOT depend on |
|---|---|---|---|
| `contract.ts` (root) | plain-DATA provider contract surface shared by the host and every facet (the page tests build against it too) | `pi-provider-core` types (the core blueprint), nothing with side effects | any facet module, any runtime import (`import.meta.url`, dynamic `import()`) |
| `definition.ts` (root) | activates the NaN profile (`activateNanProfile()`) before any core env read; declares the kind, its ticks (`use`, `audio`, `refresh`, `widget`) and the plugin wiring | `src/nan-profile.ts`, `pi-provider-core/pi-roam` kit | `src/server/*`, `src/worker/*`, `src/web/*` |
| `worker.ts` / `src/worker/` (worker facet) | tool surfaces: `usage` tool (with the 30 s restored read options), audio tools (`transcribe`, `speak`), the usage prompt section; role ticks gate them | `src/` core, `pi-provider-core/pi-roam` kit, `src/` data | `src/web/*`, `src/server/*` internals |
| `server.ts` / `src/server/` (server facet) | server handlers: sign-in, credentials (`authorize`/`adoptCredential`, Secrets-backed), usage read (`withSecret` + zeroized bytes), models refresh, audio | `src/` core, `pi-provider-core` usage/base-url surface | `src/web/*`, `src/worker/*` internals |
| `src/web/` (web facet) | pages: usage card + rail widget + programmatic chip (`/nan-usage` opens it page-side, zero model rounds), inline media renderers, tool cards, answer foot, models-refreshed row | `contract.ts` data, `@earendil-works/pi-roam/v1` web APIs | `src/server/*`, `src/worker/*`, any direct key access (the key never leaves the server) |
| `src/` core (profile + data) | the NaN profile (`nan-profile.ts`, `nan-engine.ts` engine seams), the generated catalog (`nan-catalog.generated.ts` + `nan-catalog-overrides.ts`), images data, dedicated endpoints, usage data, `fetch-models.ts` | `pi-provider-core` root (the engine), no facet internals | facet internals; the core never imports a facet |
| `pi-provider-core` (upstream engine) | the defensive request chain, base-url validation, attribution, usage fetch surface, image generation shared code — consumed via exact pin + `chord.external` | — | this repo's concern (data-only consumer) |

Dependency direction (the assembly's build order): `contract.ts` ← facets ←
`src/` core ← `pi-provider-core`. No facet imports another facet.

## Dependency rules (invariants)

- **Facet isolation** — the three facets (`src/server`, `src/worker`, `src/web`)
  never import each other; shared shape lives in `contract.ts` (plain data) and
  shared logic in `src/` core. Recorded prose-only (the `plugin facets` row in
  `docs/workflow/BOUNDARY_ENFORCEMENT.md`, 2026-12-24) until a lint-boundary
  mechanism materializes it — guidance: what the row asserts is a review rule
  now, not a machine gate.
- **Plugin-script constraint (C2/C6)** — a plugin script refuses
  `import.meta.url`/dynamic `import()`, so the bundle declares
  `chord.external: ["pi-provider-core", "typebox"]` and the engine loads from
  `node_modules` at runtime instead; `contract.ts` stays a pure-data surface
  that page tests build against.
- **Key hygiene** — the NaN API key never leaves the server facet: usage reads
  use `withSecret` + `bytes.fill(0)` (`src/server/usage.ts`); the worker gives
  the key to one request at a time; the web facet gets figure rows, never keys.
- **Upstream engine parity** — the engine pin is exact (`pi-provider-core`
  `1.12.2`, `typebox` `1.3.27`) and every harness-imported core name must
  resolve from the same barrel at a new pin before a bump lands (the AC2 probe
  class of the pin-bump units: unit 13's import census, unit 21's tarball
  dist probe).
- **Identity stays local** — `profile.packageName` (`gtrabanco/
  pi-roam-nan-harness`) is the only identity input: the attribution header
  answers this package's name with the consumed core's version (the parity
  test in `test/nan-engine-seams.test.ts`).

For long-lived constraints that survive beyond dependency direction, the
companion `docs/architecture/ARCHITECTURAL_INVARIANTS.md` records one
checkable rule, its repository evidence, and the authority required to change
it.
