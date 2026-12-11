import { createRawSnippet, type Component } from "svelte";
import { render } from "svelte/server";
import { describe, expect, test } from "vitest";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with svelte/server in plain Node, where
// there is no window or document. A component that reads a browser API when its module loads, or while it renders,
// throws here, as it would in a consumer's SvelteKit, Astro or other server render.

const modules = Object.fromEntries(
    Object.entries(import.meta.glob<{ default: Component }>("../components/*/*.svelte")).filter(
        // The component itself (Alert/Alert.svelte), not its stories or a test fixture beside it.
        ([path]) => /\/([A-Za-z0-9]+)\/\1\.svelte$/.test(path),
    ),
);

const snippet = createRawSnippet(() => ({ render: () => "<span>content</span>" }));

// A component renders with no props at all unless it is listed here: these have props they cannot render without
// (a required snippet, a list, a theme), and get the least that satisfies them.
const REQUIRED: Record<string, Record<string, unknown>> = {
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

describe("server render", () => {
    test("there is no DOM here", () => {
        expect(typeof window).toBe("undefined");
        expect(typeof document).toBe("undefined");
    });

    test("every component is covered", () => {
        expect(Object.keys(modules).length).toBeGreaterThan(480);
        for (const name of Object.keys(REQUIRED))
            expect(
                Object.keys(modules).some((path) => path.endsWith(`/${name}.svelte`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = path.split("/").at(-1)!.replace(".svelte", "");
        test(name, async () => {
            const { default: component } = await load();
            const { body } = render(component, { props: REQUIRED[name] ?? {} });
            expect(typeof body).toBe("string");
        });
    }
});
