# decisions — 01-nan-prompt-cache-compat

Append-only open-questions ledger (`open-questions@1`). Format: date | question | resolution.

| Date | Question | Resolution |
|---|---|---|
| 2026-12-22 | Should the peer/dev dependency be bumped past 1.11.0? | Owner answered in the same message: keep 1.11.0 — "don't upgrade versión because it is not published package, first published version will be 1.11.0". No bump, no changeset. |
| 2026-12-22 | Can the issue's step-1 live probe run from this session? | No — no NaN API key is available in the session environment. Resolution: ship `scripts/probe-prompt-cache.ts` and record the probe as owed. Not an open question for the owner; a recorded degradation. |
| 2026-12-22 | Relay seam (`ask`): relay legs or inline execution? | Owner answered: **relay legs** (ask e77e9e3e-956d-4b9d-94f7-abe40366cc3e). Packet `.agentic-workflow/relays/01-nan-prompt-cache-compat/` bootstrapped, `relay check` PASS, leg 1 = phase P1. |
| 2026-12-22 | Which models get the tiers first? | Issue scopes it: "start with the Claude family only (the only one with documented evidence)". No owner input needed. |

```text
path-protection-records@1
kind | paths | phase | date | authority | justification
justification | test/sanitizer-cache.test.ts | P2 | 2026-12-22 | execute-phase | P2's own task names unit tests for cache_control/prompt_cache_retention passthrough; the case lands as a new test file (pre-freeze create)
```

```text
residual-promise@1
surface | consumer | date | owner
(none — the unit adds no surface ahead of its consumer; tiers are consumed the day they land by prompt-cache-tiers.ts)
```
