# Active fixes

Index of in-progress and pending fixes. Merged fixes are removed from this
table — history lives in git log + closed issues.

## Status legend

- `pending` — SPEC drafted, branch not yet open
- `in-progress` — branch open, work ongoing
- `done` — built, PR open, awaiting merge (merge state lives in the forge — same
  meaning as the roadmap's `done`); the row is removed only **after** the PR merges

## Active

| Folder | Topic | Status | Depends on | Issue |
| ------ | ----- | ------ | ---------- | ----- |
| [16-usage-widget-pin-persistence](16-usage-widget-pin-persistence/SPEC.md) | the usage widget's rail pin survives a reload (`stored` slot + full-page reload test) | in-progress | none | [#16](https://github.com/gtrabanco/pi-roam-nan-harness/issues/16) |
| [17-nan-usage-programmatic](17-nan-usage-programmatic/SPEC.md) | `/nan-usage` programmatic: the composer command opens the figures card page-side, the worker prompt stops routing the bare command to the `usage` tool | in-progress | none | [#17](https://github.com/gtrabanco/pi-roam-nan-harness/issues/17) |

---

## Conventions

- Folder: `docs/fix/<issue-number>-<topic>/`
- Branch: `fix/<issue-number>-<topic>`
- Every fix has a tracked issue in the project's forge; the PR closes it via
  `Closes #<n>` (or the forge's equivalent auto-close convention).
- The row is removed from this table only **after** the PR merges — do not
  maintain history here.
- See `_TEMPLATE/SPEC.md` for the spec format.
- Workflow rules: the `execute-phase` skill's `--fix` mode (wherever your
  agent installed the skills).
