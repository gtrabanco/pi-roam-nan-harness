# Capability inventory

> The maintained list of this project's **cross-cutting subsystems** and **roles** —
> the substrate the lane's `design` catalog step's *Integration closure* walks.
> Seeded by `/init-workspace` from discovery + the consent round (2026-12-24);
> extended by `execute-phase` whenever a phase introduces a subsystem or role;
> freshness-checked by `product-audit`. A row marked `no` is as load-bearing as
> one marked `yes` — it tells the designer what does NOT exist yet.

## Roles

| Role | Description | Granted where |
|---|---|---|
| NaN subscriber (end user) | Installs the plugin, signs in with a NaN API key, authorizes roles | Pi Roam provider make form + the connection's role authorizations (`use`, `audio`, `refresh`/`widget`) — `src/server/sign-in.ts`, `src/server/credentials.ts` |
| Owner (maintainer) | Publishes releases, owns the forge, seeds labels | git push rights + the manual `workflow_dispatch` publish workflow (`.github/workflows/publish.yml`) |

## Cross-cutting subsystems

Candidate rows evaluated against a Pi Roam provider plugin (2026-12-24); rows the project type cannot carry were deleted without a question (audit log over a stateless proxy, notifications, billing — billing is the NaN platform's concern, read-only through usage).

| Subsystem | Exists | Surfaces / entry points | Evidence |
|---|---|---|---|
| Authentication | yes | NaN kind sign-in flow (API key) + per-request `authorize` from the Secrets store | `src/server/sign-in.ts`, `src/server/credentials.ts` (`authorize`, `adoptCredential`); role holds via `getThingWith(NanModels, …, "use"/"audio"/"refresh")` in `src/worker/*` |
| ACL / permissions | yes | Pi Roam role kind ticks (`use`, `audio`, `refresh`, `widget`) gate the tool/plugin surfaces | `worker.ts` (`nanProviderPlugin.id("audio")`), `src/worker/usage-tool.ts`, `src/worker/audio-tools.ts`, the `widget` tick in the kind declaration |
| Navigation (menus, dashboard) | partial | Pi Roam-hosted surfaces only: connection Settings face, coding-rail usage section, composer chip — no own menu/route table | `src/web/usage.tsx`, `src/web/web-plugin.ts` |
| Notifications (email, push, in-app) | no | — | a plugin facet has no delivery channel; nothing inspected beyond the host's own UI |
| Search | no | — | no index or query entry point exists in the tree |
| Audit log / activity trail | no | — | stateless proxy; no append-only log surface (usage snapshot is a transient cache, `src/server/usage.ts`) |
| Settings / preferences | yes | connection settings + one page slot (`gtrabanco.nan.widget-shown`) the pin switch writes | `src/web/usage.tsx` (Settings face, pin), `.pi/` telemetry apart |
| Background jobs / scheduling | no | — | no queue/cron entry; refresh is on-demand per `refreshUsage` |
| File / media storage | partial | transient media files (generated images, spoken audio) surfaced inline; no upload flow or bucket client | `src/web/media.ts`, `src/worker/audio-tools.ts` |
| i18n / localization | no | — | no locale files or switch exist; English strings |
| Feature flags | no | — | no flag store or decision-point reads (per-model compat flags in the catalog are data, not flags) |
| Public API / integrations | yes | publishes `./contract` + the plugin itself; provider contract typed in `contract.ts` | `package.json` `exports`, `contract.ts`, `plugin.json` |
| Billing / payments | no | — | billing is the NaN platform's; the plugin reads usage/balance only (`src/nan-usage-data.ts` — the NaN quota table injected into the core's usage module) |
