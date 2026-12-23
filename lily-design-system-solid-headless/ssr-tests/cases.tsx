import type { Component } from "solid-js";

// The components and props that the server-render test (render.ssr.tsx) and the hydration test (hydrate.hydrate.tsx)
// share, so both render each component the same way (tasks.md P75-T3).

export const modules = Object.fromEntries(
    Object.entries(import.meta.glob<Record<string, unknown>>("../components/*.tsx")).filter(
        // The component itself (components/Alert.tsx), not its tests.
        ([path]) => /\/[A-Za-z0-9]+\.tsx$/.test(path),
    ),
);

export const nameOf = (path: string) => path.split("/").at(-1)!.replace(".tsx", "");

export const componentOf = (module: Record<string, unknown>, name: string) =>
    (module.default ?? module[name]) as Component<Record<string, unknown>>;

// A component renders with no props at all unless it is listed here: these have props they cannot render without,
// and get the least that satisfies them.
export const REQUIRED: Record<string, Record<string, unknown>> = {
    BodyMap: { label: "Body", regions: [] },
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
