## 2026-12-24T18:48:49Z — feat/3-pi-111-parity-adoption — narrative
- **Commits:** 27 (`623a1afb…1a0423ea`)
- **Files:** 99 files
- **Summary:** Consulting session (no code change): how to configure Pi Roam on the VPS so it is reachable through the Tailscale IP/hostname. Studied the base public-address plugin of @earendil-works/pi-roam inside the repo's node_modules tree.
- **Decisions:** No code changes. Recommendation recorded: Pi Roam matches requests against the Host header, so add the MagicDNS name (e.g. vps.tailXXXX.ts.net) as a host name in the public-address plugin (Settings -> Add a host name, or the worker's configure tool) instead of the raw 100.x.y.z IP; expose the server with tailscale serve --bg --https=443 http://localhost:8799 for valid *.ts.net TLS (the plugin feeds its public address as https://<hostname>). The Host header must match exactly or requests off localhost are refused.
- **Next:** On the VPS: ensure tailscale is up, run tailscale serve --bg --https=443 http://localhost:8799, add the MagicDNS hostname in the public-address plugin, then verify with pi-roam status and open https://vps.tailXXXX.ts.net from another tailnet device.
