// Visible names for the inputs (tasks.md P85-T24, after P85-T6): an input named by a <label for>, a wrapping <label> or
// aria-labelledby needs no label prop, renders no aria-label that would override the visible text, and is not warned
// about; an input with no name at all still is.
import { render } from "@testing-library/svelte";
import type { Component } from "svelte";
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

// Lazy, so only each component loads, never a story beside it.
const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const load = async (name: string) => (await modules[`./${name}/${name}.svelte`]()).default;

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});

const field = (container: HTMLElement) =>
    container.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        "input, select, textarea",
    )!;

describe.each(NAMES)("%s", (name) => {
    test("a <label for> names it: no label prop, no aria-label, no warning", async () => {
        const page = document.createElement("div");
        page.innerHTML = '<label for="the-field">Ward</label>';
        document.body.append(page);
        render(await load(name), { target: page, props: { id: "the-field" } });
        const element = field(page);
        expect(element.id).toBe("the-field");
        expect(element.hasAttribute("aria-label")).toBe(false);
        expect(element.labels?.[0]?.textContent).toBe("Ward");
        expect(warn.mock.calls.flat().join(" ")).not.toContain("has no accessible name");
    });

    test("an empty label renders no aria-label", async () => {
        const { container } = render(await load(name), {
            props: { label: "", "aria-labelledby": "elsewhere" },
        });
        expect(field(container).hasAttribute("aria-label")).toBe(false);
    });

    test("a label is still its name", async () => {
        const { container } = render(await load(name), { props: { label: "Ward" } });
        expect(field(container).getAttribute("aria-label")).toBe("Ward");
    });
});
