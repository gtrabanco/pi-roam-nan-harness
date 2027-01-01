---
# Keys the unit's readers need (type/scope decide the triage's reading; until set, the readers fall back to the folder (type) and to the requirement count (scope)).
type: fix
scope: small
ac-hash: 2e1ad8e8432eba8731394389c9a4fcedcacd134d2935e55d9c2607ad02eb1079 # the runner's own section-hash of the ## Acceptance criteria section (recomputed after AC4a, 2026-12-31)
---

# fix/21-pin-bump-core-1-12-2

> The engine pin moves to `pi-provider-core` 1.12.2 (issue #21's parity release
> notification) — per the release's own adoption checklist, with every harness
> gate proven green on the new pin before anything lands.

<!-- The fenced block below is the document provenance stamp. Its optional line
     after `grammars:` is the thinking-provenance placeholder: the lane replaces
     it with the host's own stamp when the unit doc is drafted (omit any key the
     host did not report — an absent key degrades like an unset frontmatter
     key). The field set and its shape are owned by
     `packages/agentic-workflow-schema/src/doc-provenance.ts` (`doc-provenance@1`);
     cite that owner, never restate the shape here. -->

```text
doc-provenance@1
written_by: agentic-workflow@5.1.0-canary.20261230.1
schema: @gtrabanco/agentic-workflow-schema@5.1.0-canary.20261230.1
format: unit-doc@2
grammars: {"findings-table":1,"log-kind":1,"obligations":1,"unit-doc":1}
created_by: {"tool":"pi-web","model":{"name":"z.ai/glm-5.3-flash","version":"unlimited:z.ai/glm-5.3-flash"},"reasoning_effort":"max"}
```

```text
retention-declaration@1
path | disposition
TASKS.md | trimmable · legacy carrier
PLAN.md | trimmable
progress.md | trimmable · legacy carrier
ACCEPTANCE.md | trimmable · legacy carrier
testing.md | trimmable
CHECKLIST.md | trimmable
BRIEF.md | trimmable
pr-body.md | trimmable
external-verify.md | trimmable
review-findings.md | trimmable
planning-findings.md | trimmable
SPEC.md | kept
decisions.md | kept
known-issues.md | kept
planning-obligations.md | kept
planning-evidence.md | kept
architecture-notes.md | kept
sources.md | kept
research.md | kept
```

## Issue

`#21` — tracked issue in the project's forge. Required. The PR must close it
via `Closes #21` in the body (or the forge's equivalent auto-close
convention).

## Specs

**S1 — the release notification's own adoption ask.**
> pi-provider-core 1.12.2 release — gtrabanco/pi-roam-nan-harness; "bump
> `pi-provider-core` to 1.12.2 in devDependencies (the pi sdk pins this core
> was verified against are listed above — no direct bump needed); `bun
> install` then the repo's gate (`bun test` + typecheck) with `src/`
> untouched; changeset fragment for the released surface"

**S2 — the command's apply ask (this unit's container).**
> Apply to this repository: triage and fix those that deserve to fix but
> understand the context before fix and check you haven't broke another
> different thing, if you have done, start the loop again until you fixed
> full symbol/related stuff

**S3 — the loop's shape.**
> if you have done, start the loop again until you fixed full symbol/related
> stuff

The grammar the machine reads (`spec-requirement@1`): one `**S# — title.**` line
per requirement, followed by a `>` blockquote carrying the requester's words.

```text
spec-requirement@1
kind | shape | what it orders
requirement | **S<n>[a-z]? — <title>.** | one requirement; the id is what a task links and a finding cites
quote | > <the requester's words, verbatim> | the requirement's own text, unedited apart from a marked elision
correction | **S<n><letter> — <title>.** | an appended amendment to requirement S<n>; never an edit of it
```

## Acceptance criteria

- **AC1 — the pin is exactly 1.12.2 and resolves.** `package.json` declares
  `"pi-provider-core": "1.12.2"` (exact pin, the dependency policy) and the
  install carries it. Check: `bun install` exits 0 and reports the moved
  lock record; `rg '"pi-provider-core"' package.json` names 1.12.2.
- **AC2 — the whole engine surface answers for the NaN identity on core
  1.12.2 with `src/` untouched.** The harness pins are proved compatible by
  the gates themselves. Check: `bun run check` exits 0 AND `bun run test`
  exits 0 at the new pin (fnm Node ≥ 26.15.1 for the plugin-check step).
