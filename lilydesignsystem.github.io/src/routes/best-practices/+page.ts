import raw from "#lib/content/best-practices.md?raw";
import { renderDoc } from "#lib/render-doc.js";

export const prerender = true;

export function load() {
    // The canonical page is docs/best-practices/index.md (tasks.md P50-T16), copied here by bin/sync.
    return { html: renderDoc(raw, "docs/best-practices/") };
}
