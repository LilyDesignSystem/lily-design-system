import { createRawSnippet, type Component } from "svelte";

// The components and props that the server-render test (render.ssr.ts) and the hydration test
// (browser-tests/hydrate.browser.ts) share, so both render each component the same way (tasks.md P75-T3).

export const modules = Object.fromEntries(
    Object.entries(import.meta.glob<{ default: Component }>("../components/*/*.svelte")).filter(
        // The component itself (Alert/Alert.svelte), not its stories or a test fixture beside it.
        ([path]) => /\/([A-Za-z0-9]+)\/\1\.svelte$/.test(path),
    ),
);

export const nameOf = (path: string) => path.split("/").at(-1)!.replace(".svelte", "");

export const snippet = createRawSnippet(() => ({ render: () => "<span>content</span>" }));

// A component renders with no props at all unless it is listed here: these have props they cannot render without
// (a required snippet, a list, a theme), and get the least that satisfies them.
export const REQUIRED: Record<string, Record<string, unknown>> = {
    InternationalPatientSummarySection: { section: "problems", heading: "Problems" },
    InternationalPatientSummary: {
        label: "Summary",
        requiredHeadings: {
            medications: "Medications",
            allergies: "Allergies",
            problems: "Problems",
        },
        omittedLabel: "Not included",
    },
    Pictogram: { icon: snippet },
    SplitView: { label: "Split", primary: snippet, secondary: snippet },
    ThemeProvider: { theme: {}, children: snippet },
    TransferList: {
        label: "Transfer",
        sourceLabel: "Available",
        targetLabel: "Chosen",
        source: snippet,
        target: snippet,
    },
    WheelPicker: { label: "Hours", options: [] },
};
