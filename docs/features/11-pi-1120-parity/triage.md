# Triaged steps — pasted verbatim from `agentic-workflow unit-route --triage 11-pi-1120-parity` (2026-12-27)

```text
TRIAGE — 11-pi-1120-parity (feature)
Steps: implement, evidence
Tiers: implement: cheap, evidence: strong
Skipped: research: trivial scope, design: trivial scope, plan: trivial scope, tests: trivial scope, review: trivial scope, docs: trivial scope, release: small scope
Profile: 1 applied, 3 refused (ceremony-profile@1 — AGENTS.md ## Project charter)
Budget: strong
relay: bootstrap-needed — no packet at .agentic-workflow/relays/11-pi-1120-parity
relay-seam: ask (relay.seam; absent = relays) — the question stays open
relay-next: create .agentic-workflow/relays/11-pi-1120-parity/ (charter → docs/features/11-pi-1120-parity/SPEC.md) · ASK the owner: relay legs, or inline `/execute-phase 11-pi-1120-parity P1` · STOP for the answer · on "relay" set `State: Active` in .agentic-workflow/relays/11-pi-1120-parity/status.md then agentic_workflow_dispatch_relay(packet: ".agentic-workflow/relays/11-pi-1120-parity", leg: "1") as the final action · legs: 1 = 0 phases + 1 coherence review · final duty (coherence-review leg): push the branch, open the PR with `Closes #<issue>` and the unit doc as verification record, post the `/review-change` receipt at the PR head, record `Review: receipt current at <40-hex>[ · pr <url>]`, and run `runner relay check 11-pi-1120-parity` to PASS before writing `State: Complete`
```

Risk tier (`agentic-workflow ceremony tier classify`, 2026-12-27): `standard`,
reason_kind `executable-content`, signals `[]`, task_size `understood +
contained risk + resumable-from-diff`.
