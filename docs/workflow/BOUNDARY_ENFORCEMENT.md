# Boundary enforcement

> Written by `runner materialize apply`, never by hand. One row per declared
> boundary; `artifact` is the rule path or the forge reference, `—` for a
> declined row. `materialize check` (docs audit check 17) reads this record
> against the charter's `Architectural boundaries` slot.

```text
boundary-enforcement@1
```

| boundary | enforcement | outcome | artifact | recorded |
|---|---|---|---|---|
| plugin facets | prose-only | declined | — | 2026-12-24 |

The `plugin facets` boundary (server / worker / web facets over `src/` core) is
recorded prose-only by recorded decision (2026-12-24): the stack carries no lint
boundary rule today. When a mechanism (a lint rule, a dependency-analysis job)
is added, land it here through `runner materialize apply` and flip the charter
slot to `machine: <mechanism>`.

The `Evidence driver` slot is declared `n/a:` (no artifact-capture driver), so
plan/report both list it as the honest undeclared residual — any criterion
demanding an artifact fails closed `manual:` until a driver is declared.
