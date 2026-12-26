import { afterEach, describe, expect, test } from "vitest";

import { QuantityInputDiv } from "./quantity-input-div.js";

if (!customElements.get("lily-quantity-input-div"))
    customElements.define("lily-quantity-input-div", QuantityInputDiv);

afterEach(() => {
    document.body.innerHTML = "";
});

const UNITS = JSON.stringify([
    { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
    { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
]);

describe("QuantityInputDiv", () => {
    test("renders a named group; the number takes the limits of the unit chosen and keeps its value", () => {
        document.body.innerHTML = `<lily-quantity-input-div label="Weight" magnitude-label="Amount" unit-label="Unit" units='${UNITS}'></lily-quantity-input-div>`;
        const host = document.querySelector("lily-quantity-input-div") as QuantityInputDiv;
        const group = host.querySelector("div.quantity-input-div")!;
        expect(group.getAttribute("role")).toBe("group");
        expect(group.getAttribute("aria-label")).toBe("Weight");
        const number = host.querySelector(".quantity-input-div-magnitude") as HTMLInputElement;
        number.value = "70";
        expect(number.getAttribute("max")).toBe("300");
        const select = host.querySelector("select") as HTMLSelectElement;
        select.value = "[lb_av]";
        select.dispatchEvent(new Event("change"));
        expect(number.getAttribute("max")).toBe("660");
        expect(host.magnitude).toBe("70");
        expect(host.unit).toBe("[lb_av]");
    });

    test("one unit is text, linked to the number, and submitted with it", () => {
        const one = JSON.stringify([{ value: "kg", label: "kilograms" }]);
        document.body.innerHTML = `<lily-quantity-input-div label="Weight" magnitude-label="Amount" units='${one}' name="weight"></lily-quantity-input-div>`;
        expect(document.querySelector("select")).toBeNull();
        const unit = document.querySelector(".quantity-input-div-unit") as HTMLElement;
        expect(unit.tagName).toBe("SPAN");
        expect(
            document
                .querySelector(".quantity-input-div-magnitude")!
                .getAttribute("aria-describedby"),
        ).toBe(unit.id);
        expect((document.querySelector('input[type="hidden"]') as HTMLInputElement).name).toBe(
            "weight-unit",
        );
    });
});

describe("QuantityInputDiv follows its attributes (P50-T28)", () => {
    test("builds its parts again, keeping the amount typed and the unit chosen", () => {
        document.body.innerHTML = `<lily-quantity-input-div label="Old" magnitude-label="Amount" unit-label="Unit" units='${UNITS}'></lily-quantity-input-div>`;
        const host = document.querySelector("lily-quantity-input-div") as QuantityInputDiv;
        const number = () =>
            host.querySelector(".quantity-input-div-magnitude") as HTMLInputElement;
        const select = () =>
            host.querySelector("select.quantity-input-div-unit") as HTMLSelectElement;
        number().value = "70";
        select().value = "[lb_av]";
        host.setAttribute("label", "Weight");
        host.setAttribute("magnitude-label", "How much");
        host.setAttribute("name", "weight");
        host.setAttribute("required", "");
        host.setAttribute("magnitude", "5");
        host.setAttribute("class", "wide");
        const group = host.querySelector("div.quantity-input-div") as HTMLElement;
        expect(group.className).toBe("quantity-input-div wide");
        expect(group.getAttribute("aria-label")).toBe("Weight");
        expect(group.querySelector("label")?.textContent).toBe("How much");
        expect(number().name).toBe("weight-magnitude");
        expect(number().required).toBe(true);
        expect(number().value).toBe("70");
        expect(number().defaultValue).toBe("5");
        expect(select().value).toBe("[lb_av]");
        expect(number().max).toBe("660");
        expect(host.unit).toBe("[lb_av]");
        host.setAttribute("units", JSON.stringify([{ value: "g", label: "grams", max: 1000 }]));
        expect(host.querySelector("select")).toBeNull();
        expect(host.querySelector("span.quantity-input-div-unit")?.textContent).toBe("grams");
        expect(number().max).toBe("1000");
    });
});

test("P65-T7: a disabled quantity submits neither the number nor the unit", () => {
    const all = JSON.parse(UNITS) as unknown[];
    for (const [list, disabled] of [
        [[all[0]], false],
        [[all[0]], true],
        [all, false],
        [all, true],
    ] as const) {
        document.body.innerHTML = `<form><lily-quantity-input-div label="Weight" magnitude-label="Amount" unit-label="Unit" units='${JSON.stringify(list)}' name="weight"${disabled ? " disabled" : ""}></lily-quantity-input-div></form>`;
        const form = document.querySelector("form")!;
        expect([...new FormData(form).keys()]).toEqual(
            disabled ? [] : ["weight-magnitude", "weight-unit"],
        );
    }
});

test.each([1, 2])(
    "an external form owns both submitted parts with %i unit choices",
    async (count) => {
        const form = document.createElement("form");
        form.id = "weight-form";
        document.body.append(form);
        try {
            const choices = JSON.parse(UNITS).slice(0, count);
            const initial = count === 1 ? "unavailable" : "[lb_av]";
            const container = document.createElement("lily-quantity-input-div");
            for (const [key, value] of Object.entries({
                label: "Weight",
                "magnitude-label": "Amount",
                "unit-label": "Unit",
                units: JSON.stringify(choices),
                name: "weight",
                magnitude: "75",
                unit: initial,
                form: form.id,
            }))
                container.setAttribute(key, value);
            document.body.append(container);
            const amount = container.querySelector<HTMLInputElement>('input[type="number"]')!;
            const unit = container.querySelector<HTMLSelectElement | HTMLInputElement>(
                '[name="weight-unit"]',
            )!;
            expect(amount.form).toBe(form);
            expect(unit.form).toBe(form);
            const values = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                amount.max,
            ];
            const original = ["75", count === 1 ? "kg" : "[lb_av]", count === 1 ? "300" : "660"];
            expect(values()).toEqual(original);
            amount.value = "30";
            amount.dispatchEvent(new Event("input", { bubbles: true }));
            if (count === 2) {
                unit.value = "kg";
                unit.dispatchEvent(new Event("change", { bubbles: true }));
            }

            expect(values()).toEqual(["30", "kg", "300"]);
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));

            expect(values()).toEqual(original);
        } finally {
            form.remove();
        }
    },
);

