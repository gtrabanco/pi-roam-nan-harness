# Verification criteria catalogue

> Filled from the project charter at bootstrap (2026-12-24). `/audit-docs` audits its coverage — placeholder cells and provenance-less rows are findings, never a silent pass.

The project's own answer to **what "done" means beyond the workflow's generic baseline**: which acceptance criteria exist at project level, which review passes apply per surface type, and the framework-specific gate commands a "done" unit must carry. Triage and execution consume this catalogue; they **never invent a criterion silently** — a criterion absent from the catalogue is added with a recorded decision, or recorded as a dated assumption, or the unit asks.

## Provenance (mandatory per criterion)

Every row carries exactly one provenance value from this closed set — a row
without one is a defect the audit reports:

| Provenance | Meaning | Who may change it |
|---|---|---|
| `workflow-generic` | The workflow's own baseline (unit doc evidence, the declared gate, review-change's findings) — inherited, not re-declared | Only the workflow's own release; a target project never edits these rows |
| `project-declared` | A decision this project's owner made (framework gate commands, docs coverage thresholds, required captures) | The owner, via a recorded decision (the unit's `decisions.md` or an explicit instruction) |
| `stamped assumption (dated)` | A default an agent proposed and the owner accepted-or-left in a hurry — written `stamped assumption (<YYYY-MM-DD>)`, re-confirmed by the first unit that needs it, then promoted to `project-declared` or discarded | Any unit, by surfacing the assumption and recording the owner's answer |

## Criteria

| Criterion | Applies to (surface type) | Provenance | Source / authority | Notes |
|---|---|---|---|---|
| Type-check + test suite green before every commit | code | workflow-generic | agent guide §Commands | the declared gate: `bun run check` + `bun run test` |
| Page tests green for every web-facet surface change | UI (webs) | project-declared | charter answered 2026-12-24 (bootstrap interview) | `bun run test:page` covers `src/web/` via pi-roam's componentPage kit in a real Chromium (node testing/register) |
| Uncovered `src/` code pinned before it changes | code | project-declared | charter answered 2026-12-24 (bootstrap interview, TST-02 pin-first) | a characterization test precedes the change |
| Catalog facts cite their measured source | catalog (`src/nan-catalog*`) | project-declared | charter answered 2026-12-24; precedent: MANUAL_OVERRIDES provenance sentences (unit 01) | a model fact without a source citation is a finding |
| Consumer-visible surface changes add a changeset fragment | release | project-declared | charter answered 2026-12-24 (standing requirements) | `bun run changeset`; the publish CI consumes fragments |
| Plugin installs and the README quick-start is accurate | docs | project-declared | charter answered 2026-12-24 (documentation currency rule) | install path = git source until ERNDL-1375 resolves |

## Review passes per surface type

| Surface type | Review passes that apply | Project-specific additions |
|---|---|---|
| code | the generic pack | none |
| UI (webs) | the generic pack + review-design | none |
| docs | the generic pack | none |

## Review passes per surface type

Which of the workflow's review passes apply to each surface this project
carries — record the project's own additions beside the generic ones, never
instead of them:

| Surface type | Review passes that apply | Project-specific additions |
|---|---|---|
| `<code>` | `<the generic pack + which>` | `<framework/stack passes, or none>` |
| `<UI>` | `<the generic pack + which>` | `<design/a11y expectations, or none>` |
| `<docs>` | `<the generic pack + which>` | `<coverage/captures expectations, or none>` |

## Non-technical owners
