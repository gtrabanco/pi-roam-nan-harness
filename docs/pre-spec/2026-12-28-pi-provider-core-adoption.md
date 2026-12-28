# pre-spec — pi-provider-core-adoption (2026-12-28)

Source: the owner's lane invocation `unit-lane --from-issue #13`; the request's
words are GitHub issue #13 ("Adopt pi-provider-core as the engine — the repo
keeps only the NaN catalog (deprecates #11)", gtrabanco/pi-roam-nan-harness
labels none, body read through the guarded forge read this session).

```text
pre-spec@1
id | 2026-12-28-pi-provider-core-adoption
request | "use relay legs to make the feature" (owner message dispatching /unit-lane --from-issue #13)
shape | feature
elicitor | qdiv0/unlimited:z.ai/glm-5.3-flash
implementer | qdiv0/subscription:deepseek/deepseek-v4.1-flash-1214 (relay legs, commands.execute-phase route)
questions | Q1 — resolved from the issue's own fold rule before triage (decision D1 in docs/features/13-pi-provider-core-adoption/decisions.md); provenance search preceded it
```

## Checklist (evidence-only; provenance receipts in the unit folder's sources.md)

- [x] FEA-01 user-scenario: the actor is the installing NaN subscriber using
      Pi Roam — observed via the plugin's unchanged surfaces (kind sign-in,
      models, usage, audio, images) now served by the core engine; issue AC4:
      "the kind still signs in; test/server.test.ts and the componentPage
      suite assert against the assembled plugin, not stubs".
- [x] FEA-02 non-goals: the issue bounds them (no core edits, no npm-source
      publication, no derived rates, no new capabilities) — SPEC Non-goals.
- [x] FEA-03 observation: gate + suites + `rg` sweeps per AC; validators in
      the Tasks section.
- [x] DEP-01 version-target: exact pin `pi-provider-core@1.12.1` (npm view
      2026-12-28: latest); kit devDep exact `1.12.0` per the issue risk row.
- [x] DEP-02 removal-cost: one new runtime dep, justified by the issue
      ("that is the whole point"); reversible by reverting lockfile + module
      restores — but the module deletion makes reversion a re-planned unit,
      recorded as accepted (the issue's intent is one-way migration).
- [x] ANY-01 lane-collision: no open unit occupies this surface (roadmap §
      Features: rows 01/02/3/11 done; fixes table empty).
- [x] ANY-02 reversibility: reversible by reverting its own diff (no data
      migration, no external state), recorded.
- [x] REF-01 held-constant: the plugin's observable behavior — same kind,
      same sign-in, same catalog rows and notes, same env families; parity
      tests + note-count diff pin it.
- [x] REF-02 boundary: the module split `plugin facets → src/ core` is
      replaced by `facets → pi-provider-core` (prose-only boundary updated in
      the docs step; no lint rule exists in this stack).

## The one question, resolved from provenance before triage

Q1 (the only ask-eligible row after the checklist): which of the two
un-published rate tiers (Claude 1-hour cache, GPT long-context) may fold this
unit? — the issue's deltas notes already order it: re-verify before folding;
until then the recorded values stay with an owed marker. Decision D1 cites the
issue sentences verbatim; no owner turn was needed (the request itself
answered it — provenance tier 0).

Family note: elicitor and executor families differ (glm-5.3-flash vs
deepseek-v4.1-flash-1214) — no same-family degradation.
