---
type: fix
---

Lower the Pi Roam peer range from `^1.11.0` to `^1.10.0`: the plugin's code uses no host API introduced in 1.11 (the 1.11 catalog compat fields are inert data older hosts ignore), so installs on Pi Roam 1.10.0 were refused only by the peer gate. Dev dependency stays pinned at 1.11.0, the verified line.