test.each(["magnitude", "unit"])(
    "an immediate %s edit leaves the other part to reset",
    async (part) => {
        const form = document.createElement("form");
        form.id = "weight-form";
        document.body.append(form);
        try {
            const container = document.createElement("div");
            document.body.append(container);
            container.innerHTML = `<lily-quantity-input-div label="Weight" magnitude-label="Amount" unit-label="Unit" units='${UNITS}' name="weight" magnitude="75" unit="[lb_av]" form="weight-form"></lily-quantity-input-div>`;
            const amount = container.querySelector<HTMLInputElement>('input[type="number"]')!;
            const unit = container.querySelector("select")!;
            const type = (value: string) => {
                amount.value = value;
                amount.dispatchEvent(new Event("input", { bubbles: true }));
            };
            const choose = (value: string) => {
                unit.value = value;
                unit.dispatchEvent(new Event("change", { bubbles: true }));
            };
            const values = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                amount.max,
            ];
            await type("30");
            await choose("kg");

            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            if (part === "magnitude") await type("41");
            else await choose("kg");
            form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(values()).toEqual(
                part === "magnitude" ? ["41", "[lb_av]", "660"] : ["75", "kg", "300"],
            );
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(values()).toEqual(["75", "[lb_av]", "660"]);
        } finally {
            form.remove();
        }
    },
);

