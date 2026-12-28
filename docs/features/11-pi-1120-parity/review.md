# review — 11-pi-1120-parity ( Relay leg 3 · fresh-context final review)

- Reviewed head: `175a7a9755a415743143a6713253518fe6240ba6` (base `e52370b` = branch point from `main`).
- Scope: the whole relay result against `charter.md` and `docs/features/11-pi-1120-parity/SPEC.md` (unit doc = the plan and the only acceptance source), per relay-runner's final review. Diff: 16 files, 560 insertions, 200 deletions.
- Topology: `review-topology@1` — tier null (the unit records no risk tier), mode isolated; applicable axes: review-code, review-security, review-verify, review-perf. Cycle 1 (attempt 1 of 3). Each axis pass ran in its own fresh isolated session; verify ran in this context.
- Workspace precondition: tree clean at review start, packet ignored via `.git/info/exclude`.
- Frozen acceptance: `doc-provenance@1` `schema: @gtrabanco/agentic-workflow-schema@5.0.3`, `format: unit-doc@1`; `unit-doc validate` → ok:true, no violations; charter names the SPEC by path — unaltered since triage.
- Skipped axes: review-design, review-a11y, review-brand, review-seo — the diff's UI footprint is only the rewritten page test file (the web facets themselves are untouched; the visible Settings face is unchanged and already covered by the page suite) and no public copy/design surface changed.

## Evidence reproduced (review-verify, ran in this context)

