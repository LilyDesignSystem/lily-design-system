// Visible names for every input and group (tasks.md P85-T24), the same rules as Svelte's: with no label there is no
// aria-label, and a <label for>, a heading or a legend names the control instead.
import { describe, expect, it } from "vitest";
import { render } from "../test/render.js";
import { attachEditable } from "./macro-keys.js";

const ROOTS = [
    "angle-slider-range-input",
    "color-input",
    "color-radio-input",
    "currency-input",
    "date-input",
    "date-time-local-input",
    "email-input",
    "emoji-character-radio-input",
    "file-input",
    "five-face-rating-radio-input",
    "five-star-rating-radio-input",
    "iban-input",
    "image-file-input",
    "input",
    "measurement-instance-input",
    "measurement-system-input",
    "measurement-unit-input",
    "month-input",
    "multi-select",
    "net-promoter-score-radio-input",
    "number-input",
    "one-time-password-input",
    "password-input",
    "postal-code-input",
    "range-input",
    "red-amber-green-radio-input",
    "red-orange-yellow-green-blue-radio-input",
    "search-input",
    "select",
    "slider",
    "tel-input",
    "text-area-input",
    "theme-select",
    "time-input",
    "time-picker-input",
    "url-input",
    "week-input",
    "checkbox-group",
    "color-radio-group",
    "emoji-character-radio-group",
    "five-face-rating-radio-group",
    "five-star-rating-radio-group",
    "net-promoter-score-radio-group",
    "radio-group",
    "red-amber-green-radio-group",
    "red-orange-yellow-green-blue-radio-group",
];
const CONTROLS = [
    "autosuggest",
    "cascader",
    "combobox",
    "editable",
    "input-with-mask",
    "mentions-input",
    "multi-select-with-extras",
    "password-input-or-text-input-div",
    "select-with-extras",
    "text-area-input-with-character-counter",
    "tree-select",
];
const GROUPS = [
    "address-input",
    "calendar-range-picker",
    "date-range",
    "date-time-now-input",
    "pin-input-div",
    "quantity-input-div",
    "tag-input-div",
    "text-input-with-search",
];
/** What some macros cannot do without. */
const REQUIRED = {
    "wheel-picker": { options: [{ value: "1", label: "One" }] },
    "quantity-input-div": { magnitudeLabel: "Amount", units: [{ value: "mg", label: "mg" }] },
};
const show = (name, params = {}) =>
    render(name, { id: "x", ...REQUIRED[name], ...params }).document.body;
const named = (body) => [...body.querySelectorAll('[aria-labelledby~="heading"]')];

describe.each([...ROOTS, ...CONTROLS, ...GROUPS, "wheel-picker"])("%s", (name) => {
    it("renders no empty aria-label, and no attribute twice", () => {
        const { html, document } = render(name, { id: "x", ...REQUIRED[name] });
        expect(document.querySelector('[aria-label=""]')).toBeNull();
        for (const tag of (html ?? "").match(/<[a-z][^>]*>/g) ?? [])
            expect((tag.match(/ aria-label=/g) ?? []).length).toBeLessThan(2);
    });
    it("a label still names it with aria-label", () => {
        expect(show(name, { label: "Ward" }).querySelector('[aria-label="Ward"]')).not.toBeNull();
    });
});

describe.each(ROOTS)("%s", (name) => {
    it("aria-labelledby passes through attributes", () => {
        const [element] = named(show(name, { attributes: { "aria-labelledby": "heading" } }));
        expect(element.hasAttribute("aria-label")).toBe(false);
    });
});

describe.each(CONTROLS)("%s", (name) => {
    it("inputId goes on the control inside, once", () => {
        const found = show(name, { inputId: "field" }).querySelectorAll("#field");
        expect(found).toHaveLength(1);
        expect(found[0].matches("input, select, textarea, button")).toBe(true);
        expect(found[0].hasAttribute("aria-label")).toBe(false);
    });
});

describe.each([...CONTROLS, ...GROUPS, "wheel-picker"])("%s", (name) => {
    it("labelledBy names it, with no aria-label", () => {
        const elements = named(show(name, { labelledBy: "heading" }));
        expect(elements.length).toBeGreaterThan(0);
        for (const element of elements) expect(element.hasAttribute("aria-label")).toBe(false);
    });
});

it("the dates and times inside date-time-now-input are named once", () => {
    const { html } = render("date-time-now-input", {
        id: "x",
        dateLabel: "Date",
        timeLabel: "Time",
    });
    expect(html.match(/aria-label="Date"/g)).toHaveLength(1);
    expect(html.match(/aria-label="Time"/g)).toHaveLength(1);
});

it.each(["tag-input-div", "pin-input-div"])(
    "the fields inside %s take the group's name",
    (name) => {
        const fields = [...show(name, { labelledBy: "heading" }).querySelectorAll("input")];
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) expect(field.getAttribute("aria-labelledby")).toBe("heading");
    },
);

describe("editable", () => {
    it("labelledBy: the button is named by its value, then the visible text, after an edit too", () => {
        const body = show("editable", { value: "Ward 4", labelledBy: "heading" });
        const button = body.querySelector("button");
        expect(button.getAttribute("aria-labelledby")).toBe(`${button.id} heading`);
        const stop = attachEditable(body.querySelector(".editable"));
        button.click();
        const field = body.querySelector("input");
        field.value = "Ward 5";
        field.dispatchEvent(
            new field.ownerDocument.defaultView.KeyboardEvent("keydown", { key: "Enter" }),
        );
        expect(button.textContent).toBe("Ward 5");
        expect(button.hasAttribute("aria-label")).toBe(false);
        stop();
    });

    it("inputId follows the control that shows", () => {
        const body = show("editable", { inputId: "field" });
        const stop = attachEditable(body.querySelector(".editable"));
        const button = body.querySelector("button");
        const field = body.querySelector("input");
        expect(button.id).toBe("field");
        button.click();
        expect([button.id, field.id]).toEqual(["", "field"]);
        field.value = "Ward 5";
        field.dispatchEvent(
            new field.ownerDocument.defaultView.KeyboardEvent("keydown", { key: "Enter" }),
        );
        expect([button.id, field.id]).toEqual(["", "field"]);
        stop();
    });
});
