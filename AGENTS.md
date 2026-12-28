# AGENTS.md

Guidance for AI coding agents working in this repository.

**Always read the relevant documentation before changing code.**

---

## Documentation map

The single most important table: it tells an agent *which doc owns what*, so it reads the right context before acting.

| Task | Required docs |
|---|---|
| Any code change | `docs/architecture/ARCHITECTURE.md` |
| New feature / planning / sequencing | `docs/ROADMAP.md` (§ Features), `docs/features/_TEMPLATE/SPEC.md` |
| Feature design — capability & integration closure | `docs/CAPABILITIES.md` *(the capability inventory: roles + cross-cutting subsystems; extended whenever a feature introduces one)* |
| A fix | `docs/fix/_TEMPLATE/SPEC.md`, `docs/fix/README.md` (§ Active fixes), `docs/ROADMAP.md` (§ Fixes) |
| A small change without the full workflow — the minimal route | `docs/workflow/LOCAL_MODE.md` *(the fast path for a one-file fix or a docs repair, and when the lane is still the right tool)* |
| Loading ladder and host byte ceilings | [`docs/workflow/LOADING.md`](docs/workflow/LOADING.md) *(read before adding always-loaded guide bytes; the host truncates the whole AGENTS.md chain at 32,768 bytes)* |
| Workflow conventions the skills read | [`docs/workflow/WORKFLOW_CONVENTIONS.md`](docs/workflow/WORKFLOW_CONVENTIONS.md) *(read before your first task; the guide is a map into it)* |
| Session journal / resuming work | `docs/LOGS.md` *(written by `/log-session`; NOT the retention archive under `.agentic-workflow/archive/`)* |
| Project identity, deployment, license & policies | the **Project charter** section (below) — written by `/init-workspace`, read before any design or plan |
| Acceptance criteria & review passes per surface | `docs/workflow/VERIFICATION_CRITERIA.md` *(the project's criteria catalogue; extended only with a recorded decision)* |
| Test economy, gate wall and runtime matrix | `docs/workflow/TEST_ECONOMY.md` *(the project's declared wall, fail-closed selective gate, runtime portability subset, audited concurrency, coverage baseline/clamp and type-check step)* |
| User-facing flows, and what demonstrates each one | `docs/workflow/FEATURE_MAP.md` *(seeded at bootstrap, maintained by the lane's docs step)* |
| Declared boundaries and how each is enforced | `docs/workflow/BOUNDARY_ENFORCEMENT.md` *(written by `runner materialize apply`, never by hand)* |
| Cross-session memory | Engram, the workflow's memory substrate *(ask-first; the save/recall protocol is `unit-lane`'s `references/MEMORY.md`)* |
| Frozen repository knowledge | `docs/workflow/REPOSITORY_STATE.md` *(written by discovery/resolution; consumed by workflow roles)* |
| Architectural constraints | `docs/architecture/ARCHITECTURAL_INVARIANTS.md` *(optional; explicit rules that architectural changes must preserve; `n/a: no project invariants declared` until one exists)* |

## Project charter

> **Written by `/init-workspace` on 2026-12-24 — never guessed by an agent.** The charter records decisions, policies and commands — never derivable-from-code description.

**Identity layer — filled at bootstrap, blocking.**

- **Project kind:** Pi Roam provider plugin (server / worker / web facets inside the Pi Roam host)
- **Who uses it and why:** Suscriptores de NaN (y personas que compran créditos) que usen Pi Roam, yo (propietario del paquete) incluido — the plugin serves them the NaN catalog, chat/image/GPU-dedicated models, the usage widget and the audio tools inside Pi Roam
- **Deployment & serving:** runs inside Pi Roam on each user's machine; distributed as a git plugin source (`pi-roam plugin install git:github.com/gtrabanco/pi-roam-nan-harness`); npm source blocked by ERNDL-1375 until it resolves; no hosted service of its own
- **License:** MIT — `LICENSE` committed with the scaffold (2026-12-24)
- **Ceremony profile seed:** standard (lean) — the machine block below
- **Model capability:** unstamped — an unknown class keeps the full ceremony (fail-closed)

```text
ceremony-profile@1
docs-step: paid
captures: discarded
review-passes: code,verify
publish-gate: paid
test-policy: paid
```

**Domain layer — open-with-defaults; unanswered items are dated assumptions, surfaced and re-confirmed by the first unit that needs them.**

- **Tests & gate policy:** the verification gate is `bun run check` (= `bun run typecheck` + `bun lint` + `pi-roam plugin check`) and `bun run test` (unit + page suites); both green before every commit
- **Dependency policy:** exact pins in `package.json` + `bun.lock`; prefer the platform, the standard library and Pi Roam's own APIs; third-party licenses respected; vendoring only with a provenance header
- **Documentation policy:** authored docs (README + the documentation map); generated projection NOT-CONFIGURED; audit cadence: `/audit-docs` when scaffold drift is suspected; captures none (no artifact driver — a criterion naming one fails closed `manual:`)
- **Required tooling:** bun, node ≥ 26.15.1 for the plugin-check gate step (use the `fnm` default v26.15.1; stock shell `node` is older — export its bin path first), git, gh, rg
- **Data / PII:** none at rest — API keys pass through Pi Roam's Secrets store; the usage snapshot is a transient cache; no PII persisted
- **Config posture:** minimal — files carry only what the operator wrote; documented defaults resolve in code (project config `.pi/agentic-workflow.json5` created by `runner config init`)
- **i18n:** none — every committed artifact (issues, PRs, commits, SPECs, docs) in English, whatever language the work was requested in

**Objectives layer — filled at bootstrap through the deterministic writer.**

- **Repo purpose:** Serve NaN Builders as a Pi Roam model-provider plugin so NaN subscribers (including the owner) use their subscription inside Pi Roam
- **Users:** Suscriptores de NaN (y personas que compran créditos) que usen Pi Roam, yo (propietario del paquete) incluido — the installing end user's workflow wins on conflict
- **Team shape:** solo
- **Optimization target:** speed — the smallest green gate is what ships a unit; stability is what the gate asserts
- **Automation appetite:** conservative — automations only after the gate is stable; ceremony profile standard (lean)
- **Active objective:** [2026-12-24] Move every NaN provider concern onto pi-provider-core (first: usage/models/tasks covered there); next objective after it ships: publish-readiness of the npm source once ERNDL-1375 resolves
- **Standing requirements:** Every unit: `bun run check` (typecheck + lint + plugin check) and `bun run test` (unit + page) green; consumer-visible surfaces add a changeset fragment

**Engineering posture — filled at bootstrap through the deterministic writer.**

- **Testing strategy:** unit + page (the web facet under pi-roam's componentPage kit, a real Chromium) carry regression safety; uncovered src/ code is pinned first (characterization test before the change that touches it); example-based — property/fuzz tests only when a parser or state machine earns them
- **Architectural boundaries:** `plugin facets → prose-only`

  Assumed 2026-12-24 (dated assumption, ARC-02 bank default): the module split the tree carries — the three plugin facets `src/server` (provider server), `src/worker` (worker tools) and `src/web` (page facets) each depend on `src/` core and never on each other. No lint boundary rule exists in the stack, so the `plugin facets` boundary is recorded prose-only — the item to materialize when a mechanism is added (one boundary per module split is a later refinement). Each facet must also honor the plugin contract surface (`contract.ts`).
- **Production verification:** no running service — the declared local gate is the receipt; publish runs through the manual workflow_dispatch CI when the owner chooses
- **Evidence driver:** n/a: no artifact-capture driver declared — a criterion naming `artifact: screenshot|video|state-snapshot` fails closed with a `manual:` label; no product-surface intent command either
- **Decision records:** unit-ledger decisions.md first; a cross-unit decision is promoted per docs/architecture/ARCHITECTURE.md § Promoting a decision (guide laws / ARCHITECTURE.md / ARCHITECTURAL_INVARIANTS.md)
- **API posture:** safer-API — reject misuse at the boundary with typed errors carrying their cause, never exception-first across module edges

**Verification-criteria catalogue.** What "done" means *at this project* — per-surface acceptance criteria, review passes per surface type, gate commands, docs coverage, captures, manual checks — lives in [`docs/workflow/VERIFICATION_CRITERIA.md`](docs/workflow/VERIFICATION_CRITERIA.md) with its provenance per criterion. Triage and execution consume the catalogue and never invent acceptance criteria silently.

---

## Workflow conventions (the skills read this)

The full conventions every skill reads — discovery, documentation currency, state and invariants, forge formatting, notation, branch/PR rules, the question protocol, the open-question ledger, substrate declines, and the adaptive lane — live in
[docs/workflow/WORKFLOW_CONVENTIONS.md](docs/workflow/WORKFLOW_CONVENTIONS.md).
Read it when starting any task on this project; this project's [Inviolable rules](#inviolable-rules) are stated below.

**Shell-tool discipline (re-decided every turn).** Manual invocation runs `bun` before `node` and search runs `rg` before `grep`; both stay legitimate as the documented fallback — check availability once per session, never assume it.

---

## Commands

The agentic workflow refers to the **verification gate** generically; it is defined once here.

```bash
bun run check        # verification gate: bun run typecheck + bun lint + pi-roam plugin check
bun run test         # test suites: unit (test/*.test.ts) + page (test/*.test.tsx)
bun run build        # bun build → dist/
bun run format       # biome format

# Verification gate (must pass before every commit):
bun run check && bun run test
```

**Gate receipt.** The lane does not call the gate bare: it runs it through `runner gate-receipt run`, so the run that goes green is also the machine evidence a review and the merge gate read. The gate script is this repository's own:

```text
gate receipt | scripts/local-gate.ts — writes a `local-gate-result@1` document when invoked with `--json <path>`; one step per chained gate command, exits with the gate's own code
```

**Gate integrity floor.** A green receipt is judged by what it actually ran:

- **No masking of truncation.** A gate step may not pass while executing a fraction of its suite; `bun test` prints how many tests ran and a step whose count drops is a defect even when its exit is 0.
- **Runtime and environment parity with CI is declared, not assumed.** The `pi-roam plugin check` step requires Node ≥ 26.15.1. This machine has it via `fnm` (default `v26.15.1`) but the shell's stock `node` is 26.13.0 — export the fnm path before the gate (`PATH="$HOME/.local/share/fnm/node-versions/v26.15.1/installation/bin:$PATH"`) so `bun run check` runs fully green here; the publish CI (`workflow_dispatch`) runs on the release host.

**Bypassing the gate.** `--no-verify` is sanctioned only as "run the gate yourself, then commit". What the installed hooks run beyond the gate:

```text
hook step                    | in the gate? | what a bypass silently skips
git identity gate (pre-commit) | no         | an unverified author/committer identity lands
secret scan (pre-push)         | no         | a secret-bearing push range is never scanned
```

## Performance commands

```
- bench: none            # no benchmark harness declared
- profile: none          # no profiler workflow declared
- complexity-lint: bun lint   # Biome via the pi-roam biome plugin config
- noise-band: ±5%
```

## Architecture

This project's architecture is documented in `docs/architecture/ARCHITECTURE.md`. The workflow is **architecture-agnostic** — it records this project's pattern and dependency-direction rules rather than imposing one. Long-lived cross-cutting rules, when any are declared, live in `docs/architecture/ARCHITECTURAL_INVARIANTS.md`.

## Inviolable rules

The laws no session may violate. One row per law; every row says how it is enforced.

- **Issue-backed units:** every feature and fix is named by its GitHub issue — unit folder `docs/features|fix/<issue#>-<slug>/`, branch `feat|fix/<issue#>-<slug>/`, PR body closing it with `Closes #N`. No issue, no unit. `enforced by: the lane's triage (unit naming) and the fix table's issue column; the PR template's Closes line`
- **Backward compatibility — N-1 minor of the Pi Roam peer:** the published plugin keeps working against the declared peer range (`@earendil-works/pi-roam ^1.10.0`); a surface is superseded only by the change that replaces it. `enforced by: review-change reads this row as the project's compatibility policy; changesets gate the release`
- **Dependencies:** justify every new dependency, prefer the platform and the standard library, and pin versions exactly. `enforced by: bun.lock + the review's dependency axis`
- **Honesty to the user:** never hide a real limitation (limits, reductions, restrictions) — disclose it in the output. `soft-by-design: no check can decide what a disclosure omits`
- **Secrets:** never commit a secret — the key travels through Pi Roam's Secrets store, and declares where this project keeps them in `.gitignore` §`# START: Secrets` … `# END: Secrets`; a path declared there and found **tracked** is a typed fail-closed finding. `enforced by: the pre-push secret scan (.agentic-workflow/hooks/secret-scan.sh); the scan's declared level is owned by .agentic-workflow/hooks/README.md`
- **Worktree namespace:** a worktree never lives under git's `.git/worktrees/` namespace (`git worktree prune` deletes it recursively, exit 0, no warning); keep them in a legal home such as `.worktrees/<flat-branch-name>` (git-ignored) and audit before pruning. `enforced by: the worktree audit before any prune`
- **Docs language:** every committed artifact in English, whatever language the work was requested in — the conversation language never decides. `enforced by: review-change flags a translated sibling; the charter's i18n slot`

## Testing philosophy

Prefer integration and behavior tests over heavy mocking and snapshot-heavy testing. Test behavior, not implementation detail; state the required test layer in the unit's SPEC.

- **Where tests live:** `test/*.test.ts` (unit — server, catalog, sanitizer, media, usage) and `test/*.test.tsx` (page — the web facet under pi-roam's componentPage kit, a real Chromium); the unit suite runs under bun, the page suite on Node's test runner (`test:page`), and `test:node` proves the unit suite on Node too. A suite that protects `src/` code lives in `test/` beside the module it judges.
- **Pin-first:** uncovered `src/` code gets a characterization test before the change that touches it (`skills/unit-lane` tests reference owns the exact rules).

**Test economy and gate wall.** The project's test-economy contract lives in `docs/workflow/TEST_ECONOMY.md`; fill its declaration block before a unit optimizes or widens the gate. The workflow's test-integrity rules (no weakened, deleted or skipped assertion; obligation tags; justification line; deletion authority) are owned by its tests reference.

## Naming conventions

| Type | Convention |
|---|---|
| Source files | `kebab-case.ts` (`nan-usage.ts`, `openai-compat-sanitizer.ts`) |
| React components / webs | `PascalCase` symbols in `src/web/` (`UsageCard`, `AnswerFoot`) |
| Directories | `kebab-case` (`nan-dedicated/`) |
| Tests | `*.test.ts(x)` in `test/`, named after the surface (`web-settings.test.tsx`) |
| Branches | `feat/<issue#>-<slug>` · `fix/<issue#>-<slug>` |

## Feature workflow

Every feature is backed by a **GitHub issue** (`gh issue create`), and the unit doc is cut from the issue. Features produce one `SPEC.md` (from `docs/features/_TEMPLATE/SPEC.md`), registered in the `## Features` table of `docs/ROADMAP.md`. The lane flow:

1. **Issue + unit doc** — create `docs/features/<issue#>-<slug>/SPEC.md` from the template
2. **Triage** — the lane conductor (`/unit-lane` / `workflow-status`) returns a deterministic ordered list of steps (research, design, plan, implement, tests, evidence, review, docs, release — some skipped by triage)
3. **Catalog steps** — each step runs as an atomic gate/commit via `execute-phase` (the diff-size guard bites when the budget is exceeded → re-triage)
4. **Evidence** — verify each acceptance criterion: what was run, exit status/digest, observed output, verified-by
5. **Review** — independent review pass; findings classified (fix-now / replan-in-unit / decision-required / proposal / ignore)
6. **Release** — version bump + changeset fragment (`bun run changeset`) when the surface is consumer-visible
7. **PR** — open with `Closes #N`; flip the roadmap row to `done`

Phases are labelled **`P1, P2, …`** everywhere — in the unit SPEC's Tasks section, evidence rows, and commits — never `S1`/"Steps". The label is `execute-phase`'s argument, so it must stay uniform.

**One step = one session.** Never execute two catalog steps in one conversation on a non-frontier model — a fresh session per step preserves the cheap-execution guarantee.

**Review findings** persist to the unit doc's `## Findings` section for a `spec-by-reference` unit (OPEN rows only — a folded row leaves the table and becomes a `## Log` line), or `review-findings.md` for a legacy unit. Legacy units (`01-…`, `02-…` — opened before issue-backing) keep their shape and legacy numbering; they are never rewritten to migrate.

## Fix workflow

Every fix is backed by a **GitHub issue**. Every NEW fix produces one `SPEC.md` under `docs/fix/<issue#>-<topic>/` (from `docs/fix/_TEMPLATE/SPEC.md`), registered in `docs/fix/README.md` (§ Active fixes):

1. **Issue + unit doc** — `docs/fix/<issue#>-<topic>/SPEC.md`
2. **Triage** — lightweight step list (typically: implement, evidence)
3. **Catalog steps** — atomic gate/commit via `execute-phase`
4. **Evidence** — verify the fix against each acceptance criterion
5. **Review** — independent review pass
6. **PR** — open with `Closes #N`; the fix's tracked issue auto-closes; the row leaves `docs/fix/README.md` only **after** the PR merges

Findings persist to the same carrier rule as feature units.

## Session log

`docs/LOGS.md` is an append-only journal of working sessions — the *why* and the *what-next* git history doesn't record. Written by `/log-session` (manual, works everywhere): run it before `/clear` or closing for the day. **No platform adapter and no fragment carrier are installed** (both declined at bootstrap, 2026-12-24) — direct append is the behaviour; concurrent-session merges of `docs/LOGS.md` are covered by the `agentic-shared-logs` merge driver (`.gitattributes`).

**Context hygiene rule:** end of a catalog step → `/log-session` then a NEW conversation, never compact — compaction re-reads the whole transcript with the current session model exactly when it is most expensive; a fresh conversation is ~free because the unit SPEC's Evidence and Progress log plus the session log already are the persistent memory. Compact only mid-step, for unpersisted state you can't afford to lose; prefer committing WIP + updating the unit's Progress log instead.

**The two memory surfaces are a recorded split, not a duplication.** `docs/LOGS.md` (this section) travels with git — written for people. Engram holds the **local, unit-keyed recall**: the lane saves each unit's goal, acceptance criteria, Evidence outcomes and discoveries, so a fresh session recalls them without re-reading. Neither mirrors the other. Engram is required substrate but never a hard dependency: a missed save is recorded in the unit doc and work continues. Its recall is keyword-bound (a miss is not evidence nothing was saved) and the committed docs stay authoritative.

## PR & branch workflow

- **One PR per unit of work, always against `main`.** Each PR must be independently mergeable: it passes the verification gate and delivers standalone value.
- **Never work on `main` directly.** Create the branch first (`feat/<issue#>-<slug>` or `fix/<issue#>-<slug>`).
- **Never stack PRs.** A PR's base is always the default branch; a too-large feature splits into independently shippable slices.

## Commit format

```txt
feat(<area>): <summary>
fix(<area>): <summary>
chore(<area>): <summary>
docs(<area>): <summary>
```

## Skills

This project uses the agentic workflow skills ([`gtrabanco/agentic-workflow`](https://github.com/gtrabanco/agentic-workflow)):

```sh
npx skills add gtrabanco/agentic-workflow
```

They discover this project's docs (the map above) at runtime and drive the feature/issue workflow.

## Optional review extras

The workflow ships its own review pack, so an external review skill is an extra, never a dependency — nothing is installed without an explicit yes. Every installed extra is registered in the block below (`runner skills register --guide AGENTS.md --name <n> --source <s> --pin <p> --axis <a>` appends the row; `runner skills inventory` reports a row that has gone stale).

```text
review-extras@1
name | source | pin | installed | axis
```

## MCP servers

None declared at project level. Serena was declined at bootstrap (2026-12-24) and Engram is provisioned at the session/host level, not per-project.
