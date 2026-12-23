import type { Component } from "vue";

// The components and props that the server-render test (render.ssr.ts) and the hydration test (hydrate.hydrate.ts)
// share, so both render each component the same way (tasks.md P75-T3).

export const modules = import.meta.glob<{ default: Component }>("../components/*.vue");

export const nameOf = (path: string) => path.split("/").at(-1)!.replace(".vue", "");

// A component renders with no props at all unless it is listed here: these have props they cannot render without,
// and get the least that satisfies them.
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
    QuantityInputDiv: {
        label: "Dose",
        magnitudeLabel: "Amount",
        units: [{ value: "mg", label: "mg" }],
    },
    ThemeProvider: { theme: {} },
    WheelPicker: { label: "Hours", options: [] },
};