- **AC3 — the released surface declares the bump.** One `.changesets/`
  fragment (type `fix`, issue 21) records the engine bump; the ROADMAP
  `## Fixes` row for #21 lands through the CAS writer; the fix README row is
  added the way the 16/17 rows were (commit-surfaced edit — the index has no
  writer of its own). Check: fragment parses (`CHANGESET_TYPES` member,
  `parseFragment` roundtrip); `ceremony roadmap read` names the row.
- **AC4 — sibling pages stop asserting the old pin.** README's install line
  and ROADMAP Features row 13's summary cell move to 1.12.2. Check:
  `rg -c '1\.12\.1' README.md docs/ROADMAP.md` → 0 hits in both.
- **AC4a — dated correction (2026-12-31): the Features row's summary cell
  is history, not a live asset.** The writer family (`rowUpsert`) moves a
  row's status but never rewrites a summary cell it did not create; the
  honest sweep state is: README's install line carries 1.12.2 (no `1.12.1`
  hits there) and row 13's cell carries the writer-appended dated note
  naming the 1.12.2 pin — no page asserts 1.12.1 IS the engine. Check:
  `rg -n '1\.12\.1' README.md` → no hits; row 13's cell carries the dated
  `1.12.2` note.

## Impact

- **Consumers of the pin**: every `src/` module importing `pi-provider-core`
  (root + `/pi-roam`) — 10 files. On the 1.12.2 package (checked from its npm
  tarball before this unit opened) every imported name still resolves from
  the same barrel (`resolveValidatedBaseUrl`, `withProviderAttribution`,
  `GeneratedModelEntry`, `setCatalogAccess/Meta`, the usage set
  `fetchUsageReport/usageSnapshot{Of,Failure}/quotaRows/usageWindow/DEFAULT_USAGE_DAYS`,
  the image set, `defineRoamAudioEngine`, `injectableImageConfig`) — no import
  surface this repo carries moved, so the bump stays config-only.
- **Release-lane surfaces**: `scripts/release-changesets.ts` is untouched —
  the bump's fragment is data for the next owner-driven release. No publish
  workflow, no release script change.
- **Docs naming 1.12.1**: README:12 (install line), ROADMAP row 13's summary
  cell — updated here (AC4). The remaining 1.12.1 mentions (SPEC-13's own
  frontmatter `roadmap_summary` line, REPOSITORY_STATE F-02, the charter's
  Active objective) name frozen/history surfaces owned by
  resolve-repository-state and the charter's owner decision — NOT this
  unit's files, listed in the loop plan as the pending handoff row.
