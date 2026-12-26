import { fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import { resetDevWarnings } from "../../components/dev-warning";
import Subject from "../../components/QuantityInputDiv.vue";

const units = [
    { value: "kg", label: "kilograms", min: 0, max: 300, step: 0.1 },
    { value: "[lb_av]", label: "pounds", min: 0, max: 660, step: 0.1 },
];

afterEach(() => {
    vi.restoreAllMocks();
    resetDevWarnings();
});

describe("QuantityInputDiv", () => {
    test("renders a named group with a labelled number and a labelled unit select", () => {
        render(Subject, {
            props: { label: "Weight", magnitudeLabel: "Amount", unitLabel: "Unit", units },
        });
        expect(screen.getByRole("group", { name: "Weight" }).className).toContain(
            "quantity-input-div",
        );
        expect((screen.getByLabelText("Amount") as HTMLInputElement).type).toBe("number");
        expect((screen.getByLabelText("Unit") as HTMLSelectElement).value).toBe("kg");
    });

    test("the number takes the limits of the unit chosen, and keeps its value", async () => {
        render(Subject, {
            props: { label: "Weight", magnitudeLabel: "Amount", unitLabel: "Unit", units },
        });
        const number = screen.getByLabelText("Amount") as HTMLInputElement;
        await fireEvent.update(number, "70");
        expect(number.max).toBe("300");
        await fireEvent.update(screen.getByLabelText("Unit"), "[lb_av]");
        expect(number.max).toBe("660");
        expect(number.value).toBe("70");
    });

    test("one unit is text, linked to the number, and submitted with it", () => {
        const { container } = render(Subject, {
            props: { label: "Weight", magnitudeLabel: "Amount", units: [units[0]], name: "weight" },
        });
        expect(container.querySelector("select")).toBeNull();
        const unit = container.querySelector(".quantity-input-div-unit") as HTMLElement;
        expect(screen.getByLabelText("Amount").getAttribute("aria-describedby")).toBe(unit.id);
        expect((container.querySelector('input[type="hidden"]') as HTMLInputElement).name).toBe(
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
        const form = document.body.appendChild(document.createElement("form"));
        const view = render(Subject, {
            container: form,
            props: {
                label: "Weight",
                magnitudeLabel: "Amount",
                unitLabel: "Unit",
                units: [...list],
                name: "weight",
                disabled,
            },
        });
        expect([...new FormData(form).keys()]).toEqual(
            disabled ? [] : ["weight-magnitude", "weight-unit"],
        );
        view.unmount();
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
            const { container } = render(Subject, {
                props: {
                    label: "Weight",
                    magnitudeLabel: "Amount",
                    unitLabel: "Unit",
                    units: choices,
                    name: "weight",
                    magnitude: "75",
                    unit: initial,
                    form: form.id,
                },
            });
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
            await Promise.resolve();
            expect(values()).toEqual(["30", "kg", "300"]);
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await Promise.resolve();
            expect(values()).toEqual(["30", "kg", "300"]);
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            await Promise.resolve();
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
            const { container } = render(Subject, { props });
            const amount = container.querySelector<HTMLInputElement>('input[type="number"]')!;
            const unit = container.querySelector("select")!;
            const type = (value: string) => fireEvent.input(amount, { target: { value } });
            const choose = (value: string) => fireEvent.change(unit, { target: { value } });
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

test.each(["single", "empty", "multiple"])(
    "a removed unit stays removed when the replacement list is %s",
    async (kind) => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            const { rerender } = render(Subject, {
                container: form,
                props: {
                    label: "Weight",
                    magnitudeLabel: "Amount",
                    unitLabel: "Unit",
                    units,
                    name: "weight",
                    magnitude: "0",
                },
            });
            const replace = async (options: typeof units) => rerender({ units: options });
            const select = form.querySelector("select")!;
            const read = () => [
                new FormData(form).get("weight-magnitude"),
                new FormData(form).get("weight-unit"),
                form.querySelector("input")!.max,
            ];
            await fireEvent.change(select, { target: { value: "[lb_av]" } });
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

test("an unavailable unit from the parent is replaced before a later list can revive it", async () => {
    const { rerender, emitted } = render(Subject, {
        props: {
            label: "Weight",
            magnitudeLabel: "Amount",
            unitLabel: "Unit",
            units,
            unit: "[lb_av]",
        },
    });
    await rerender({ unit: "g" });
    expect(emitted()["update:unit"]?.at(-1)).toEqual(["kg"]);
    await rerender({
        units: [...units, { value: "g", label: "grams", min: 0, max: 1000, step: 1 }],
    });
    expect((screen.getByLabelText("Unit") as HTMLSelectElement).value).toBe("kg");
    expect((screen.getByLabelText("Amount") as HTMLInputElement).max).toBe("300");
});

test.each(["disabled", "missing"])(
    "ignores a queued edit when the field or choice is %s",
    async (reason) => {
        const form = document.body.appendChild(document.createElement("form"));
        try {
            const group = form.appendChild(document.createElement("fieldset"));
            render(Subject, {
                container: group,
                props: {
                    label: "Mass",
                    magnitudeLabel: "Amount",
                    unitLabel: "Unit",
                    units,
                    name: "mass",
                    magnitude: "350.5",
                    unit: "[lb_av]",
                },
            });
            const amount = group.querySelector("input")!;
            const unit = group.querySelector("select")!;
            if (reason === "disabled") {
                group.disabled = true;
                await fireEvent.input(amount, { target: { value: "41" } });
            }
            const next = reason === "disabled" ? "kg" : "removed";
            await fireEvent.change(unit, { target: { value: next } });
            group.disabled = false;
            expect([amount.value, unit.value, amount.max]).toEqual(["350.5", "[lb_av]", "660"]);
            expect([...new FormData(form).values()]).toEqual(["350.5", "[lb_av]"]);
            await fireEvent.change(unit, { target: { value: "kg" } });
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
