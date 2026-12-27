import { loadUi } from "#lib/i18n.js";
import { localeOfPath } from "#lib/locales.js";
import { loadPickers } from "#lib/picker-labels.js";
import type { LayoutLoad } from "./$types";

export const prerender = true;
export const trailingSlash = "always";

// The header, footer and pickers speak the page's language. Its words are loaded here, before the page renders, and no
// other language's (tasks.md P99-T20).
export const load: LayoutLoad = async ({ url }) => {
    const locale = localeOfPath(url.pathname);
    await Promise.all([loadUi(locale), loadPickers(locale)]);
};