- `bun run check` exit 0 — tsc clean, biome "No problems in 52 files", `pi-roam plugin check .` no findings (2 pre-existing warnings) under fnm Node 26.15.1.
- `bun run test` exit 0 — unit 38 pass + 1 skip + 0 fail (7 files); page 13 pass + 0 fail via the node testing/register on real Chromium (the leg's new kit).
- AC1–AC5 re-derived independently: tree at pi-roam 1.12.0 + pi-ai 1.12.0 (rg on both package.json); `NanModels` pins `version: 2` (contract.ts:149) and the AC2/AC3 assertion ties every `modelInfo` row's `thinkingLevels` to `getSupportedThinkingLevels` of its own catalog model (ordered per `THINKING_LEVELS`, each once) — verbatim in test/server.test.ts:153-168; catalog flags unchanged (rg count 8, no sessionAffinity in src/); package.json + plugin.json both 1.12.0 with `.changesets/` holding README only.

## Findings (isolated axis passes, verified against the tree by this reviewer)

| # | Finding | Axis | Sev | Evidence | Suggested fix |
|---|---|---|---|---|---|
| 1 | `.github/workflows/publish.yml:63` runs `npx --yes playwright install chromium --with-deps` — an unpinned runtime fetch of the newest `playwright` release inside a workflow holding `contents: write` + `id-token: write` (trusted publishing); the repo pins every dependency in bun.lock, making this the only unpinned code source in the release path — **FOLDED (leg 4): pinned `npx --yes playwright@1.66.1` (the release whose Chromium build 1260 / Chrome 161 is the one pi-roam 1.12.0's kit targets; verified from playwright-core@1.66.1's browsers.json), CI comment records the bump-with-the-peer rule | review-security | High | publish.yml:63 | folded — `npx --yes playwright@1.66.1 install chromium --with-deps` (publish.yml:67) | folded: yes |
| 2 | The page suite moved off jsdom but the repo's own docs still declare the old routine: README.md:69 "bun test over test/*.test.ts[x]"; TEST_ECONOMY.md:24 "page suite is bun-only (jsdom)"; VERIFICATION_CRITERIA.md:23 "covers src/web/ under jsdom"; AGENTS.md:76,161 "(web facet under jsdom)"; README also omits the now-required Chromium, and `test:node` duplicates `test:page`'s command verbatim — **FOLDED (leg 4): all five mentions swept to the node-register/Chromium routine, README dev section now states the Chromium requirement, `test:node` deduped to `bun run test:unit:node && bun run test:page` (new `test:unit:node` script) | review-code | Medium | the five stale lines above; package.json:19-20 | folded — zero `jsdom` survivors in README/TEST_ECONOMY/VERIFICATION_CRITERIA/AGENTS/package.json/bun.lock | folded: yes |
| 3 | `@testing-library/user-event` and `jsdom` devDependencies are orphaned: the componentPage rewrite no longer imports either, pi-roam 1.12.0 dropped both as peers, nothing in the repo imports them (only docs/patch comments mention jsdom) — **FOLDED (leg 4): both devDeps removed from package.json, bun.lock rebuilt (60 lines shed) | review-code | Medium | package.json:32,34; rg for imports → only docs/comments | folded — `rg jsdom|user-event package.json bun.lock` empty | folded: yes |
| 4 | README.md:12 still says "From git (any machine with Pi Roam ≥ 1.10.0)" while the kind now pins `ModelProvider` v2, refused on 1.10/1.11 hosts (binding.js INTERFACE_MISMATCH); peer range ^1.10.0 stays for the N-1 window, but the v2 release serves ≥1.12 hosts only and no doc says 1.10/1.11 machines must pin tag `v1.11.3` (the recorded D2 route; main carries 1.11.3, its tag rides the release CI at publish time) — **FOLDED (leg 4): README install step states Pi Roam ≥ 1.12.0 and the `@v1.11.3` pin for 1.10/1.11 machines | review-code | Medium | README.md:12; contract.ts:149; package.json peerDependencies | folded — README.md:12 + the D2 pin note | folded: yes |
| 5 | `test/web-settings.server.ts:16` uses a PID-keyed temp dir, never removed (`mkdtemp` + cleanup would be tighter); same file:25 leaks the memoized built-ins copy across runs | review-perf | Low | test/web-settings.server.ts:16,25 | use `mkdtemp` (0700) and clean up once the suite finishes |
| 6 | `builtInsRoot()` in test/web-settings.server.ts:19-27 duplicates the helper in test/server.test.ts:45-55 verbatim | review-code | Low | the two blocks side by side | extract a shared test helper or record why sharing is impossible |
| 7 | The two ordering assertions at test/server.test.ts:165-167 check the same property (line 164 already pins the exact set); one suffices | review-code | Low | test/server.test.ts:163-168 | keep the `THINKING_LEVELS.filter` check, drop the `toSorted` tautology |

## Classified decisions (verified by this reviewer; classifier pass)

| # | Finding | Class | Route / decision |
|---|---|---|---|
| 1 | unpinned playwright in the publish workflow | fix-now | fold before merge — supply-chain exposure on the release path |
| 2 | stale jsdom-routine docs | fix-now | fold before merge — the sweep/refusal cascade the conventions require |
| 3 | orphaned jsdom/user-event devDeps | fix-now | fold before merge — the dependency law (justify every dep) |
| 4 | README ≥1.10.0 honesty | fix-now | fold before merge — the honesty law on the install surface |
| 5 | PID-keyed uncleaned temp dir | proposal | non-blocking advisory (test-only, multi-user-host tightness); revisit with the next page-suite change |
| 6 | duplicated builtInsRoot helper | proposal | non-blocking duplication note; consolidate opportunistically |
| 7 | redundant ordering assertion | proposal | non-blocking simplification note |

## Verdict

```text
review-mark@1 (review-change pass — cycle 1, applicable axes: code, security, verify, perf; design/a11y/brand/seo skipped: no changed user-facing surface)
reviewed: 175a7a9755a415743143a6713253518fe6240ba6
scopes: pi-roam/pi-ai 1.12.0 bump, ModelProvider v2 kind (thinkingLevels), 1.12.0 release stamp, componentPage page-suite rewrite, CI Chromium install, unit doc
attempt: 1 of 3
verdict: REVIEW-FAIL (attempt 1 / 3)
blockers: 4 fix-now (table #1-#4 above) — fold, then re-run /review-change on the changed HEAD (bounded at two further cycles)
manual-items: PR open with Closes #11 (not yet done — the closing leg's duty); `runner review-receipt emit --pr <N> --head 175a7a9…` only after a REVIEW-PASS at the PR's head; live-host Settings check on a Pi Roam 1.12.0 install
```

REVIEW-FAIL (4 fix-now, 3 proposals). The parity implementation itself is sound — both gates re-ran green independently in this context, and AC1–AC5 are evidenced at the reviewed head. The four fix-now findings are small, bounded repairs (one CI pin, five doc lines, two devDep removals, one README line) that must fold before the PR opens. Next: `/fold-findings` repairs all four, gate green, then re-run `/review-change` on the changed HEAD (attempt 2 of 3), then the close-out ladder (push, PR `Closes #11`, receipt, `relay check`, `State: Complete`).

## Fold receipt (relay leg 4 — fold of findings #1–#4, 2026-12-28)

- Repaired: #1 + #2 + #3 + #4 — all `fix-now` rows of attempt 1; #5 + #6 + #7 stay proposals (never fold targets).
- Batch: one homogeneous docs/config repair group (attempt 1's fix-now set; no protected path touched — `test/web-settings.test.tsx` untouched).
- Path checkpoint: `fold-path-checkpoint@1` — `PATH-GUARD fail — malformed-declaration` at P4, base `175a7a9755a415743143a6713253518fe6240ba6` (the unit is a legacy carrier: no `path-protection-plan@1` is declared; degraded verdict quoted, the fold proceeds; offenders: none).
- Commits: batch `cdedc121d04f303d97d4ee2bb47383711a6053cc` (`fix(review-11): fold F1-F4…`), ledger `9b57272d27e227e7868d143ce1d39432e9b3a2d5` (`docs(unit-11): fold F1-F4 recorded…`, amended once to carry the sweep declarations below).
- GATE-RAN | HEAD 5caa699 + cdedc121d04f303d97d4ee2bb47383711a6053cc (batch bytes staged) | tower-status; bun run check; bun run test:unit; bun run test:page | exit 0 · exit 0 · exit 0 · exit 0 (check: tsc clean, biome 52 files clean, 2 pre-existing plugin-check warnings; unit 38 pass + 1 skip; page 13 pass on the node register / real Chromium).

Fold lines:

- **F1** — CI playwright pinned · fold cdedc12 in `.github/workflows/publish.yml` — `npx --yes playwright@1.66.1 install chromium --with-deps`, the version whose Chromium (build 1260 / Chrome 161) is the one pi-roam 1.12.0's chromium-path kit targets (verified from playwright-core@1.66.1's browsers.json); `rg -n 'playwright@' .github/workflows/publish.yml` → 1.
- **F2** — stale jsdom-routine docs swept · fold cdedc12 in `README.md` · fold cdedc12 in `docs/workflow/TEST_ECONOMY.md` · fold cdedc12 in `docs/workflow/VERIFICATION_CRITERIA.md` · fold cdedc12 in `AGENTS.md` · fold cdedc12 in `package.json` — README's dev block states the Chromium requirement, `test:node` deduped (`bun run test:unit:node && bun run test:page`), VERIFICATION_CRITERIA + AGENTS reworded to the componentPage/Chromium routine.
- **F3** — orphaned devDeps removed · fold cdedc12 in `bun.lock` — `@testing-library/user-event` and `jsdom` dropped from package.json; `bun install` rebuilt the lockfile (60 lines shed).
- **F4** — README install honesty · fold cdedc12 in `README.md` — install step states Pi Roam ≥ 1.12.0 and directs 1.10/1.11 hosts to pin `@v1.11.3` (the recorded D2 route; the tag itself rides the release CI at publish time).

Sweep declarations (this file is the legacy findings carrier; root/doc globs never scan it, so the counts hold; recomputed by `promise-coherence docs/features/11-pi-1120-parity/SPEC.md docs/features/11-pi-1120-parity/review.md`):

- swept: /jsdom/i → expected 0 in *.md
- swept: /jsdom/i → expected 0 in docs/workflow/*.md
- swept: /expect\(await page/ → expected 0 in test/**
- swept: /Pi Roam ≥ 1\.10\.0/ → expected 1 in docs/features/11-pi-1120-parity/*.md

## review — changed head after fold (attempt 2, Relay leg 5 · fresh context)

- Reviewed head: `92ac0e55c8dc1d9b3f1d09f3e65620aa5fb51c89` (delta from attempt 1's head `175a7a9…`: fold batch `cdedc12` + fold ledger `92ac0e5`).
- Scope per the convergence cap: the corrections and changed evidence, carrying forward attempt 1's supported proposals (#5–#7, non-blocking) and the skipped-axis rationale (no changed user-facing surface). Attempt 1's fix-now rows #1–#4 re-tested directly on the tree.
- Workspace precondition: tree clean at review start, `git status --porcelain` empty.

## Corrections re-tested (attempt 2; this context re-ran everything)

- `bun run check` exit 0 under fnm Node 26.15.1 — tsc clean, biome "No problems in 52 files", `pi-roam plugin check .` exit 0 (the same 2 pre-existing warnings: package.json keywords / description).
- `bun run test` exit 0 — unit 38 pass + 1 skip (bun), page 13 pass + 0 fail on the node testing/register + real Chromium (the baton's /tmp scaffolding).
- New in the fold: `bun run test:unit:node` re-ran in this context — 38 pass + 1 skip on Node, exit 0 (the deduped `test:node` chain `test:unit:node && test:page` is sound).
- AC1–AC5 re-derived at HEAD: AC1 pi-roam + pi-ai both `"version": "1.12.0"` in node_modules, devDep exact-pinned; AC2 `contract.ts:149` `version: 2`, the catalog-tied `thinkingLevels` assertion verbatim at test/server.test.ts:153–168; AC3 `rg -c 'promptCacheKeyMode|supportsMidConvoToolAdditions' src/nan-catalog-overrides.ts` → 8 (unchanged), `rg 'sessionAffinity|sendSessionAffinityHeaders' src/` → 0 matches; AC4 package.json + plugin.json both 1.12.0, `.changesets/` holds README only; AC5 = the two green gate re-runs above.
- Fold rows re-tested: **F1** publish.yml:67 = `npx --yes playwright@1.66.1 install chromium --with-deps` (single playwright@ occurrence in the workflow, exact pin); **F2** `rg -i jsdom README.md AGENTS.md docs/workflow/*.md package.json` → 0 matches, README dev block now requires Chromium and `test:node` is deduped; **F3** `rg 'jsdom|user-event' package.json bun.lock` → 0 matches; **F4** README.md:12 states `Pi Roam ≥ 1.12.0` with the `@v1.11.3` pin + v2-contract explanation for 1.10/1.11 hosts.
- Sweep declarations recomputed: `rg -c 'Pi Roam ≥ 1\.10\.0'` → exactly the 1 expected hit (in this carrier); fenced `expect(await page` / jsdom globs → 0. `promise-coherence` verdict PASS carried from leg 4 (the reviewed bytes are unchanged since).

## Verdict (attempt 2)

```text
review-mark@1 (review-change re-review — cycle 2 after fold of #1–#4, applicable axes: code, security, verify, perf; design/a11y/brand/seo skipped: still no changed user-facing surface)
reviewed: 92ac0e55c8dc1d9b3f1d09f3e65620aa5fb51c89
scopes: fold batch cdedc12 re-tested row by row; AC1–AC5 re-derived; both gates + test:unit:node re-run
attempt: 2 of 3
verdict: REVIEW-PASS (attempt 2 / 3)
blockers: none
manual-items: push + PR open with Closes #11 (the closing leg's duty, next); `runner review-receipt emit --pr <N> --head 92ac0e5…` at the PR head; live-host Settings check on a Pi Roam 1.12.0 install
```

REVIEW-PASS at `92ac0e5` — no concrete, evidence-backed in-scope blocker remains: the four fix-now corrections verify on the tree, both gates re-ran green in this fresh context, and AC1–AC5 hold. Attempt 1's proposals #5–#7 stay non-blocking advisories; the pre-existing reader frictions (pinned-crate `verify` progress-entry lines, `needs-input` decisions.md:5, `unit-lineage --stage close` on a legacy carrier) were reproduced at base by leg 4 and are out of scope. Close-out ladder next: push, PR `Closes #11`, review-receipt at the PR head, `relay check`, `State: Complete`.
