import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";

import Subject from "./RangeFieldset.vue";

const base = { legend: "Price", minimumLabel: "Lowest price", maximumLabel: "Highest price" };

function thumbs() {
    return {
        lower: screen.getByLabelText("Lowest price") as HTMLInputElement,
        upper: screen.getByLabelText("Highest price") as HTMLInputElement,
    };
}

describe("RangeFieldset", () => {
    test("is a fieldset named by its legend, with two range inputs on one scale", () => {
        render(Subject, { props: { ...base, min: 10, max: 90, step: 5 } });
        const group = screen.getByRole("group", { name: "Price" });
        expect(group.tagName).toBe("FIELDSET");
        expect(group.className).toContain("range-fieldset");
        expect(group.querySelector("legend.range-fieldset-legend")?.textContent).toBe("Price");
        const { lower, upper } = thumbs();
        expect(lower.className).toBe("range-fieldset-minimum");
        expect(upper.className).toBe("range-fieldset-maximum");
        for (const input of [lower, upper]) {
            expect(input.type).toBe("range");
            expect(input.min).toBe("10");
            expect(input.max).toBe("90");
            expect(input.step).toBe("5");
        }
        expect(lower.value).toBe("10");
        expect(upper.value).toBe("90");
    });

    test("the lower thumb stops at the upper one", async () => {
        const { emitted } = render(Subject, { props: { ...base, minimum: 20, maximum: 60 } });
        const { lower } = thumbs();
        await fireEvent.update(lower, "80");
        expect(lower.value).toBe("60");
        expect(emitted().change.at(-1)).toEqual([60, 60]);
        expect(emitted()["update:minimum"].at(-1)).toEqual([60]);
    });

    test("the upper thumb stops at the lower one", async () => {
        render(Subject, { props: { ...base, minimum: 20, maximum: 60 } });
        const { upper } = thumbs();
        await fireEvent.update(upper, "5");
        expect(upper.value).toBe("20");
    });

    test("both values submit as their own form fields", () => {
        const { container } = render(Subject, {
            props: {
                ...base,
                minimum: 25,
                maximum: 75,
                minimumName: "price-min",
                maximumName: "price-max",
            },
        });
        const form = document.createElement("form");
        form.append(container.querySelector("fieldset")!);
        const data = new FormData(form);
        expect(data.get("price-min")).toBe("25");
        expect(data.get("price-max")).toBe("75");
    });

    test("a form reset puts both thumbs back", async () => {
        const { container } = render(Subject, { props: { ...base, minimum: 25, maximum: 75 } });
        const form = document.createElement("form");
        form.append(container.querySelector("fieldset")!);
        const { lower, upper } = {
            lower: form.querySelector(".range-fieldset-minimum") as HTMLInputElement,
            upper: form.querySelector(".range-fieldset-maximum") as HTMLInputElement,
        };
        await fireEvent.update(lower, "40");
        await fireEvent.update(upper, "50");
        form.reset();
        expect(lower.value).toBe("25");
        expect(upper.value).toBe("75");
    });

    test("after a form reset the thumbs stay back, and the next move clamps against them", async () => {
        const form = document.createElement("form");
        document.body.append(form);
        render(Subject, { container: form, props: { ...base, minimum: 20, maximum: 80 } });
        const lower = form.querySelector(".range-fieldset-minimum") as HTMLInputElement;
        const upper = form.querySelector(".range-fieldset-maximum") as HTMLInputElement;
        await fireEvent.update(lower, "50");
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(lower.value).toBe("20");
        await fireEvent.update(upper, "30");
        expect(upper.value).toBe("30");
        form.remove();
    });

    test("disabled disables both thumbs", () => {
        render(Subject, { props: { ...base, disabled: true } });
        expect((screen.getByRole("group") as HTMLFieldSetElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: base, attrs: { "data-testid": "rf" } });
        expect(screen.getByTestId("rf")).toBeTruthy();
    });
});

test("the form owns both thumbs and resets to the ordered pair even after an immediate edit", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "outside-range";
    try {
        render(Subject, {
            props: {
                ...base,
                minimum: 75,
                maximum: 30,
                minimumName: "from",
                maximumName: "to",
                form: form.id,
            },
        });
        const { lower, upper } = thumbs();
        const read = () => [...new FormData(form).values()];
        expect(read()).toEqual(["30", "30"]);
        upper.value = "95";
        upper.dispatchEvent(new Event("input", { bubbles: true }));
        form.reset();
        lower.value = "15";
        lower.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(read()).toEqual(["15", "30"]);
    } finally {
        form.remove();
    }
});

test("disabled thumbs do not publish queued input events", () => {
    const view = render(Subject, { props: { ...base, minimum: 20, maximum: 80, disabled: true } });
    const { lower, upper } = thumbs();
    for (const field of [lower, upper]) {
        field.value = "42";
        field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(view.emitted().change).toBeUndefined();
    expect(view.emitted()["update:minimum"]).toBeUndefined();
});

test("reversed limits leave a single position for both thumbs", () => {
    render(Subject, { props: { ...base, min: 65, max: 10, minimum: -8, maximum: 92 } });
    const { lower, upper } = thumbs();
    for (const field of [lower, upper])
        expect([field.min, field.max, field.value]).toEqual(["65", "65", "65"]);
});

test("narrowing the scale keeps an edit on the other thumb and does not change reset defaults", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "changing-scale";
    try {
        const { rerender } = render(Subject, {
            props: { ...base, form: form.id, minimum: 20, maximum: 80 },
        });
        const update = (max: number) => rerender({ max });
        const { lower, upper } = thumbs();
        expect(lower.form).toBe(form);
        lower.value = "45";
        lower.dispatchEvent(new Event("input", { bubbles: true }));
        await update(60);
        expect([lower.value, upper.value]).toEqual(["45", "60"]);
        await update(35);
        expect([lower.value, upper.value]).toEqual(["35", "35"]);
        await update(100);
        form.reset();
        expect([lower.value, upper.value]).toEqual(["20", "80"]);
    } finally {
        form.remove();
    }
});

test("reset follows a new form and ignores cancelled and disposed work", async () => {
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    first.id = "first-owner";
    second.id = "second-owner";
    try {
        const { rerender, emitted, unmount } = render(Subject, {
            props: { ...base, minimum: 15, maximum: 70, form: first.id },
        });
        const { lower, upper } = thumbs();
        const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
        await fireEvent.update(lower, "40");
        await fireEvent.update(upper, "65");
        await rerender({ form: second.id });
        expect(lower.form).toBe(second);
        expect(upper.form).toBe(second);
        first.reset();
        second.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        second.reset();
        await settle();
        expect(emitted()["update:maximum"]).toEqual([[65]]);
        second.reset();
        await settle();
        expect(emitted()["update:minimum"]).toEqual([[40], [15]]);
        expect(emitted()["update:maximum"]).toEqual([[65], [70]]);
        await fireEvent.update(upper, "55");
        expect(emitted()["update:maximum"]).toEqual([[65], [70], [55]]);
        second.reset();
        unmount();
        const read = vi.spyOn(upper, "valueAsNumber", "get");
        await settle();
        expect(read).not.toHaveBeenCalled();
        read.mockRestore();
    } finally {
        first.remove();
        second.remove();
    }
});
