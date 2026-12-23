// The maker of the NaN plugin's names on the page (`/v1/web`'s `plugin`): its
// component tokens and page slots, each `gtrabanco.nan.<short>`. A module of
// its own, so every page file declaring one imports it without a cycle — the
// transcript plugin's `web-plugin.ts` precedent: one name, one plugin, two
// makers (the shared one in `plugin.ts`, this for the page's own names).

import { plugin } from "@earendil-works/pi-roam/v1/web";

/** The maker of the plugin's names on the page. */
export const nanProviderWeb = plugin("gtrabanco.nan");
