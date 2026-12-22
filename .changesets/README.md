# Changesets (lightweight)

One markdown fragment per PR that changes code. The version is NEVER bumped
in a PR; `npm run release` consumes all pending fragments, stamps
`CHANGELOG.md` and moves `package.json` per the AGENTS.md version policy
(PATCH by default; MAJOR/MINOR only with a Pi Roam realignment via
`--pi-align` after the re-verification gate, `--breaking`, or `--auto`, which
infers the bump from the fragment types: any `breaking` → MAJOR, else any
`feature` → MINOR, else PATCH — explicit flags always win over the
inference). `plugin.json` carries the same version: `release` moves both.

Create one:

    npm run changeset -- --type fix --issue 123 --text "One sentence for the changelog."

Types: feature, fix, perf, refactor, docs, breaking.

## When NOT to leave a fragment

A fragment exists for the released plugin: `contract.ts`, `server.ts`,
`worker.ts`, `plugin.ts`, `messages.ts`, `src/`, the shipped catalog
(`nan-catalog.generated.ts`), or the user-facing docs. Changes that never
reach the published plugin and change no runtime or catalog behaviour — CI
workflows, release tooling itself, editor config, journal/log ledger updates
— carry NO fragment and NO version bump; they are just commits on the current
line.
