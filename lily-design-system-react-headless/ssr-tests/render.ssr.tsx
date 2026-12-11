import { createElement, type ComponentType } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";

// Server rendering (tasks.md P75-T3): every component is loaded and rendered with react-dom/server in plain Node, where
// there is no window or document. A component that reads a browser API when its module loads, or while it renders,
// throws here, as it would in a consumer's Next.js, Remix or other server render.

const modules = Object.fromEntries(
    Object.entries(import.meta.glob<Record<string, unknown>>("../components/*.tsx")).filter(
        // The component itself (components/Alert.tsx), not its stories or tests.
        ([path]) => /\/[A-Za-z0-9]+\.tsx$/.test(path),
    ),
);

// A component renders with no props at all unless it is listed here: these have props they cannot render without,
// and get the least that satisfies them.
const REQUIRED: Record<string, Record<string, unknown>> = {
    BodyMap: { label: "Body", regions: [] },
    InternationalPatientSummary: {
        label: "Summary",
        requiredHeadings: {
            medications: "Medications",
            allergies: "Allergies",
            problems: "Problems",
        },
        omittedLabel: "Not included",
    },
    KbdShortcut: { keys: ["Ctrl", "K"] },
    RepeatableFieldset: {
        legend: "Medicines",
        items: [],
        onItemsChange: () => {},
        newItem: () => ({}),
        itemLegend: (n: number) => `Medicine ${n}`,
        addLabel: "Add",
        removeLabel: (n: number) => `Remove ${n}`,
        renderItem: () => null,
    },
    ThemeProvider: { theme: {}, children: "content" },
    Visible: { children: (visible: boolean) => String(visible) },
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
                Object.keys(modules).some((path) => path.endsWith(`/${name}.tsx`)),
                name,
            ).toBe(true);
    });

    for (const [path, load] of Object.entries(modules)) {
        const name = path.split("/").at(-1)!.replace(".tsx", "");
        test(name, async () => {
            const module = await load();
            const component = (module.default ?? module[name]) as ComponentType<
                Record<string, unknown>
            >;
            expect(component, "a default or named export").toBeTruthy();
            const html = renderToString(createElement(component, REQUIRED[name] ?? {}));
            expect(typeof html).toBe("string");
        });
    }
});
