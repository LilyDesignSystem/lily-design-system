// Visible names for the inputs made of several parts (tasks.md P85-T24): a <label for> through inputId, or labelledBy, names
// the control inside; a group takes aria-labelledby on its root. None then renders an aria-label, and none is warned about.
import { Component, reflectComponentType, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

/** The inputs with one control inside. */
const CONTROLS = [
    "Autosuggest",
    "Cascader",
    "Combobox",
    "Editable",
    "InputWithMask",
    "MentionsInput",
    "MultiSelectWithExtras",
    "PasswordInputOrTextInputDiv",
    "SelectWithExtras",
    "TextAreaInputWithCharacterCounter",
    "TreeSelect",
];
/** The groups named on the root. */
const GROUPS = [
    "AddressInput",
    "CalendarRangePicker",
    "DateRange",
    "DateTimeNowInput",
    "PinInputDiv",
    "QuantityInputDiv",
    "TagInputDiv",
    "TextInputWithSearch",
];
/** What some components cannot do without. */
const REQUIRED: Record<string, Record<string, unknown>> = {
    Autosuggest: { suggestions: [] },
    TextAreaInputWithCharacterCounter: { maxLength: 10, counterTemplate: "{remaining}" },
    WheelPicker: { options: [] },
    InputWithMask: { mask: "999" },
    PasswordInputOrTextInputDiv: { toggleLabel: "Show" },
    DateTimeNowInput: { dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" },
    TextInputWithSearch: { inputLabel: "Words", searchLabel: "Search" },
    DateRange: { startLabel: "From", endLabel: "To" },
    QuantityInputDiv: {
        magnitudeLabel: "Amount",
        unitLabel: "Unit",
        units: [{ value: "mg", label: "mg" }],
    },
    Cascader: { value: "" },
    TreeSelect: { value: "" },
};

const modules = import.meta.glob(["./*.ts", "!./*.spec.ts", "!./*.stories.ts"], {
    eager: true,
}) as Record<string, Record<string, Type<unknown>>>;

/** The component as an app writes it. */
async function show(name: string, inputs: Record<string, unknown>): Promise<Element> {
    const subject = modules[`./${name}.ts`]![name]!;
    const tag = reflectComponentType(subject)!.selector;
    const values = { ...REQUIRED[name], ...inputs };
    const attributes = Object.entries(values).map(([key, value]) =>
        typeof value === "string" ? `${key}="${value}"` : `[${key}]="values.${key}"`,
    );
    const App = Component({
        template: `<${tag} ${attributes.join(" ")}></${tag}>`,
        imports: [subject],
    })(
        class {
            values = values;
        },
    );
    const fixture = TestBed.createComponent(App);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));
    return document.querySelector(tag)!.firstElementChild!;
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    document.body.innerHTML = '<h2 id="heading">Ward</h2><label for="field">Ward</label>';
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});
const warned = () => warn.mock.calls.flat().join(" ").includes("has no accessible name");
const named = () => [...document.querySelectorAll('[aria-labelledby~="heading"]')];

describe.each(CONTROLS)("%s", (name) => {
    test("a <label for> names the control through inputId", async () => {
        await show(name, { inputId: "field" });
        const label = document.querySelector<HTMLLabelElement>('label[for="field"]')!;
        expect(label.control).not.toBeNull();
        expect(label.control!.hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });
});

describe.each([...CONTROLS, "WheelPicker"])("%s", (name) => {
    test("labelledBy names the control inside, not the root", async () => {
        const root = await show(name, { labelledBy: "heading" });
        expect(named().length).toBeGreaterThan(0);
        expect(named()).not.toContain(root);
        for (const element of named()) expect(element.hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });

    test("a label still names it with aria-label", async () => {
        const root = await show(name, { label: "Ward" });
        expect(root.querySelector('[aria-label="Ward"]')).not.toBeNull();
    });
});

describe.each(GROUPS)("%s", (name) => {
    test("aria-labelledby names the group, with no aria-label", async () => {
        await show(name, { "aria-labelledby": "heading" });
        expect(named().length).toBeGreaterThan(0);
        for (const element of named()) expect(element.hasAttribute("aria-label")).toBe(false);
        expect(warned()).toBe(false);
    });
});

test("Editable's button is named by its value, then the visible text", async () => {
    const root = await show("Editable", { value: "Ward 4", labelledBy: "heading" });
    const button = root.querySelector("button")!;
    expect(button.getAttribute("aria-labelledby")).toBe(`${button.id} heading`);
    expect(button.hasAttribute("aria-label")).toBe(false);
});

test.each(["TagInputDiv", "PinInputDiv"])(
    "the fields inside %s take the group's name",
    async (name) => {
        const root = await show(name, { "aria-labelledby": "heading" });
        const fields = [...root.querySelectorAll("input")];
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) expect(field.getAttribute("aria-labelledby")).toBe("heading");
    },
);
