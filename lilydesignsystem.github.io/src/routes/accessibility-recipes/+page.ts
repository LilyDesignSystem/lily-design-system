import raw from "#lib/content/accessibility-recipes.md?raw";
import { renderDoc } from "#lib/render-doc.js";

export const prerender = true;

export function load() {
    // The canonical page is docs/accessibility-recipes/index.md (tasks.md P50-T16), copied here by bin/sync.
    return { html: renderDoc(raw, "docs/accessibility-recipes/") };
}
