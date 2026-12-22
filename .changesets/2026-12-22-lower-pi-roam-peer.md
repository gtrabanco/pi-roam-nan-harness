---
type: fix
---

Lower the Pi Roam peer range from `^1.11.0` to `^1.10.0`, and keep server-only modules out of the web facet's bundle: the Make form named the sign-in flow through `src/server/sign-in.ts`, which pulled `pi-roam/v1/server` (via the auth and secrets plugin contracts) into a web facet the bundler refuses. The form now names the flow with the web-safe `flowOf(NanModels)`; the server half still runs it.
