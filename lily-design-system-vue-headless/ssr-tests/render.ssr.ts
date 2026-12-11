import { createSSRApp, h, type Component } from "vue";
import { renderToString } from "vue/server-renderer";
import { describe, expect, test } from "vitest";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with vue/server-renderer in plain Node,
// where there is no window or document. A component that reads a browser API when its module loads, or while it
// renders, throws here, as it would in a consumer's Nuxt or other server render.

const modules = import.meta.glob<{ default: Component }>("../components/*.vue");

// A component renders with no props at all unless it is listed here: these have props they cannot render without,
// and get the least that satisfies them.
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
    QuantityInputDiv: {
        label: "Dose",
        magnitudeLabel: "Amount",
        units: [{ value: "mg", label: "mg" }],
    },
    ThemeProvider: { theme: {} },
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
                Object.keys(modules).some((path) => path.endsWith(`/${name}.vue`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = path.split("/").at(-1)!.replace(".vue", "");
        test(name, async () => {
            const { default: component } = await load();
            const app = createSSRApp({ render: () => h(component, REQUIRED[name] ?? {}) });
            // Vue reports a render error to its handler; make it fail the test.
            app.config.errorHandler = (error) => {
                throw error;
            };
            const html = await renderToString(app);
            expect(typeof html).toBe("string");
        });
    }
});
