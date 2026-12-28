# review — 13-pi-provider-core-adoption (Relay leg 9 · fresh-context final review)

- Reviewed head: `427cba8581be2adb411cc3bd2781e36b9c0f66d7` (base `e52370b` =
  `origin/main`; the unit's own diff is `e52370b..427cba8`: 55 files, +2260/−3293
  across the P1–P8 phase commits `5657fc6..f8da5c6` plus the P8 gap repairs).
- Scope: the whole relay result against the charter and
  `docs/features/13-pi-provider-core-adoption/SPEC.md` (the unit doc = the plan
  and the only acceptance source), per relay-runner's final review. Review
  attempt 1 of 3, cycle 1. The reviewing context authored nothing of the diff.
- Topology: `review-topology@1` — tier **high**, mode **isolated** (one
  context-clean session per pass); `resolve-passes` resolves every pass
  `spawn: "inline"` (no pass table, no execute-phase route) — the documented
  degrade, each pass recorded here in its own section.
- Workspace precondition: `git status --porcelain` clean at review start; the
  four later `docs(log)` journal commits on this checkout during the review are
  machine-ledger rows (`machine-ledger-commit@1`, the `journal-corpus` auto
  class) — exempt; affecting-path delta `427cba8..HEAD` verified empty outside
  `.agentic-workflow/journal/`.
- Frozen acceptance: the `## Acceptance criteria` section bytes re-hash to
  sha256 `c6bbec385131398b42a2226154e3301def754637442f2b3286c640d34f1017f6` —
  exactly the hash the charter freezes (the regex the contract uses:
  `^## Acceptance criteria\n(.*?)(?=^## )`, re.S|re.M). The frontmatter line
  reads `ac-hash: PENDING` — a triage-time artifact (the design step never
  sealed it; `docs/features/3-pi-111-parity/SPEC.md` shipped the same hole and
  the reviewer verified its body-match by the same derivation). Repaired in
  this leg's ledger commit to the verified hash; the section bytes themselves
  are untouched and idempotent-diff was
  `git diff f64fc1c..HEAD -- <section>` → empty.
- Gate citation: `ceremony review cite` is unavailable here —
  `docs/workflow/GATE_INVENTORY.md` does not exist in this consumer repo (same
  precedent as unit 01/03, gates cited by direct re-run). The gate was run in
  this context at the reviewed head; receipt: GATE-RAN below.

## Evidence reproduced (review-verify, ran in this context at 427cba8)

