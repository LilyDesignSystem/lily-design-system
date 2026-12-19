// Visible names for the fieldset groups (tasks.md P85-T24): a group named by a <legend> written inside it, or by
// aria-labelledby, needs no label prop and renders no aria-label that would override the legend; a group with no name at
// all is still warned about, and an empty label renders no aria-label. The same tests as Svelte's.
import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const NAMES = [
    "CheckboxGroup",
    "ColorRadioGroup",
    "EmojiCharacterRadioGroup",
    "FiveFaceRatingRadioGroup",
    "FiveStarRatingRadioGroup",
    "NetPromoterScoreRadioGroup",
    "RadioGroup",
    "RedAmberGreenRadioGroup",
    "RedOrangeYellowGreenBlueRadioGroup",
];

// Lazy, so only each component loads, never a story beside it.
const modules: Record<string, () => Promise<{ default: ComponentType<Record<string, unknown>> }>> =
    // @ts-expect-error Vite provides import.meta.glob; this package does not load its types.
    import.meta.glob(["./*Group.tsx"]);

async function show(name: string, props: Record<string, unknown>, legend?: string) {
    const Subject = (await modules[`./${name}.tsx`]()).default;
    render(<Subject {...props}>{legend ? <legend>{legend}</legend> : <div />}</Subject>);
    await settled();
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});
const group = () => document.querySelector("fieldset")!;
/** Effects and microtasks have run. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
const warned = () => warn.mock.calls.flat().join(" ").includes("has no accessible name");

describe.each(NAMES)("%s", (name) => {
    test("a <legend> inside names it: no label prop, no aria-label, no warning", async () => {
        await show(name, {}, "Ward");
        expect(group().querySelector(":scope > legend")?.textContent).toBe("Ward");
        expect(group().hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });

    test("aria-labelledby names it: no aria-label, no warning", async () => {
        await show(name, { "aria-labelledby": "heading" });
        expect(group().getAttribute("aria-labelledby")).toBe("heading");
        expect(document.querySelectorAll("[aria-labelledby]")).toHaveLength(1);
        expect(group().hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });

    test("a label prop still names it with aria-label", async () => {
        await show(name, { label: "Ward" });
        expect(group().getAttribute("aria-label")).toBe("Ward");
        expect(warned()).toBe(false);
    });

    test("with no name at all, or an empty label, it warns and renders no aria-label", async () => {
        await show(name, { label: "" });
        expect(group().hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(true);
    });
});
