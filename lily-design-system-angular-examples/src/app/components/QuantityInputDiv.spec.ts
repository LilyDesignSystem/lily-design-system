import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "./dev-warning";
import { QuantityInputDiv } from "./QuantityInputDiv";

const units = [
    { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
    { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
];

function make(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(QuantityInputDiv);
    for (const [k, v] of Object.entries({
        label: "Weight",
        magnitudeLabel: "Amount",
        unitLabel: "Unit",
        units,
        ...inputs,
    }))
        fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    return fixture;
}

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("QuantityInputDiv", () => {
    test("renders a named group with a labelled number and a labelled unit select", () => {
        const root: HTMLElement = make({}).nativeElement;
        const group = root.querySelector("div.quantity-input-div")!;
        expect(group.getAttribute("role")).toBe("group");
        expect(group.getAttribute("aria-label")).toBe("Weight");
        expect((root.querySelector(".quantity-input-div-magnitude") as HTMLInputElement).type).toBe(
            "number",
        );
        expect((root.querySelector("select") as HTMLSelectElement).value).toBe("kg");
    });

    test("the number takes the limits of the unit chosen, and keeps its value", () => {
        const fixture = make({});
        const root: HTMLElement = fixture.nativeElement;
        const number = root.querySelector(".quantity-input-div-magnitude") as HTMLInputElement;
        number.value = "70";
        number.dispatchEvent(new Event("input"));
        expect(number.getAttribute("max")).toBe("300");
        const select = root.querySelector("select") as HTMLSelectElement;
        select.value = "[lb_av]";
        select.dispatchEvent(new Event("change"));
        fixture.detectChanges();
        expect(number.getAttribute("max")).toBe("660");
        expect(fixture.componentInstance.magnitude()).toBe("70");
        expect(fixture.componentInstance.unit()).toBe("[lb_av]");
    });

    test("one unit is text, linked to the number, and submitted with it", () => {
        const root: HTMLElement = make({ units: [units[0]], name: "weight" }).nativeElement;
        expect(root.querySelector("select")).toBeNull();
        const unit = root.querySelector(".quantity-input-div-unit") as HTMLElement;
        expect(
            root.querySelector(".quantity-input-div-magnitude")!.getAttribute("aria-describedby"),
        ).toBe(unit.id);
        expect(root.querySelector('input[type="hidden"]')!.getAttribute("name")).toBe(
            "weight-unit",
        );
    });
});

test("P65-T7: a disabled quantity submits neither the number nor the unit", () => {
    for (const [list, disabled] of [
        [[units[0]], false],
        [[units[0]], true],
        [units, false],
        [units, true],
    ] as const) {
        const fixture = make({ units: [...list], name: "weight", disabled });
        const form = document.body.appendChild(document.createElement("form"));
        form.appendChild(fixture.nativeElement);
        expect([...new FormData(form).keys()]).toEqual(
            disabled ? [] : ["weight-magnitude", "weight-unit"],
        );
        form.remove();
    }
});

test.each([1, 2])(
    "an external form owns both submitted parts with %i unit choices",
    async (count) => {
        const form = document.createElement("form");
        form.id = "weight-form";
        document.body.append(form);
        try {
            const choices = units.slice(0, count);
            const initial = count === 1 ? "unavailable" : "[lb_av]";
            const fixture = make({
                units: choices,
                name: "weight",
                magnitude: "75",
                unit: initial,
                form: form.id,
            });
            const container = fixture.nativeElement as HTMLElement;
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
            fixture.detectChanges();
            expect(values()).toEqual(["30", "kg", "300"]);
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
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
            const props = {
                label: "Weight",
                magnitudeLabel: "Amount",
                unitLabel: "Unit",
                units,
                name: "weight",
                magnitude: "75",
                unit: "[lb_av]",
                form: form.id,
            };
            const fixture = make(props);
            const container: HTMLElement = fixture.nativeElement;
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
            fixture.detectChanges();
            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            if (part === "magnitude") await type("41");
            else await choose("kg");
            form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
            expect(values()).toEqual(
                part === "magnitude" ? ["41", "[lb_av]", "660"] : ["75", "kg", "300"],
            );
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            fixture.detectChanges();
            expect(values()).toEqual(["75", "[lb_av]", "660"]);
        } finally {
            form.remove();
        }
    },
);

test.each(["single", "empty", "multiple"])(
    "a removed unit stays removed when the replacement list is %s",
    async (kind) => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            const fixture = make({ name: "weight", magnitude: "0" });
            form.append(fixture.nativeElement);
            const replace = async (options: typeof units) => {
                fixture.componentRef.setInput("units", options);
                fixture.detectChanges();
            };
            const select = form.querySelector("select")!;
            const read = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                form.querySelector("input")!.max,
            ];
            select.value = "[lb_av]";
            select.dispatchEvent(new Event("change", { bubbles: true }));
            fixture.detectChanges();
            expect(read()).toEqual(["0", "[lb_av]", "660"]);
            const grams = { value: "g", label: "grams", min: 0, max: 1000, step: 1 };
            await replace(
                kind === "single" ? [units[0]] : kind === "empty" ? [] : [units[0], grams],
            );
            expect(read()).toEqual(kind === "empty" ? ["0", null, ""] : ["0", "kg", "300"]);
            await replace([...units]);
            expect(read()).toEqual(["0", "kg", "300"]);
        } finally {
            form.remove();
        }
    },
);

test.each(["disabled", "missing"])(
    "ignores a queued edit when the field or choice is %s",
    async (reason) => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            const group = form.appendChild(document.createElement("fieldset"));
            const fixture = make({ name: "mass", magnitude: "350.5", unit: "[lb_av]" });
            group.append(fixture.nativeElement);
            const amount = group.querySelector("input")!;
            const unit = group.querySelector("select")!;
            if (reason === "disabled") {
                group.disabled = true;
                amount.value = "41";
                amount.dispatchEvent(new Event("input", { bubbles: true }));
                fixture.detectChanges();
            }
            const next = reason === "disabled" ? "kg" : "removed";
            unit.value = next;
            unit.dispatchEvent(new Event("change", { bubbles: true }));
            fixture.detectChanges();
            group.disabled = false;
            expect([amount.value, unit.value, amount.max]).toEqual(["350.5", "[lb_av]", "660"]);
            expect([...new FormData(form).values()]).toEqual(["350.5", "[lb_av]"]);
            unit.value = "kg";
            unit.dispatchEvent(new Event("change", { bubbles: true }));
            fixture.detectChanges();
            expect([amount.value, unit.value, amount.max, amount.validity.rangeOverflow]).toEqual([
                "350.5",
                "kg",
                "300",
                true,
            ]);
        } finally {
            form.remove();
        }
    },
);
