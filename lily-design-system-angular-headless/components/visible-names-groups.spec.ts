// Visible names for the fieldset groups (tasks.md P85-T24): a group named by a <legend> written inside it, or by
// aria-labelledby, needs no label prop and renders no aria-label that would override the legend; a group with no name at
// all is still warned about, and an empty label renders no aria-label. The same tests as Svelte's.
import { Component, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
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

const modules = import.meta.glob(["./*.ts", "!./*.spec.ts", "!./*.stories.ts"], {
    eager: true,
}) as Record<string, Record<string, Type<unknown>>>;

const kebab = (name: string) => name.replace(/\B[A-Z]/g, (letter) => "-" + letter).toLowerCase();

/** The component as an app writes it: attributes on its tag, and the legend inside. */
async function show(name: string, inputs: Record<string, string>, legend?: string) {
    const subject = modules[`./${name}.ts`]![name]!;
    const tag = `lily-${kebab(name)}`;
    const attributes = Object.entries(inputs)
        .map(([input, value]) => ` ${input}="${value}"`)
        .join("");
    const App = Component({
        template: `<${tag}${attributes}>${legend ? `<legend>${legend}</legend>` : ""}</${tag}>`,
        imports: [subject],
    })(class {});
    const fixture = TestBed.createComponent(App);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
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
