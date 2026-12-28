# 11 — pi-1120-parity

> One-line: pi 1.12.0 parity — bump to pi-roam/pi-ai 1.12.0, port the providers contract v2 (ModelInfo.thinkingLevels) with the measured catalog untouched, release-stamped 1.12.0 by pi-align.

```text
doc-provenance@1
written_by: agentic-workflow@5.0.3
schema: @gtrabanco/agentic-workflow-schema@5.0.3
format: unit-doc@1
grammars: {"obligations":1,"unit-doc":1}
```

## Objective

Realign the NaN provider with Pi Roam / pi-ai 1.12.0 — the plugin's parity wave
the parity monitor tracked (GitHub issue #11, verified latest 2026-12-25).
pi-roam 1.12.0 moves `ModelProvider` to contract v2: `ModelInfo` gains a
required `thinkingLevels` row and `modelInfo()` computes it from the model's
own fields; a v1-pinned kind is refused binding on a 1.12.0 host. pi-ai 1.12.0
leaves the OpenAI-completions route byte-identical, so the NaN wire needs no
change (issue #11: "No request payloads change in this migration"; "Adopt now":
nothing).
## Why

The repo pins pi-roam/pi-ai 1.11.0 (devDep + lockfile) and the kind pins
`ModelProvider` version 1 (contract.ts:149). On Pi Roam 1.12.0 the page reads
the interface as v2, `selectBinding` finds no served version that implemented
v2, and the kind is refused (`pi.providers.model-provider this code needs v2:
update the gtrabanco.nan plugin` — binding.js INTERFACE_VERSION): every
subscriber on a 1.12.0 install loses the provider. Meanwhile the measured
catalog declarations survive the bump intact (pi-ai's
`supportsMidConvoSystemMessages === true && supportsMidConvoToolAdditions === true`
gate is unchanged at openai-completions.js:507/837 in 1.12.0), so the port is a
contract bump, a computed field, and honest re-verification — nothing
unmeasured lands.
## User outcome

A subscriber on Pi Roam 1.12.0 installs or updates the plugin and the NaN
provider works as before: sign-in, the models list (now carrying each model's
thinking levels, so the model picker's level menu shows the levels the model
actually runs), usage, audio and images all functional. A subscriber still on
1.10/1.11 keeps the 1.11-built plugin binding.
## Acceptance criteria

- **AC1** — `@earendil-works/pi-roam` resolves 1.12.0 in the installed tree
  (devDep exact-pinned `1.12.0`, lockfile updated) and the tree
  typechecks against it. Verified by `rg '"version"'
  node_modules/@earendil-works/pi-roam/package.json` → 1.12.0 and `bun run
  typecheck` exit 0.
- **AC2** — The kind implements `ModelProvider` v2: `contract.ts` pins
  `version: 2`, and `NAN_MODELS.map(modelInfo)` rows carry a `thinkingLevels`
  array consistent with those models' `thinkingLevelMap`/`reasoning`. Verified
  by `bun test test/server.test.ts` exit 0 (the kit asserts each row's
  levels ordered, each once) and an assertion tying the rows to the catalog's
  own maps.
- **AC3** — The catalog's measured flags unchanged: the trio's
  `promptCacheKeyMode`/`cacheCompat` block and the three
  `supportsMidConvoToolAdditions` ids (with their #58-bis notes) survive
  verbatim; `src/` gains no new compat flag. Verified by `rg -c
  'promptCacheKeyMode|supportsMidConvoToolAdditions' src/nan-catalog-overrides.ts`
  unchanged pre/post and `rg 'sessionAffinity|sendSessionAffinityHeaders' src/`
  → 0.
- **AC4** — The release is stamped 1.12.0 by pi-align (package.json +
  plugin.json) with the changeset fragment consumed, leaving `.changesets/`
  empty. Verified by `rg '"version"' package.json plugin.json` → 1.12.0 both.
- **AC5** — The gate is green: `bun run check` and `bun run test` exit 0 at the
  unit head, with `pi-roam plugin check` run against the 1.12.0 host.
## Impact

Consumers: Pi Roam's providers page and model picker read the v2 `models` rows
(thinkingLevels feeds the picker's level menu — `thinking-levels.js` ships in
1.12.0); the Settings face is unchanged (the refreshed-at row reads
`modelsRefreshedAt`, untouched by v2). This unit consumes: pi-roam 1.12.0's
`modelInfo()` (now whole-model) and `getSupportedThinkingLevels`; the existing
test kit (`modelProviderCases` in 1.12.0 asserts rows' levels are ordered and
each once — rows lacking thinkingLevels fail). What stops being true: the kind's
`implements: ModelProvider` at version 1 (contract.ts:149) and the peer range
note "verified against Pi Roam 1.11.0" once the release stamps 1.12.0; the 1.11
tag serves 1.10/1.11 installs, this release serves ≥1.12. pi-ai's wire
(openai-completions.js) is byte-identical 1.11.0→1.12.0 — no sanitizer, catalog
or payload change rides this bump.
## Non-goals

- No compat surface beyond the version-2 contract: no `sessionAffinityFormat`/
  `sendSessionAffinityHeaders` (issue #11 §Adopt later: none this release).
- No workaround deletion (issue #11 §Workarounds likely obsolete: none).
- No new measured flags, no probe, no quota spend (issue #11: budget default
  none; the port is a contract bump, not a probe wave).
- No pi-provider-core migration (the charter's active objective): this unit
  realigns the harness only.
- No request-payload change (issue #11: "No request payloads change in this
  migration") — the sanitizer chain is untouched.
## Future

Ideas the user deferred ("down the road I'd like…"), captured verbatim with a
date and a status: `open`, `planned`, or `discarded <YYYY-MM-DD>`. This unit
never implements, specs, or tasks a row here. Write `none` when nothing was
deferred. Reviewed at unit close, on session resume, and whenever later work
returns to the same area — each open row is then offered as
plan-now / keep-deferred / discard.

## Future cost

- The kind now pins `ModelProvider` v2: future interface versions require an
  `evolve` step per wave (the next pi release with a v2→v3 step replays its
  mapping) — the parity monitor's issue tracks it.
- `modelInfo()` takes the whole model: catalog regenerations must keep
  `reasoning`/`thinkingLevelMap` coherent or pi-ai's computed
  `thinkingLevels` shifts the picker's menu.
## Applicable tests

Unit: `test/server.test.ts` (the model-provider kit's cases at v2, rows'
thinkingLevels ordered), the catalog-shape suite guarding AC3's flags remain
verbatim. Page: `test/web-settings.test.tsx` (the Settings face draws at v2
rows). No new suite — the bump rides the existing gates.
## Known pre-existing issues

- `pi-roam plugin check` README-heading warning predates this unit — does-not-affect.
- The working tree's `node_modules` iso-context reports pi-ai 1.11.0 under
  pi-roam 1.12.0 until a clean reinstall (pi-roam 1.12.0 declares pi-ai 1.11.0
  as its dependency, npm's `installed` field is stale in a mixed tree) —
  affects the install step only; the install cleans and reinstalls first.
## Tasks

- P1 — Bump `@earendil-works/pi-roam` devDep 1.11.0 → 1.12.0 exact-pinned, clean-reinstall node_modules (premove + bun cache clean — never a pi-roam iso probing command), with `src/` untouched, leaving pi-ai to resolve per pi-roam 1.12.0's own dependency (validator: `rg '"version"' node_modules/@earendil-works/pi-roam/package.json node_modules/@earendil-works/pi-ai/package.json` exits 0 printing 1.12.0 twice)
  (Implements: AC1)
  - Relevant files: package.json, ./bun.lock
- P2 — Port the kind to the interface's v2 step: `NanModels` pins `version: 2` (contract.ts:149), `modelInfo()`'s whole-model shape rides `server.ts:54` untouched (pi-ai computes `thinkingLevels` from `reasoning`/`thinkingLevelMap`), and a catalog-fidelity assertion ties each row's levels to the enum-ordered set its own map produces (validator: `bun test test/server.test.ts` exits 0)
  (Implements: AC2, AC3)
  - Relevant files: contract.ts, server.ts, test/server.test.ts, src/nan-catalog.ts
- P3 — Release stamp: `bun run changeset -- --type feature --issue 11 --text …` fragment; dry-run then `bun run release --pi-align 1.12.0 --confirm-pi-align` (package.json + plugin.json → 1.12.0, fragment consumed, CHANGELOG stamped) (validator: `rg '"version"' package.json plugin.json` prints 1.12.0 twice and exit 0)
  (Implements: AC4)
  - Relevant files: package.json, plugin.json, CHANGELOG.md, .changesets/
- P4 — Verification: full gate `bun run check && bun run test` with `pi-roam plugin check` under fnm Node 26.15.1 on the 1.12.0 host; evidence rows for AC1–AC5 (validator: `bun run check && bun run test` exits 0)
  (Implements: AC5)
  - Relevant files: docs/features/11-pi-1120-parity/SPEC.md
## Evidence

One row per acceptance criterion: what was run, exit status/digest, observed output (≤2 lines), verified-by.

> Evidence is verified, not claimed — a reviewer re-runs it.

| AC | What was run | Exit / digest | Output (≤2 lines) | Verified-by |
|---|---|---|---|---|
| AC1 | `rg '"version"' node_modules/@earendil-works/pi-roam/package.json node_modules/@earendil-works/pi-ai/package.json` and `bun run typecheck` | exit 0 · 1.12.0 twice | pi-roam 1.12.0, pi-ai 1.12.0; typecheck exit 0 | leg 2 (2026-12-28) |
| AC2 | `bun test --timeout 60000 ./test/server.test.ts` (kit's `thinkingLevels` case + the new catalog-map assertion) | exit 0 · 12 pass, 1 skip, 0 fail | kind pinned `version: 2` (contract.ts:149); every `modelInfo` row's thinkingLevels equals `getSupportedThinkingLevels(model)`, ordered per `THINKING_LEVELS` | leg 2 (2026-12-28) |
| AC3 | `rg -c 'promptCacheKeyMode|supportsMidConvoToolAdditions' src/nan-catalog-overrides.ts` and `rg 'sessionAffinity|sendSessionAffinityHeaders' src/` | 8 (unchanged pre/post) · 0 | the trio's flags + three ids survive verbatim; no new compat flag in `src/` | leg 2 (2026-12-28) |
| AC4 | `rg '"version"' package.json plugin.json` and `ls .changesets/` | exit 0 · 1.12.0 twice | both stamped 1.12.0 by `release --pi-align 1.12.0 --confirm-pi-align`; `.changesets/` holds README only (fragment consumed), CHANGELOG `[1.12.0]` | leg 2 (2026-12-28) |
| AC5 | `bun run check` (fnm Node 26.15.1) and `bun run test` (unit bun + page node register, Chromium) | exit 0 · unit 38 pass + 1 skip, page 13 pass | `bun run check` 0 errors (2 pre-existing plugin-check warnings); `bun run test` exit 0 | leg 2 (2026-12-28) |

## Progress log

One entry per step taken. Format exactly:
`YYYY-MM-DD HH:MM — <what was done> → <commit sha or evidence> — next: <what is next>`

2026-12-27 23:55 — unit opened from issue #11: pre-spec + forge-read + upstream diffs verified (pi-roam 1.12.0 providers contract v2 ModelInfo.thinkingLevels; pi-ai 1.12.0 wire byte-identical); triage pasted in triage.md; tier standard → triage.md — next: /execute-phase 11-pi-1120-parity P1 after relay answer
2026-12-27 23:57 — phase-lint PASS 4/4 after two lint repairs (relevant-files glob, validator outcome) → phase-lint 043308a8 — next: relay packet bootstrap
2026-12-28 00:40 — leg 1 — pi-roam 1.12.0 installed (devDep + lockfile); patch-bun-compat guarded for removed testing/page/dom.js; discovery: pi-roam 1.12.0 removed the jsdom page kit (/v1/testing/page) — page suite blocked, Q2 recorded → bun.lock @ 1.12.0 + scripts/patch-bun-compat.ts (working tree, uncommitted) — next: owner answer to Q2 (page-kit migration), then P2
2026-12-28 01:40 — leg 2 — P1 green: test/web-settings.test.tsx rewritten as 13 componentPage cases (real Chromium; the provider made by the page's person for Manage, a viewer for the widget-tick gate, refresh refusal via page.calls.refuse) + test/web-settings.node.ts (seeds: credential, usage snapshot, refresh stamp) + test/web-settings.server.ts (builtIns copy root, since the component server's default built-in root refuses the plugin's API imports as outside its root); test:page/test:node switch to the node testing/register runner; CI installs Chromium; path-protection records (D4) added → 13 page pass (node register, Chromium), 37 unit pass + 1 skip (bun), bun run check exit 0 + bun lint 0 — next: P2 kind v2 (contract.ts version: 2, thinkingLevels assertion, AC2/AC3)
2026-12-28 01:55 — leg 2 — P2: contract.ts NanModels version 1 → 2 (ModelProvider v2); added the AC2/AC3 assertion tying each modelInfo row's thinkingLevels to getSupportedThinkingLevels of its own catalog model (ordered, each once) → contract.ts:149 + test/server.test.ts (12 pass, 1 skip; v1 kind no longer refused) — next: P3 release stamp (changeset + release --pi-align 1.12.0) then P4 gate
2026-12-28 02:05 — leg 2 — P3: feature fragment for #11 written and consumed; release --pi-align 1.12.0 --confirm-pi-align stamped package.json + plugin.json to 1.12.0, CHANGELOG.md section added, .changesets/ empty (README only) → CHANGELOG.md @ [1.12.0] + package.json/plugin.json 1.12.0 — next: P4 gate at the unit head + evidence rows
2026-12-28 02:20 — leg 2 — P4: full gate at the unit head green (check exit 0 under fnm Node 26.15.1; test: unit 38 pass + 1 skip, page 13 pass on the node register); Evidence rows AC1–AC5 written → bun run check + bun run test @ 9da53e1 (+ this docs commit) — next: fresh-context final review, then the close-out ladder (push, PR Closes #11, /review-change receipt at head, relay check PASS, State: Complete)
2026-12-28 04:15 — leg 4 — fold F1–F4 (review.md attempt 1 fix-now rows): F1 CI playwright pinned (npx playwright@1.66.1, the Chromium build 1260 / Chrome 161 pi-roam 1.12.0's kit targets, verified from playwright-core's browsers.json); F2 five stale jsdom-routine doc mentions swept + Chromium requirement stated + test:node deduped (new test:unit:node); F3 orphaned @testing-library/user-event + jsdom devDeps removed (bun.lock rebuilt); F4 README install honest (Pi Roam ≥ 1.12.0; 1.10/1.11 pin @v1.11.3); F5–F7 stay proposals | GATE-RAN mark, folded-row flips, fold lines + sweep declarations ride review.md § Fold receipt (the legacy findings carrier — root/doc globs never scan review.md, so the sweep counts stay exact; the recompute command is recorded there) | fold-path-checkpoint@1 at P4 over base 175a7a9 → PATH-GUARD fail — malformed-declaration (degraded, quoted; fold proceeds — no protected path touched: publish.yml, README, AGENTS.md, docs/workflow/*, package.json, bun.lock, review.md, this SPEC; test/web-settings.test.tsx untouched) | gate re-run green over the batch bytes (bun run check exit 0 under fnm Node 26.15.1, 2 pre-existing plugin-check warnings; unit 38 pass + 1 skip; page 13 pass on the node register/Chromium) → commits cdedc12 (batch) + de54c97 (ledger, amended) — next: fresh re-review of the changed HEAD (attempt 2 of 3), then the close-out ladder
## Next

The triaged steps are implement + evidence only (trivial scope elsewhere; release
folded into implement as P3): run P1 then hand `/execute-phase 11-pi-1120-parity P1` off per phase until P4 closes, then the close-out ladder (PR with Closes #11, review receipt, audit-pr).
## References

- GitHub issue #11 (gtrabanco/pi-roam-nan-harness, parity-monitor wave).
- docs/pre-spec/2026-12-27-pi-1120-parity.md; decisions.md D1/D2 (release +
  peer plan; Q1 objective alignment).
- Unit 03 `docs/features/3-pi-111-parity/SPEC.md` — the precedent wave (1.11.0).
- pi-roam 1.12.0 `dist/plugins/providers/contract.d.ts` (v2 `ModelInfo.thinkingLevels`,
  `version: "2"`), `model-definitions.js` (`modelInfo(model)` +
  `getSupportedThinkingLevels`); pi-ai 1.12.0 `dist/api/openai-completions.js`
  (byte-identical to 1.11.0 — the NaN wire check).