---
type: fix
---

Lower the Pi Roam peer range from `^1.11.0` to `^1.10.0`; keep server-only modules out of the web facet's bundle (the Make form named the flow through `src/server/sign-in.ts`, pulling `pi-roam/v1/server` into a bundle that refuses it); import `useState` in `web.tsx` (the web facet crash "Can't find variable: useState" on opening the provider's page); fix the Settings face's two dead readings — the window row calling `t.usageWindowDays(...)` (now `t("usageWindowDays", n)`), and the Refresh action bound to a non-existent `edit` tick (now the Usage tick's own `refreshUsage`), plus the missing `usageRefreshing` message; add the page stand-in e2e suite (`test/web-settings.test.tsx`, run by `npm test` through `test:page`) and include `*.tsx` in the tsconfig so `tsc` checks the web facet; the Make form proposes the provider's default name `NaN Builders`.
