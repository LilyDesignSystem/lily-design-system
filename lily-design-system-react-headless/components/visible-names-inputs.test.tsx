// Visible names for the inputs (tasks.md P85-T24, after P85-T6): an input named by a <label for>, a wrapping <label> or
// aria-labelledby needs no label prop, renders no aria-label that would override the visible text, and is not warned
// about; an input with no name at all still is. The same tests as Svelte's.
import { render } from "@testing-library/react";
import { createRef } from "react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const NAMES = [
    "AngleSliderRangeInput",
    "ColorInput",
    "ColorRadioInput",
    "CurrencyInput",
    "DateInput",
    "DateTimeLocalInput",
    "EmailInput",
    "EmojiCharacterRadioInput",
    "FileInput",
    "FiveFaceRatingRadioInput",
    "FiveStarRatingRadioInput",
    "IbanInput",
    "ImageFileInput",
    "Input",
    "MeasurementInstanceInput",
    "MeasurementSystemInput",
    "MeasurementUnitInput",
    "MonthInput",
    "MultiSelect",
    "NetPromoterScoreRadioInput",
    "NumberInput",
    "OneTimePasswordInput",
    "PasswordInput",
    "PostalCodeInput",
    "RangeInput",
    "RedAmberGreenRadioInput",
    "RedOrangeYellowGreenBlueRadioInput",
    "SearchInput",
    "Select",
    "Slider",
    "TelInput",
    "TextAreaInput",
    "ThemeSelect",
    "TimeInput",
    "TimePickerInput",
    "UrlInput",
    "WeekInput",
];

// The ones that warn in development when nothing names them.
const WARNS = [
    "AngleSliderRangeInput",
    "DateInput",
    "DateTimeLocalInput",
    "IbanInput",
    "MultiSelect",
    "OneTimePasswordInput",
    "RangeInput",
    "SearchInput",
    "Select",
    "Slider",
    "TextAreaInput",
    "TimePickerInput",
    "WeekInput",
];

// Lazy, so only each component loads, never a story beside it.
const modules: Record<string, () => Promise<{ default: ComponentType<Record<string, unknown>> }>> =
    // @ts-expect-error Vite provides import.meta.glob; this package does not load its types.
    import.meta.glob(["./*.tsx", "!./*.test.tsx", "!./*.stories.tsx"]);

async function show(name: string, props: Record<string, unknown>, container = page("")) {
    const Subject = (await modules[`./${name}.tsx`]()).default;
    render(<Subject {...props} />, {
        container: container.appendChild(document.createElement("span")),
    });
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

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const field = () => document.querySelector<Field>("input, select, textarea")!;
/** Effects and microtasks have run. */
const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
const warnings = () => warn.mock.calls.flat().join(" ");
/** An element in the page holding `html`. */
function page(html: string): HTMLElement {
    const element = document.createElement("div");
    element.innerHTML = html;
    document.body.append(element);
    return element;
}

describe.each(NAMES)("%s", (name) => {
    test("a <label for> names it: no label prop, no aria-label, no warning", async () => {
        page('<label for="the-field">Ward</label>');
        await show(name, { id: "the-field" });
        expect(field().id).toBe("the-field");
        expect(field().hasAttribute("aria-label")).toBe(false);
        expect(field().labels?.[0]?.textContent).toBe("Ward");
        expect(warnings()).not.toContain("has no accessible name");
    });

    test("a wrapping <label> names it, with no warning", async () => {
        await show(name, {}, page("<label>Ward</label>").querySelector("label")!);
        expect(field().labels).toHaveLength(1);
        expect(warnings()).not.toContain("has no accessible name");
    });

    test("aria-labelledby names it, on the field alone, with no warning", async () => {
        page('<h2 id="ward-heading">Ward</h2>');
        await show(name, { "aria-labelledby": "ward-heading" });
        expect(field().getAttribute("aria-labelledby")).toBe("ward-heading");
        expect(document.querySelectorAll("[aria-labelledby]")).toHaveLength(1);
        expect(field().hasAttribute("aria-label")).toBe(false);
        expect(warnings()).not.toContain("has no accessible name");
    });

    test("an empty label renders no aria-label, and a label is still its name", async () => {
        await show(name, { label: "" });
        expect(field().hasAttribute("aria-label")).toBe(false);
        document.body.innerHTML = "";
        await show(name, { label: "Ward" });
        expect(field().getAttribute("aria-label")).toBe("Ward");
    });
});

test.each(WARNS)("%s with no name at all is warned about", async (name) => {
    await show(name, {});
    expect(warnings()).toContain(`${name} has no accessible name`);
});

test.each(["DateInput", "MultiSelect", "TextAreaInput"])(
    "%s still gives the consumer its element, by object and by function",
    async (name) => {
        const object = createRef<Element>();
        await show(name, { label: "Ward", ref: object });
        expect(object.current).toBe(field());
        document.body.innerHTML = "";
        const callback = vi.fn();
        await show(name, { label: "Ward", ref: callback });
        expect(callback).toHaveBeenCalledWith(field());
    },
);