- **Core-1.12.2 Adopt-now deltas** (#41 sanitizer composition, #40
  lazy-stream result, #43 barrel exports, the decider primitive): none of
  the renamed/retouched core functions are imported by `src/` (`rg
  "sanitizeOpenAICompatPayload|resolveDecider|createServedSetComposer" src/`
  → 0 hits), so "Adopt now" for this repo is exactly the pin (the release's
  own verdict for a consumer without vendor repair modules).

## Surfaces

- monorepo-deps (package.json + bun.lock)
- release-changesets (fragment only)
- docs (README, ROADMAP rows, fix index row)

## Integration surfaces

| Surface or consumer | Wiring this unit delivers | Status |
|---------------------|--------------------------|--------|
| `pi-provider-core` 1.12.2 on npm | the exact pin in `package.json` + the installed tree (P2/F2) | P2 |
| The release train | one `.changesets/` fragment naming the bump (P3/F3) | P3 |
| README install line / ROADMAP row 13 | the sibling pages' pin mention moves (P4/F4) | P4 |
| ROADMAP `## Fixes` row #21 | CAS key [#21](issues/21) via `roadmap fixrow` (P1/F1) | P1 |

## Non-functional requirements

| Requirement | Applies to | Status |
|-------------|-----------|--------|
| Gate green before every commit (charter standing requirement) | every phase | covered — each phase's commit rides its own gate run |
| Dependency policy: exact pins, no new deps | P2 | covered — the pin is already an exact-pin dependency; only its number moves |
| Documentation policy: authored docs stay current | P4 | covered — the sibling pages the change stops being true about move in the same change |
| Test economy: no new test file for a version pin | P2 | covered — AC2's gate runs carry the proof; no trivial-version test is invented |

## Retirements

No surface, token, helper or narrative is retired by this unit: the pin is a
number in a pinned dependency; the sibling pages' old numbers are corrected,
not removed. The computed surface inventory is the AC list's own probes.

## Non-goals

- No plugin version bump of its own: the changeset is type `fix` (PATCH by
  default; the version decision stays the owner's `bun run release`).
- No adoption work on the core's renamed/retouched internals (that belongs to
  consumers carrying vendor repair modules — `@gtrabanco/pi-nan-provider`,
  not this repo).
- No AGENTS.md/charter edit: the Objective's next-objective swap is the
  charter's own decision procedure — recorded as pending handoff.
- No unit-16/17/18 work: their rows are merge-bound by their own PRs.
- No live-forge mutation beyond the PR this unit opens (no issue comment).

## Risk tier

- **Tier** — `standard` · **Task Size** — `{ understood: true, contained_risk: "contained", resumable_from_diff: true, ceremony: "unit-doc", verification: "gates" }` (verdict 2026-12-30, `ceremony tier classify --paths package.json,bun.lock,docs/ROADMAP.md,README.md,.changesets/`, exit 0; `signals: []` — the publish-risk surface `scripts/release-changesets.ts` is untouched, so no high-tier signal exists in the planned set)
- **Named high-risk item** — none — not a high-tier unit.

## Future

- 2026-12-30 — `open` — `docs/workflow/REPOSITORY_STATE.md` F-02's pin cell
  re-freezes through `resolve-repository-state` when the next discovery
  session runs (owned by that skill; recorded in the loop plan's handoff).
- 2026-12-30 — `open` — the charter's Active objective line moves to the
  next objective exactly when the owner flips the release-line decision the
  Objective names (`ERNDL-1375`); owned by `/init-workspace`'s charter
  writer, not a lane edit.

## Future cost

- Every future core pin bump must re-check the barrel surface (AC-2's probe
  class) before the bump lands — who it binds: the next parity-bump unit.

## Applicable tests

`bun run check` + `bun run test` (the charter's standing requirement);
no NEW test file exists for a version pin — no trivial test is invented; the
fixtures-before-real-tree contract lives in AC2.

## Known pre-existing issues

- `pi-roam plugin check`'s two npm-search warnings — pre-exist at base
  (`docs/fix/17/.../SPEC.md` known rows); `does-not-affect` this unit
  (check exits 0 at head with them).
- The unit-suite's one model-provider-auth skip — pre-exist at base;
  `does-not-affect` (the gate's 0-fail counts it as designed).
- The stock-shell Node 26.13.0 gate trap — pre-exist at base
  (`AGENTS.md` gate-integrity floor); `does-not-affect` — every gate here
  runs under `PATH=$HOME/.local/share/fnm/node-versions/v26.15.1/…:$PATH`
  (the documented PATH export).

## Tasks

- P1 — freeze this unit doc + ledgers (unit-doc validate exit 0; risk-tier
  verdict verbatim), register the ROADMAP Fixes row `[#21](issues/21)` via
  `roadmap fixrow --issue 21 --url … --topic pin-bump-core-1-12-2 --status
  pending` with fresh-read CAS, add the fix README row. (validator:
  `unit-doc 21-pin-bump-core-1-12-2 validate` exits 0)
  (Implements: S1)
  - Relevant files: docs/fix/21-pin-bump-core-1-12-2/SPEC.md, docs/ROADMAP.md, docs/fix/README.md
- P2 — the pin bump: `package.json` dependency `pi-provider-core` 1.12.2,
  `bun install` (the lock's record moves), then `bun run check` + `bun run
  test` green at the new pin with `src/` untouched. (validator:
  `rg '"pi-provider-core": "1.12.2"' package.json` exits 0 AND `bun run
  check` exits 0 AND `bun run test` exits 0)
  (Implements: S1, S2)
  - Relevant files: package.json, bun.lock
- P3 — one `.changesets/` fragment (`type: fix`, `issue: 21`): the engine pin
  moves to pi-provider-core 1.12.2 — the #41/#40/#43 core fixes ride along;
  the catalog/usage sources stay here. (validator: the fragment parses with
  `type: fix` and `issue: 21` — `rg -l 'issue: 21' .changesets/` finds it)
  (Implements: S1)
  - Relevant files: .changesets/
- P4 — sibling sweep + docs (AC4): README install line to 1.12.2; ROADMAP
  Features row 13's summary cell to `pi-provider-core` 1.12.2 (via the
  `ceremony roadmap row-upsert` CAS writer); re-run the AC probes; commit
  the slice. (validator: `rg -c '1\.12\.1' README.md docs/ROADMAP.md` → 0
  hits in both, exit count 0)
  (Implements: S2, S3)
  - Relevant files: README.md, docs/ROADMAP.md
- P5 — verification: all four AC checks re-run at head + the gate receipt
  through the runner; the loop's re-triage (S3) re-reads the state and moves
  anything it finds to its own next row. (validator: the gate receipt passes
  2/2 + `runner unit-doc validate` exit 0)
  (Implements: S2, S3)
  - Relevant files: docs/fix/21-pin-bump-core-1-12-2/SPEC.md

## Triaged steps

> This unit's triage was cut by the apply loop itself (local mode; no
> `unit-route` triage ran). The steps above are the lane's contract: P1 freeze
> → P2 pin+gates → P3 fragment → P4 siblings → P5 verify. Phase labels stay
> `P1…P5` everywhere.

## Findings

OPEN rows only:

| id | S# / file:line | axis | severity | impact | class | route |
|---|---|---|---|---|---|---|

## Log

- **L1** — 2026-12-30, the request verbatim:
  ```
  Apply to this repository: triage and fix those that deserve to fix but understand
  the context before fix and check you haven't broke another different thing, if you
  have done, start the loop again until you fixed full symbol/related stuff
  ```

- **E1** — 2026-12-30/31, the fixture proof (§3's fixtures-before-real-tree):
  detached worktree `/tmp/aw-pin-fixtures` at base 7f1d5dd, pin bumped to
  1.12.2 in place — `bun run check` exit 0 (`no findings`), `bun run
  test:unit` exit 0 (67 pass · 1 skip · 0 fail), `bun run test:page` exit 0
  (16 pass · 0 fail), `bun install --frozen-lockfile` no changes; plain
  `bun install` ran the project's own postinstall (trusted once, the
  protobufjs lifecycle script only). Scratch removed after the run.
- **G1** — 2026-12-31, `bun scripts/local-gate.ts --json` (the repo's own
  `local-gate-result@1` writer, 2/2 steps) · verdict pass · check 0.0016s ·
  test 2:50 (67 pass · 1 skip · 0 fail unit + 16 pass page) · receipt at
  `/tmp/aw-receipt/local-gate-result.json` (not committed — the unit's
  evidence rows carry the verdict; the runner's own `gate-receipt run` at
  pin 5.1.0-canary wrote a degraded skip receipt: the local-gate service is
  unknown at that pin — recorded here as the honest degraded record).
- **E2** — 2026-12-31, `rg '"pi-provider-core": "1.12.2"' package.json` ·
  exit 0 · line 46; `bun install` · exit 0 · `pi-provider-core@1.12.2` moves
  the lock record; `node_modules/pi-provider-core/package.json` reports
  `1.12.2` — O1's validators.
- **E3** — 2026-12-31, `home -c 'bun run check'`... replaced by the real
  run: `bun run check` at the new pin on this tree · exit 0 (`no findings`),
  `bun run test:unit` · exit 0 (67 pass · 1 skip · 0 fail), `bun run
  test:page` · exit 0 (16 pass · 0 fail) — O2's validators, recorded on the
  commits P2 (4d32968) and the gate receipt G1.
- **E4** — 2026-12-31, the fragment `.changesets/2026-12-31-fix-7fbeb1f4.md`
  parses (type fix, issue 21); the ROADMAP Fixes row `[⭢#21](issues/21)`
  landed through `roadmap fixrow` with the CAS expect (receipt pass,
  `09bef61a`); the fix README row landed beside the 16/17 rows — O4's
  validators.
- **E5** — 2026-12-31, `rg -n '1\.12\.1' README.md` · no hits (exit 1); row
  13's cell carries the writer-appended dated note (the annotate op, receipt
  pass) — O3's validators (AC4a's state).
- **E6** — 2026-12-31, reconciliation re-verify at HEAD af8b915 before the
  reconciliation PR: `bun run check` exit 0 (`no findings`), `bun run
  test:unit` exit 0 (67 pass · 1 skip · 0 fail), `bun run test:page` exit 0
  (16 pass · 0 fail); `rg '"pi-provider-core"' package.json bun.lock` →
  package.json:46 and bun.lock:498 carry `1.12.2` (installed tree reports
  `1.12.2`); `.changesets/2026-12-31-fix-7fbeb1f4.md` carries `type: fix` /
  `issue: 21`; `rg -c '1\.12\.1' README.md docs/ROADMAP.md` exit 1 (no hits);
  `unit-doc 21-pin-bump-core-1-12-2 validate` → `{"ok":true,"violations":[]}`
  — O1–O4 re-validated in the foreground.
- **E7** — 2026-12-31, the advisory-fold batch at head 5a412cc: `bun run
  check` exit 0 (`no findings`);
  `unit-doc 21-pin-bump-core-1-12-2 validate` → `{"ok":true,"violations":[]}`
  after the 2/2 line + L3 row edits; `rg -l 'issue: 21' .changesets/` →
  `.changesets/2026-12-31-fix-7fbeb1f4.md` (type fix, issue 21); `rg -c
  '1\.12\.1' README.md docs/ROADMAP.md` exit 1 (no hits); `bun run test`
  exit 0 (unit 67 pass · 1 skip · 0 fail across 12 files; page 16 pass · 0
  fail); `bun scripts/local-gate.ts --json` → `local-gate: pass (133436 ms,
  2/2 steps passed)` — the gate's real step count, the number the P5 prose
  line now carries.
- **P2** — 2026-12-31, pin bump landed (commit 4d32968).
- **P3** — 2026-12-31, fragment landed (commit e9353ad carries it beside the
  P4 docs).
- **P4** — 2026-12-31, the sibling state landed (commit e9353ad, AC4a's
  correction committed beside it as the unit's doc commit).
- **L2** — 2026-12-31, the reconciliation PR: the state resolution classed
  the apply intent `mismatch` (issue #21 already applied on `main` without a
  branch/PR; issue OPEN; trackers unsent) and the owner answered "Create the
  PR". Opened PR
  [#24](https://github.com/gtrabanco/pi-roam-nan-harness/pull/24) on
  `fix/21-pin-bump-core-1-12-2` with `Closes #21`; re-verified AC1–AC4a in
  the foreground at `af8b915` (E6); ROADMAP Fixes row #21 settled to
  `done · [#24](https://github.com/gtrabanco/pi-roam-nan-harness/pull/24)`
  through `ceremony roadmap row-upsert` with fresh-read CAS (expect
  `6e74bf2e…`, file sha `eb1f7593…`); `docs/fix/README.md` row #21 set to the
  same done cell (hand edit — no writer at pin
  `5.1.0-canary.20261230.1`, disclosed 16/17/18 precedent); journal
  fragment written through `journal write`.

- **L3** — 2026-12-31, advisory fold from the first EXTERNAL VERIFY receipt
  (docs/fix/21-pin-bump-core-1-12-2/external-verify.md, untracked receipt
  committed in this batch): P5's validator prose said "the gate receipt
  passes 3/3" while the repo gate is two steps (scripts/local-gate.ts —
  check, test), so the line now reads 2/2, matching the recorded G1/E6
  receipts and the live run; next run on this unit is a delta verdict — its
  key moves to this batch's head as the commit lands.
- **P1** — 2026-12-30, unit cut from the fix template (the runner's
  `unit-doc create` owns the features family only; the 16/17 unit precedents
  hand-cut the fix doc and `validate` reads it — this unit does the same).
  Frontmatter carries type/scope/ac-hash from the runner's own
  `section-hash`; SPec rows S1–S3 frozen verbatim; ledgers below cut at
  freeze with every row `planned`; risk tier pasted from the classify run.

### Planning evidence

| id | authority-kind | claim | source | freshness | affected-decision-or-obligation |
|----|---------------|-------|--------|-----------|--------------------------------|
| PE-001 | version-pinned doc | `pi-provider-core` 1.12.2 exists on npm as `latest` (dist-tags), published 2026-12-30T18:33:30Z; exact-pin bump is mechanically the adoption checklist's own step | `npm view pi-provider-core dist-tags` (2026-12-30) | checked today | O1, F2 |
| PE-002 | repository (measured on the released dist) | every harness-imported core name still resolves from the same barrels at 1.12.2 (checked from the released tarball's own dts before this unit opened) | the 1.12.2 npm tarball, dist-bun probe | checked today | O2 |
| PE-003 | repository (probe) | the two sibling pages (README:12, ROADMAP row 13) name 1.12.1 at base and will stop after P4 | `rg -n '1\.12\.1' README.md docs/ROADMAP.md` at base | checked today | O3 |
| PE-004 | repository (probe) | `src/` imports none of the core functions 1.12.2 renamed/retouched (the #41/#40/#43 adopt-now surface) | `rg "sanitizeOpenAICompatPayload|resolveDecider|createServedSetComposer" src/` → 0 hits | checked today | O2 |
| PE-005 | record (the 17-unit receipt + its amendment) | the release stamp is append-only and never rewrites old CHANGELOG sections (the Known-correction precedent) | `docs/fix/17-nan-usage-programmatic/external-verify.md` amendment 2026-12-30 | record, not re-measured | O4 (the docs line does not touch CHANGELOG.md) |

### Obligations

| obligation-id | authority-source | affected-use-case-or-invariant | phase | task | implementation-owner | validator | required-evidence | status |
|---------------|-----------------|--------------------------------|-------|------|---------------------|-----------|-------------------|--------|
| O1 | S1 | the engine pin is exactly 1.12.2 on the installed tree | P2 | P2 | implementer | `rg '"pi-provider-core": "1.12.2"' package.json` exits 0; `bun install` exit 0 | the E/P2 row with both outputs | verified |
| O2 | S1, S2 | the whole engine surface answers for the NaN identity on 1.12.2 with `src/` untouched | P2 | P2 | implementer | `bun run check` exits 0; `bun run test` exits 0 (fnm PATH export) | the gate receipt + both suites' counts | verified |
| O3 | S1, S3 | the sibling pages stop asserting 1.12.1 | P4 | P4 | implementer | `rg -n '1\.12\.1' README.md` → no hits; row 13's cell carries the dated 1.12.2 note (AC4a, 2026-12-31) | the P4 evidence row | verified |
| O4 | S1 | the released surface declares the bump (fragment + roadmap row + fix README row) | P3 | P3 | implementer | fragment parse (type fix, issue 21) + `ceremony roadmap read` carries the row | the P3 evidence row | verified |

## Next

The reconciliation PR
[#24](https://github.com/gtrabanco/pi-roam-nan-harness/pull/24)
(`Closes #21`) is open on `fix/21-pin-bump-core-1-12-2`, awaiting the owner's
review and merge; the `docs/fix/README.md` row leaves only after that merge.
The loop's second rotation: the triage findings that are not this unit's
files (REPOSITORY_STATE F-02 re-freeze, the charter Active-objective move,
the merge-bound 16/17 rows) sit on the handoff list — owner decisions, not
lane edits.

## References

- Issue #21 (gtrabanco/pi-roam-nan-harness) — the parity release notification
- Unit 13 `docs/features/13-pi-provider-core-adoption/SPEC.md` — the adoption
  contract this bump refines
- The 1.12.2 npm tarball dist probes (this unit's PE-002)
- Fix precedent: unit 15's `roadmap fixrow` E10 receipt (CAS + fixrow row)

## Branch

`fix/21-pin-bump-core-1-12-2`

## Depends on

none — independent of every open unit (PR #23 rides main-side; unit 16's row
is merge-bound but not blocking this file set).

## Regression scope

| Scenario | Verified by |
|---|---|
| The whole engine surface on core 1.12.2 with `src/` untouched | `bun run check` + `bun run test` (P2's gate run) |
| The pin resolution stays exact; the lock record moves cleanly | `bun install` exit 0 (P2) |
| The released surface declares the bump | the fragment parse + the roadmap row read (P1/P3) |
| Docs currency, nothing silently stale | `rg -n '1\.12\.1' README.md` → no hits; row 13's cell carries the dated 1.12.2 note (AC4a, 2026-12-31) |

n/a rows: none — the fix can regress anything the surfaces list.
