// Collapsible's closed-height cases (tasks.md P96-T26; the Roadmaps DHCW tracker, "Give Collapsible a predictable closed
// height"): the same props for the server render (ssr-tests/collapsible-closed-height.ssr.ts), which writes the HTML, and
// the browser test (collapsible-closed-height.browser.ts), which hydrates it. English and Welsh, as text and as markup.
import { createRawSnippet } from "svelte";

const content = createRawSnippet(() => ({
    render: () => "<p>Rhagor o wybodaeth / More information</p>",
}));
const chevron = createRawSnippet(() => ({
    render: () =>
        '<span class="roadmap-summary"><span>Dangos manylion y map ffordd</span> <svg aria-hidden="true" focusable="false" viewBox="0 0 16 16" width="16" height="16"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></span>',
}));

export const COLLAPSIBLE_CASES: Record<string, Record<string, unknown>> = {
    english: { summary: "Show roadmap details", children: content },
    welsh: {
        summary: "Dangos manylion y map ffordd a’r sefydliadau sy’n ei arwain",
        children: content,
    },
    "welsh markup": { summary: chevron, children: content },
};
