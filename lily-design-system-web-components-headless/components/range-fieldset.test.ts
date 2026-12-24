import { afterEach, describe, expect, test } from "vitest";

import { RangeFieldset } from "./range-fieldset.js";

if (!customElements.get("lily-range-fieldset")) {
    customElements.define("lily-range-fieldset", RangeFieldset);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const ATTRS = 'legend="Price" minimum-label="Lowest price" maximum-label="Highest price"';

function render(extra = ""): {
    host: RangeFieldset;
    lower: HTMLInputElement;
    upper: HTMLInputElement;
} {
    document.body.innerHTML = `<form><lily-range-fieldset ${ATTRS} ${extra}></lily-range-fieldset></form>`;
    const host = document.querySelector("lily-range-fieldset") as RangeFieldset;
    return {
        host,
        lower: host.querySelector(".range-fieldset-minimum") as HTMLInputElement,
        upper: host.querySelector(".range-fieldset-maximum") as HTMLInputElement,
    };
}

function move(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("RangeFieldset", () => {
    test("is a fieldset with a legend and two range inputs on one scale", () => {
        const { host, lower, upper } = render('min="10" max="90" step="5" class="extra"');
        const root = host.querySelector("fieldset") as HTMLFieldSetElement;
        expect(root.className).toBe("range-fieldset extra");
        expect(root.querySelector("legend.range-fieldset-legend")?.textContent).toBe("Price");
        expect(lower.getAttribute("aria-label")).toBe("Lowest price");
        expect(upper.getAttribute("aria-label")).toBe("Highest price");
        for (const input of [lower, upper]) {
            expect(input.type).toBe("range");
            expect(input.min).toBe("10");
            expect(input.max).toBe("90");
            expect(input.step).toBe("5");
        }
        expect(host.minimum).toBe(10);
        expect(host.maximum).toBe(90);
    });

    test("the lower thumb stops at the upper one, and the upper at the lower", () => {
        const { host, lower, upper } = render('minimum="20" maximum="60"');
        move(lower, "80");
        expect(lower.value).toBe("60");
        move(lower, "30");
        move(upper, "5");
        expect(upper.value).toBe("30");
        expect(host.minimum).toBe(30);
    });

    test("both values submit, and a form reset puts both back", () => {
        const { lower, upper } = render(
            'minimum="25" maximum="75" minimum-name="price-min" maximum-name="price-max"',
        );
        const form = document.querySelector("form") as HTMLFormElement;
        const data = new FormData(form);
        expect(data.get("price-min")).toBe("25");
        expect(data.get("price-max")).toBe("75");
        move(lower, "40");
        move(upper, "50");
        form.reset();
        expect(lower.value).toBe("25");
        expect(upper.value).toBe("75");
    });

    test("after a form reset the thumbs stay back, and the next move clamps against them", async () => {
        const { lower, upper } = render('minimum="20" maximum="80"');
        const form = document.querySelector("form") as HTMLFormElement;
        move(lower, "50");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(lower.value).toBe("20");
        move(upper, "30");
        expect(upper.value).toBe("30");
    });

    test("the minimum and maximum properties move the thumbs, never past each other", () => {
        const { host, lower, upper } = render('minimum="20" maximum="60"');
        host.minimum = 70;
        expect(lower.value).toBe("60");
        host.maximum = 90;
        expect(upper.value).toBe("90");
    });

    test("disabled disables the fieldset, and other attributes pass through", () => {
        const { host } = render('disabled data-test="v"');
        const root = host.querySelector("fieldset") as HTMLFieldSetElement;
        expect(root.disabled).toBe(true);
        expect(root.getAttribute("data-test")).toBe("v");
    });
});

describe("RangeFieldset follows its attributes (P50-T28)", () => {
    test("shows a change to its attributes, never moving a thumb the person moved", () => {
        document.body.innerHTML =
            '<lily-range-fieldset legend="Old" minimum-label="From" maximum-label="To"></lily-range-fieldset>';
        const host = document.querySelector("lily-range-fieldset") as HTMLElement;
        const root = host.querySelector("fieldset") as HTMLFieldSetElement;
        const lower = host.querySelector(".range-fieldset-minimum") as HTMLInputElement;
        const upper = host.querySelector(".range-fieldset-maximum") as HTMLInputElement;
        host.setAttribute("legend", "Age");
        host.setAttribute("minimum-label", "Youngest");
        host.setAttribute("maximum-name", "to");
        host.setAttribute("max", "120");
        host.setAttribute("step", "5");
        host.setAttribute("minimum", "20");
        host.setAttribute("disabled", "");
        host.setAttribute("class", "wide");
        expect(root.className).toBe("range-fieldset wide");
        expect(root.disabled).toBe(true);
        expect(root.querySelector("legend")?.textContent).toBe("Age");
        expect(lower.getAttribute("aria-label")).toBe("Youngest");
        expect(upper.name).toBe("to");
        expect(lower.max).toBe("120");
        expect(upper.step).toBe("5");
        expect(lower.value).toBe("20");
        expect(upper.value).toBe("120");
        upper.value = "65";
        host.setAttribute("maximum", "90");
        expect(upper.value).toBe("65");
    });
});

test("orders defaults, follows a new form and keeps edits separate from reset values", () => {
    const { host, lower, upper } = render(
        'minimum="90" maximum="40" minimum-name="from" maximum-name="to"',
    );
    const outside = document.body.appendChild(document.createElement("form"));
    outside.id = "outside";
    host.setAttribute("form", outside.id);
    const values = () => [...new FormData(outside).values()];
    expect(values()).toEqual(["40", "40"]);
    move(lower, "10");
    move(upper, "75");
    host.setAttribute("maximum", "35");
    expect(values()).toEqual(["10", "75"]);
    outside.reset();
    expect(values()).toEqual(["35", "35"]);
    host.removeAttribute("form");
    expect(values()).toEqual([]);
    expect(lower.form).toBe(host.closest("form"));
});

test("reversed and malformed limits leave a finite ordered scale", () => {
    const { host, lower, upper } = render('min="65" max="10"');
    for (const field of [lower, upper])
        expect([field.min, field.max, field.value]).toEqual(["65", "65", "65"]);
    host.setAttribute("max", "Infinity");
    host.setAttribute("min", "oops");
    expect([lower.min, upper.max]).toEqual(["0", "100"]);
});

test("a nonfinite property assignment cannot cross the other thumb", () => {
    const { host } = render('minimum="5" maximum="10"');
    host.minimum = NaN;
    expect(host.minimum).toBeLessThanOrEqual(host.maximum);
    host.maximum = 95;
    host.minimum = 80;
    host.maximum = NaN;
    expect(host.maximum).toBeGreaterThanOrEqual(host.minimum);
});
