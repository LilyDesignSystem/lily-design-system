// Visible names for every input and group (tasks.md P85-T24), the same rules as Svelte's: an empty label renders no
// aria-label, and a <label for>, a heading or a legend names the control instead.
import { afterEach, beforeAll, describe, expect, test } from "vitest";

/** Elements whose one control, or fieldset, takes the host's own attributes. */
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
/** Composites with one control inside. */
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
/** Groups of several controls. */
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

beforeAll(async () => {
    for (const slug of [...ROOTS, ...CONTROLS, ...GROUPS, "slider", "wheel-picker"]) {
        const name = slug.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase());
        const module = await import(`./${slug}.ts`);
        if (!customElements.get(`lily-${slug}`))
            customElements.define(`lily-${slug}`, module[name]);
    }
});
afterEach(() => {
    document.body.innerHTML = "";
});

function show(slug: string, attributes: string): HTMLElement {
    document.body.innerHTML = `<h2 id="heading">Ward</h2><label for="field">Ward</label><lily-${slug} ${attributes}></lily-${slug}>`;
    return document.querySelector<HTMLElement>(`lily-${slug}`)!;
}
const named = (host: HTMLElement) => [
    ...host.querySelectorAll<HTMLElement>('[aria-labelledby~="heading"]'),
];

describe.each([...ROOTS, ...CONTROLS, ...GROUPS, "slider", "wheel-picker"])("%s", (slug) => {
    test("an empty label names nothing, first or later", () => {
        const host = show(slug, 'label=""');
        const empty = () =>
            [host, ...host.querySelectorAll("*")].filter(
                (el) => el.getAttribute("aria-label") === "",
            );
        expect(empty()).toHaveLength(0);
        host.setAttribute("label", "Ward");
        host.setAttribute("label", "");
        expect(empty()).toHaveLength(0);
    });

    test("a label still names it with aria-label", () => {
        const host = show(slug, 'label="Ward"');
        expect(
            host.matches('[aria-label="Ward"]') || host.querySelector('[aria-label="Ward"]'),
        ).toBeTruthy();
    });
});

describe.each(ROOTS)("%s", (slug) => {
    test("aria-labelledby goes on the element inside", () => {
        const inside = named(show(slug, 'aria-labelledby="heading"'));
        expect(inside).toHaveLength(1);
        expect(inside[0]!.hasAttribute("aria-label")).toBe(false);
    });
});

describe.each(CONTROLS)("%s", (slug) => {
    test("input-id lets a <label for> name the control, first or later", () => {
        const host = show(slug, 'input-id="field"');
        const label = document.querySelector("label")!;
        expect(host.contains(label.control)).toBe(true);
        expect(label.control!.hasAttribute("aria-label")).toBe(false);
        host.removeAttribute("input-id");
        expect(label.control).toBeNull();
    });
});

describe.each([...CONTROLS, "wheel-picker"])("%s", (slug) => {
    test("labelled-by names the control inside, first or later", () => {
        const host = show(slug, 'labelled-by="heading"');
        expect(named(host).length).toBeGreaterThan(0);
        for (const element of named(host)) expect(element.hasAttribute("aria-label")).toBe(false);
        host.removeAttribute("labelled-by");
        expect(named(host)).toHaveLength(0);
    });
});

test("editable's button is named by its value, then the visible text", () => {
    const button = show("editable", 'value="Ward 4" labelled-by="heading"').querySelector(
        "button",
    )!;
    expect(button.getAttribute("aria-labelledby")).toBe(`${button.id} heading`);
    expect(button.hasAttribute("aria-label")).toBe(false);
});

test.each(["tag-input-div", "pin-input-div"])(
    "the fields inside %s take the group's name",
    (slug) => {
        const fields = [...show(slug, 'aria-labelledby="heading"').querySelectorAll("input")];
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) expect(field.getAttribute("aria-labelledby")).toBe("heading");
    },
);
