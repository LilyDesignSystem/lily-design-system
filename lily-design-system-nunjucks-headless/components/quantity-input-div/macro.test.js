import { autoInit } from "../widget-init.js";
import { describe, expect, it } from "vitest";
import { render } from "../../test/render.js";

const units = [
    { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
    { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
];

describe("quantity-input-div", () => {
    it("renders a named group with the starting unit's limits on the number", () => {
        const { document } = render("quantity-input-div", {
            label: "Weight",
            magnitudeLabel: "Amount",
            unitLabel: "Unit",
            units,
            unit: "[lb_av]",
            name: "weight",
        });
        const group = document.querySelector("div.quantity-input-div");
        expect(group.getAttribute("role")).toBe("group");
        expect(group.getAttribute("aria-label")).toBe("Weight");
        const number = document.querySelector(".quantity-input-div-magnitude");
        expect(number.getAttribute("max")).toBe("660");
        expect(number.getAttribute("name")).toBe("weight-magnitude");
        expect(document.querySelector("select").getAttribute("name")).toBe("weight-unit");
        expect(document.querySelector('option[value="[lb_av]"]').hasAttribute("selected")).toBe(
            true,
        );
        expect(document.querySelector('option[value="kg"]').getAttribute("data-max")).toBe("300");
    });

    it("one unit is text, linked to the number, and submitted with it", () => {
        const { document } = render("quantity-input-div", {
            label: "Weight",
            magnitudeLabel: "Amount",
            units: [units[0]],
            name: "weight",
        });
        expect(document.querySelector("select")).toBeNull();
        const unit = document.querySelector(".quantity-input-div-unit");
        expect(
            document
                .querySelector(".quantity-input-div-magnitude")
                .getAttribute("aria-describedby"),
        ).toBe(unit.id);
        expect(document.querySelector('input[type="hidden"]').getAttribute("name")).toBe(
            "weight-unit",
        );
    });
});

it("P65-T7: a disabled quantity submits neither the number nor the unit", () => {
    for (const [list, disabled] of [
        [[units[0]], false],
        [[units[0]], true],
        [units, false],
        [units, true],
    ]) {
        const { document } = render("quantity-input-div", {
            label: "Weight",
            magnitudeLabel: "Amount",
            unitLabel: "Unit",
            units: list,
            name: "weight",
            disabled,
        });
        const form = document.createElement("form");
        form.appendChild(document.querySelector(".quantity-input-div"));
        const data = new document.defaultView.FormData(form);
        expect([...data.keys()]).toEqual(disabled ? [] : ["weight-magnitude", "weight-unit"]);
    }
});

it.each([1, 2])("an external form resets zero and the chosen unit with %i choices", (count) => {
    const { document } = render("quantity-input-div", {
        label: "Weight",
        magnitudeLabel: "Amount",
        unitLabel: "Unit",
        units: units.slice(0, count),
        name: "weight",
        magnitude: 0,
        unit: "[lb_av]",
        form: "outside",
    });
    const form = document.createElement("form");
    form.id = "outside";
    document.body.append(form);
    const amount = document.querySelector('input[type="number"]');
    const unit = document.querySelector('[name="weight-unit"]');
    expect(amount.form).toBe(form);
    expect(unit.form).toBe(form);
    const data = () => Object.fromEntries(new document.defaultView.FormData(form));
    const initial = { "weight-magnitude": "0", "weight-unit": count === 1 ? "kg" : "[lb_av]" };
    expect(data()).toEqual(initial);
    amount.value = "54";
    if (count === 2) unit.value = "kg";
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    expect(data()).toEqual({ "weight-magnitude": "54", "weight-unit": "kg" });
    form.reset();
    expect(data()).toEqual(initial);
});

it("keeps limits in sync with the selected unit across external resets and cleanup", async () => {
    const { document } = render("quantity-input-div", {
        label: "Weight",
        magnitudeLabel: "Amount",
        unitLabel: "Unit",
        name: "weight",
        units: [...units, { value: "g", label: "grams", step: "any" }],
        unit: "[lb_av]",
        magnitude: "420",
        form: "outside",
    });
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "outside";
    const number = document.querySelector("input");
    const select = document.querySelector("select");
    const choose = (value) => {
        select.value = value;
        select.dispatchEvent(new document.defaultView.Event("change", { bubbles: true }));
    };
    const limits = () => [
        number.min,
        number.max,
        number.step,
        number.validity.rangeOverflow,
        number.value,
    ];
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    const stops = autoInit(document);
    choose("kg");
    expect(limits()).toEqual(["0", "300", "0.1", true, "420"]);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await tick();
    expect(limits()).toEqual(["0", "300", "0.1", true, "420"]);
    choose("g");
    expect(limits()).toEqual(["", "", "any", false, "420"]);
    form.reset();
    await tick();
    expect(limits()).toEqual(["0", "660", "0.1", false, "420"]);
    form.reset();
    choose("kg");
    await tick();
    expect(limits()).toEqual(["0", "300", "0.1", true, "420"]);
    form.reset();
    stops.forEach((stop) => stop());
    await tick();
    choose("g");
    expect(limits()).toEqual(["0", "300", "0.1", true, "420"]);
});

it("uses current option limits on input and observes edits to unit definitions until cleanup", async () => {
    const { document } = render("quantity-input-div", { units, magnitude: "350.5", unit: "kg" });
    const stops = autoInit(document);
    const select = document.querySelector("select");
    const amount = document.querySelector("input");
    select.value = "[lb_av]";
    select.dispatchEvent(new document.defaultView.Event("input", { bubbles: true }));
    expect(amount.max).toBe("660");
    const option = select.options[1];
    option.dataset.max = "0";
    option.removeAttribute("data-step");
    await Promise.resolve();
    expect([amount.value, amount.max, amount.step]).toEqual(["350.5", "0", ""]);
    stops.forEach((stop) => stop());
    option.dataset.max = "100";
    await Promise.resolve();
    expect(amount.max).toBe("0");
});
