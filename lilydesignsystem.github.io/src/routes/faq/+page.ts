import raw from "#lib/content/FAQ.md?raw";
import { groupQuestions } from "#lib/faq-groups.js";
import { renderDoc } from "#lib/render-doc.js";

export const prerender = true;

export function load() {
    // The canonical page is docs/faq/index.md (tasks.md P53-T9), copied here by bin/sync.
    return { html: groupQuestions(renderDoc(raw, "docs/faq/")) };
}