GATE-RAN | HEAD `427cba8581be2adb411cc3bd2781e36b9c0f66d7` | `bun run check` · `bun run build` · `bun run test:unit` · `bun run test:page` (test:node route consumed from leg 8's identical-head green E39) | exit 0 | manifest consumed from the unit doc's E38–E39 at the same head
- `bun run check` exit 0 — tsc clean, `No problems in 52 files`, plugin check
  no findings (two package.json keyword/description warnings pre-exist at
  `origin/main`). Node 26.15.1 (fnm) first on PATH for the plugin-check step.
- `bun run build` exit 0 — plugin 0.54 · server 2.84 · worker 3.78 · web 1.77
  · contract 0.58 MB (+ web.css 6.34 KB).
- `bun run test:unit` exit 0 — 59 pass / 1 skip / 0 fail (60 tests, 10 files);
  the 1 skip is the long auth test (pre-existing).
- `bun run test:page` exit 0 (Chromium `componentPage`, the staged library
  root, C1) — 13 pass / 0 fail.
- `bun test test/nan-engine-seams.test.ts test/catalog-rate-deltas.test.ts
  test/catalog-tooling.test.ts test/sanitizer-cache.test.ts` — 26 pass / 0 fail.
- AC1 sweeps (re-run): `rg -l
  'src/(openai-compat-sanitizer|context-overflow-classifier|reasoning-only-stream-guard|attribution|base-url|nan-requests|value-utils|nan-catalog-types)\.ts'
  src/ *.ts *.tsx test/` → 0 hits (exit 1); the eight retired files absent from
  `src/`; `rg 'interface GeneratedModelEntry|type GeneratedModelEntry'` → only
  the core import line in `src/fetch-models.ts:41`.
- AC5 sweeps (re-run): `rg -c 'pi_align|pi-align|INPUT_PI_ALIGN'
  .github/workflows/publish.yml scripts/release.ts` → 0 matches; `bun run
  release -- --pi-align 1.13.0` → `TypeError: Unknown option '--pi-align'`
  (strict parseArgs refusal).
- AC3 (re-run in-process): `NAN_GENERATED_MODELS` = 24 rows, every row's `cost`
  all-zero (raised from the emitted module and filtered — `nonzero-cost: 0`);
  `RATES_2026_12_28` + `OWED_RATE_REVERIFY` constants in
  `src/nan-catalog-overrides.ts:240,243`; the retired `qwen3.6` absent as a row,
  kept only in measurement-history provenance text; `bun run generate-catalog`
  → a 1-line `fetchedAt` diff (idempotent), reverted after the check.
- `agentic-workflow unit-doc 13-pi-provider-core-adoption validate` →
  `{"ok": true, "violations": []}`.
- `agentic-workflow relay obligations 13-pi-provider-core-adoption` → 8 rows,
  8 verified, 0 open → PASS.
- `agentic-workflow relay check 13-pi-provider-core-adoption` → PASS
  (fingerprint b6511949e2fa7b1d, pre-close state).
- `bash .agentic-workflow/hooks/secret-scan.sh` over range `24f3233..HEAD` →
  2650 added lines scanned · 0 findings · verdict PASS.
- `self-supervising-diff --base e52370b --head 427cba8` → 1 finding (below) +
  21 upstream-surface errors (environmental: the declared upstream paths do not
  exist in this consumer repo).
- AC acceptance-manifest sensor: `ceremony acceptance build-manifest` marks
  AC2/AC4/AC5 "untouched" only because the unit's E-lines carry no literal
  `AC<n>` + `exit <n>` regex match — the sensor's regex-claimed receipt, not
  the truth: AC2–AC5 validators exist and were re-run here. AC1/AC3/AC6 match
  the sensor's grammar (`E18`, `E29`, `E41`). Read as a sensor-grammar gap,
  never as unmet criteria.

## Findings — per-axis tables (isolated passes)

### review-code (correctness, dead code, duplication, simplification)

PASS — no finding.

- The eight retired engine modules are gone; every import redirects to the
  bare `pi-provider-core` root. `src/fetch-models.ts` imports the core's
  `GeneratedModelEntry` and re-exports it — the AC1/AC2 gap leg 8 found is
  repaired correctly (tsc mutual-assignability probe recorded in the P8 log).
- The facet boundary is honored as designed: `nan-engine.ts` (the core seams)
  is imported only inside the worker's request-code module (`nan-code.ts`) and
  the server facet imports the core's `/pi-roam` kit functions, never the core
  root; the browser-shared `contract.ts` stays plain data (constraint C6);
  `definition.ts` calls `activateNanProfile()` before any core env read (C2).
- No dead code introduced: the voided `workerFacet`/`requestComposition`
  locals in `worker.ts` are load-time-only health pins for the core's
  `import()`-carrying modules (the core answers both as plain functions; their
  bundle side effect is the point), not dead branches.

### review-security

PASS — no finding.

- No secret in the tree: the pre-push scan over the whole range is 0 findings;
  the usage read uses `withSecret` + `bytes.fill(0)` (`src/server/usage.ts`);
  the worker holds the key in memory per request only (`nan-code.ts` header).
- Input validation: the live `/models` row parser (`parseLiveRow`) validates
  every field's type before use and treats absent/ill-typed cells as
  *unmeasured* (tri-state), not false; non-chat `mode` rows can never surface
  as chat models (`NON_CHAT_MODES` + `mergeLiveWithGenerated`).
- Dependencies exact-pinned and justified (`pi-provider-core` 1.12.1 — the
  unit's entire purpose; `typebox` 1.3.27 — the core root entry's import; kit
  devDep 1.12.0 exact). The `chord.external` entries pin the same two modules
  out of the facet bundle (constraint C2's supported mechanism).
- The pre-existing `authorized_keys` allowlist row is untouched by the diff
  (the scan verdict covers it).

### review-perf

PASS — no finding.

- The defense chain composes once at module load (`GUARDED` in
  `nan-code.ts`), not per request; the unchanged-read path stays
  allocation-free (`applyWireCapabilities` returns the caller's object
  untouched when nothing differs — issue #65 behaviour carried across the
  swap); the generated-catalog overlay is a module-level `Map` built once.
- No new runtime dependency on a Node built-in inside the facet bundle; the
  core rides `chord.external`, loaded from `node_modules` at runtime.

### review-verify (the run-it pass — executed above)

PASS — the evidence re-runs green at the reviewed head in this context
(gate, build, both suites, both code routes, sweeps, in-process AC probes).
The manual items the gate cannot reach are listed below.

### review-design / review-a11y / review-brand / review-seo — SKIPPED

The unit's NFR ladder marks them `n/a` and the matrix agrees: no new page,
route, layout, theme or public copy — the facet surfaces and widget data are
the kit's, with the repo's NaN data injected; the only user-visible copy is
README prose verified under report-notes.

### Axis coverage note

Applicable axes matrix: code ✓, security ✓, verify ✓, perf ✓; design/a11y/
brand/seo skipped with the footprint reason above; API-ergonomics inline pass:
the retired `src/nan-catalog.ts`/`src/fetch-models.ts` re-export surface kept
its public names (typed consumers unchanged — tsc clean) ✓.

## Synthesized decision table

| # | Finding | Axis | Sev | Evidence | Class | Route / decision |
|---|---|---|---|---|---|---|
| 1 | The range rewrites `AGENTS.md` (the peer-law row) — the detector's deterministic self-supervising-diff finding (`CRITICAL · blocking · source`, `decision-required`) | self-supervising-diff | CRITICAL | `self-supervising-diff --base e52370b --head 427cba8` → 1 finding; diff `AGENTS.md:150` | workflow (process), source (content) | **Decision recorded, stands**: the change is issue #13 S4's own instruction ("Peer-compatibility law rewires: … a frozen-fact change, taken through resolve-repository-state during the unit"), executed through the resolution route (F-02a frozen, C-01 closed, snapshot `2026-12-28-02`), not a stealth edit. The charter's rule makes no owner-approval exception — that is a workflow-contract gap worth raising upstream; the content itself is owner-mandated and verified |

Report-notes (SUGGESTION · report-only, never persisted, non-blocking):

- `ac-hash: PENDING` frontmatter while the section hash was verifiable —
  repaired in this leg's ledger commit (1-line, verified byte-derivation); the
  same hole shipped on unit 3's SPEC.
- The snapshot's self-referential notes (`MAINTAINER_NOTE`: "delete
  NAN_CATALOG_COST in scripts/generate-models.ts"; "A confirmed per-token
  price overrides this through MANUAL_OVERRIDES") name paths/flags the new
  pipeline replaces/upstream owns — P3's byte-identical rule keeps them until
  a deliberate notes revision; upstream (`pi-provider-core`) owns the text.
- Unit doc P4 log quotes the retired-module error message verbatim; the core's
  current wording differs slightly ("no longer available" vs "has been
  retired") — the qwen3.6 retirement evidence itself is the live probe on
  record (E32).
- Prose typos in committed docs: `docs/features/13-…:147` "pariety test"
  (parity), `:169` "allowlisted" (allow-listed in the workflow's own glossary),
  "core README `§1`" cites a number, not a heading anchor; the P6 log's
  "12/8" split of first-published vs changed rates is not restated elsewhere.
- Packet-level: `relay check` reports the strong tier's `$.commands.review-change`
  route unresolved (no model reference configured) — dispatch was not needed
  (this leg is the final one); the packet's own `check`/`obligations`
  verifications PASS.
- Environment: `docs/workflow/GATE_INVENTORY.md` absent (gate citation by
  direct re-run — the owner-clarified precedent); `self-supervising-diff`
  emits 21 upstream-surface errors for the same absent-path reason; the
  pre-push hook argv mismatch is already on record from unit 3 (scan re-run by
  hand, hooks-disabled push).

Refuted (verified false — never a row):

- Candidate "the retired `base-url.ts` regex (`mm`-flag
  `resolveTemplate`) is replicated in the core" → false: the core's
  `resolveValidatedBaseUrl` uses `cf` (cloudflare-taint) semantics; typing a
  template with a `\r`-suffixed variable answers
  `must be an https URL ending in /v1` both before (base-url.ts:139-150) and
  after the swap — no behavior change for any consumer in this repo.
- Candidate "`bunx @gtrabanco/agentic-workflow@5.1.0-canary.20261227.2` inside
  `scripts/generate-catalog.ts` shells out per run" → false: the script
  imports `pi-provider-core/pi-roam` directly; the bunx calls in evidence rows
  are sensor invocations from the legs, not runtime code.
- Candidate "the `retired qwen3.6` id still resolves as a catalog row" →
  false: `applyOverrides` only merges, so `RETIRED_IDS` filters the fold base
  (`scripts/generate-catalog.ts:118,256`); the id survives only inside
  measurement-history note prose, exactly as S3 requires.

## Manual verification (a human must check)

- Live chat / image / audio behavior in a real Pi Roam host (this sandbox
  exercised the gate, both suites, the assembled-plugin tests and the code
  paths — not a live session).
- The S1a owed re-verification of the two un-published rate tiers on NaN's
  docs page when NaN publishes them (the catalog's own note records it owed
  2026-12-28).
- The npm-source publish-readiness objective (ERNDL-1375) — the charter's
  successor, not this unit.

## Verdict

REVIEW-PASS — attempt 1 of 3. No blocking finding remains: the one
decision-required row stands on the owner's own frozen instruction and the
resolution record; every unmet reading the manifest sensor suggested was
refuted by direct re-run of the actual validators.