test("malformed options do not break the remaining units or leave stale limits", () => {
    document.body.innerHTML = `<form><lily-quantity-input-div name="weight" magnitude="0" units='${UNITS}'></lily-quantity-input-div></form>`;
    const host = document.querySelector("lily-quantity-input-div") as QuantityInputDiv;
    const form = document.querySelector("form")!;
    host.setAttribute(
        "units",
        JSON.stringify([null, {}, false, { value: "g", label: "grams", min: 0, step: "any" }]),
    );
    expect(host.unit).toBe("g");
    expect(host.querySelector("select")).toBeNull();
    const number = host.querySelector("input")!;
    expect([number.min, number.max, number.step]).toEqual(["0", "", "any"]);
    expect([...new FormData(form).values()]).toEqual(["0", "g"]);
    host.setAttribute("units", JSON.stringify([null, { value: 12, label: "bad" }]));
    expect(host.unit).toBe("");
    expect([...new FormData(form).values()]).toEqual(["0"]);
    expect(host.querySelector("input")!.hasAttribute("min")).toBe(false);
});

function renderQuantity() {
    document.body.innerHTML = `<lily-quantity-input-div units='${UNITS}' name="mass" magnitude="70" form="late"></lily-quantity-input-div>`;
    const host = document.querySelector("lily-quantity-input-div") as QuantityInputDiv;
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "late";
    return {
        host,
        form,
        number: host.querySelector("input")!,
        select: host.querySelector("select")!,
    };
}

test("keeps the active fields while updating labels, form and limits", () => {
    const { host, number, select, form } = renderQuantity();
    number.focus();
    number.value = "350.5";
    host.setAttribute("magnitude-label", "Weight");
    host.setAttribute("required", "");
    expect(document.activeElement).toBe(number);
    expect(number.labels![0].textContent).toBe("Weight");
    expect(number.required).toBe(true);
    select.focus();
    select.value = "[lb_av]";
    select.dispatchEvent(new Event("change"));
    host.setAttribute("unit-label", "Measure");
    const units = JSON.parse(UNITS);
    units[1].max = 360;
    host.setAttribute("units", JSON.stringify(units.reverse()));
    expect(document.activeElement).toBe(select);
    expect(select.labels![0].textContent).toBe("Measure");
    expect([number.value, number.max, select.value]).toEqual(["350.5", "360", "[lb_av]"]);
    expect([...new FormData(form).values()]).toEqual(["350.5", "[lb_av]"]);
    host.setAttribute("form", "new");
    expect(number.form).toBeNull();
    expect(select.form).toBeNull();
    expect([...new FormData(form)]).toEqual([]);
});

test("updates limits before input bubbles to a consumer", () => {
    const { host, number, select } = renderQuantity();
    const observed: string[] = [];
    host.addEventListener("input", () => observed.push(number.max));
    select.value = "[lb_av]";
    select.dispatchEvent(new Event("input", { bubbles: true }));
    expect(observed).toEqual(["660"]);
});

test("a form inserted after upgrade can reset the unit and limits", async () => {
    const { form, number, select } = renderQuantity();
    select.value = "[lb_av]";
    select.dispatchEvent(new Event("change"));
    expect(number.max).toBe("660");
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect([select.value, number.max]).toEqual(["kg", "300"]);
});

test("a single unit can become a choice without replacing the magnitude editor", () => {
    const { host, number, form } = renderQuantity();
    number.focus();
    number.value = "0";
    host.setAttribute("units", JSON.stringify([{ value: "g", label: "grams", step: "any" }]));
    expect(document.activeElement).toBe(number);
    expect(number.getAttribute("aria-describedby")).toBe(host.querySelector("span")!.id);
    expect([number.min, number.max, number.step]).toEqual(["", "", "any"]);
    expect([...new FormData(form).values()]).toEqual(["0", "g"]);
    host.setAttribute("units", UNITS);
    expect(number.hasAttribute("aria-describedby")).toBe(false);
    expect(document.activeElement).toBe(number);
    expect([...new FormData(form).values()]).toEqual(["0", "kg"]);
});
