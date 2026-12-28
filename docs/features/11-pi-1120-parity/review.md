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
| 1 | `.github/workflows/publish.yml:63` runs `npx --yes playwright install chromium --with-deps` — an unpinned runtime fetch of the newest `playwright` release inside a workflow holding `contents: write` + `id-token: write` (trusted publishing); the repo pins every dependency in bun.lock, making this the only unpinned code source in the release path | review-security | High | publish.yml:63 | pin the `playwright` version (exact `npx playwright@<ver>` or a devDep), matching pi-roam 1.12.0's browser-kit peer |
| 2 | The page suite moved off jsdom but the repo's own docs still declare the old routine: README.md:69 "bun test over test/*.test.ts[x]"; TEST_ECONOMY.md:24 "page suite is bun-only (jsdom)"; VERIFICATION_CRITERIA.md:23 "covers src/web/ under jsdom"; AGENTS.md:76,161 "(web facet under jsdom)"; README also omits the now-required Chromium, and `test:node` duplicates `test:page`'s command verbatim | review-code | Medium | the five stale lines above; package.json:19-20 | sweep the five mentions to the node-register/Chromium routine, state the Chromium requirement in README's dev section, dedupe the duplicated script |
| 3 | `@testing-library/user-event` and `jsdom` devDependencies are orphaned: the componentPage rewrite no longer imports either, pi-roam 1.12.0 dropped both as peers, nothing in the repo imports them (only docs/patch comments mention jsdom) | review-code | Medium | package.json:32,34; rg for imports → only docs/comments | remove both devDeps (and bun.lock entries) — orphaned by the requested jsdom→Chromium replacement |
| 4 | README.md:12 still says "From git (any machine with Pi Roam ≥ 1.10.0)" while the kind now pins `ModelProvider` v2, refused on 1.10/1.11 hosts (binding.js INTERFACE_MISMATCH); peer range ^1.10.0 stays for the N-1 window, but the v2 release serves ≥1.12 hosts only and no doc says 1.10/1.11 machines must pin tag `v1.11.3` (the recorded D2 route) | review-code | Medium | README.md:12; contract.ts:149; package.json peerDependencies | state in the README install step: this release needs Pi Roam ≥ 1.12.0; machines on 1.10/1.11 pin `@v1.11.3` |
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
