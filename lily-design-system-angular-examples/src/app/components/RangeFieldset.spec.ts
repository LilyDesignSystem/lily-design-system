import { Component } from "@angular/core";
import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { RangeFieldset } from "./RangeFieldset";

const base = { legend: "Price", minimumLabel: "Lowest price", maximumLabel: "Highest price" };

/** The component inside a real form from its first render, as an application has it. */
@Component({
    standalone: true,
    imports: [RangeFieldset],
    template: `<form><lily-range-fieldset legend="Price" minimumLabel="Lowest price" maximumLabel="Highest price" [minimum]="20" [maximum]="80" /></form>`,
})
class InForm {}

function render(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(RangeFieldset);
    for (const [k, v] of Object.entries({ ...base, ...inputs }))
        fixture.componentRef.setInput(k, v);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    return {
        fixture,
        root,
        lower: root.querySelector(".range-fieldset-minimum") as HTMLInputElement,
        upper: root.querySelector(".range-fieldset-maximum") as HTMLInputElement,
    };
}

function move(input: HTMLInputElement, value: string) {
    input.value = value;
    input.dispatchEvent(new Event("input"));
}

describe("RangeFieldset", () => {
    test("is a fieldset with a legend and two range inputs on one scale", () => {
        const { root, lower, upper } = render({ min: 10, max: 90, step: 5, className: "extra" });
        const fieldset = root.querySelector("fieldset.range-fieldset")!;
        expect(fieldset.classList.contains("extra")).toBe(true);
        expect(fieldset.querySelector("legend.range-fieldset-legend")?.textContent).toBe("Price");
        expect(lower.getAttribute("aria-label")).toBe("Lowest price");
        expect(upper.getAttribute("aria-label")).toBe("Highest price");
        for (const input of [lower, upper]) {
            expect(input.type).toBe("range");
            expect(input.min).toBe("10");
            expect(input.max).toBe("90");
            expect(input.step).toBe("5");
        }
        expect(lower.value).toBe("10");
        expect(upper.value).toBe("90");
    });

    test("the lower thumb stops at the upper one", () => {
        const { fixture, lower } = render({ minimum: 20, maximum: 60 });
        const changes: [number, number][] = [];
        fixture.componentInstance.change.subscribe((value) => changes.push(value));
        move(lower, "80");
        expect(lower.value).toBe("60");
        expect(fixture.componentInstance.minimum()).toBe(60);
        expect(changes.at(-1)).toEqual([60, 60]);
    });

    test("the upper thumb stops at the lower one", () => {
        const { fixture, upper } = render({ minimum: 20, maximum: 60 });
        move(upper, "5");
        expect(upper.value).toBe("20");
        expect(fixture.componentInstance.maximum()).toBe(20);
    });

    test("both values submit as their own form fields", () => {
        const { root } = render({
            minimum: 25,
            maximum: 75,
            minimumName: "price-min",
            maximumName: "price-max",
        });
        const form = document.createElement("form");
        form.append(root.querySelector("fieldset")!);
        const data = new FormData(form);
        expect(data.get("price-min")).toBe("25");
        expect(data.get("price-max")).toBe("75");
    });

    test("a form reset puts both thumbs back", () => {
        const { root, lower, upper } = render({ minimum: 25, maximum: 75 });
        const form = document.createElement("form");
        form.append(root.querySelector("fieldset")!);
        move(lower, "40");
        move(upper, "50");
        form.reset();
        expect(lower.value).toBe("25");
        expect(upper.value).toBe("75");
    });

    test("after a form reset the thumbs stay back, and the next move clamps against them", async () => {
        const fixture = TestBed.createComponent(InForm);
        fixture.detectChanges();
        await fixture.whenStable();
        const root: HTMLElement = fixture.nativeElement;
        const form = root.querySelector("form")!;
        const lower = root.querySelector(".range-fieldset-minimum") as HTMLInputElement;
        const upper = root.querySelector(".range-fieldset-maximum") as HTMLInputElement;
        move(lower, "50");
        fixture.detectChanges();
        await fixture.whenStable();
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        await fixture.whenStable();
        expect(lower.value).toBe("20");
        move(upper, "30");
        expect(upper.value).toBe("30");
    });

    test("disabled disables both thumbs", () => {
        const { root } = render({ disabled: true });
        expect((root.querySelector("fieldset") as HTMLFieldSetElement).disabled).toBe(true);
    });
});

test("the form owns both thumbs and resets to the ordered pair even after an immediate edit", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "outside-range";
    try {
        const { fixture, lower, upper } = render({
            minimum: 75,
            maximum: 30,
            minimumName: "from",
            maximumName: "to",
            form: form.id,
        });
        const read = () => [...new FormData(form).values()];
        expect(read()).toEqual(["30", "30"]);
        upper.value = "95";
        upper.dispatchEvent(new Event("input", { bubbles: true }));
        form.reset();
        lower.value = "15";
        lower.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect(fixture.componentInstance.minimum()).toBe(15);
        expect(fixture.componentInstance.maximum()).toBe(30);
        expect(read()).toEqual(["15", "30"]);
    } finally {
        form.remove();
    }
});

test("disabled thumbs do not publish queued input events", () => {
    const { fixture, lower, upper } = render({ minimum: 20, maximum: 80, disabled: true });
    const changes: unknown[] = [];
    fixture.componentInstance.change.subscribe((pair) => changes.push(pair));
    for (const field of [lower, upper]) {
        field.value = "42";
        field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    expect(changes).toEqual([]);
    expect(fixture.componentInstance.minimum()).toBe(20);
});

test("reversed limits leave a single position for both thumbs", () => {
    const { fixture, lower, upper } = render({ min: 65, max: 10, minimum: -8, maximum: 92 });
    for (const field of [lower, upper])
        expect([field.min, field.max, field.value]).toEqual(["65", "65", "65"]);
});

test("narrowing the scale keeps an edit on the other thumb and does not change reset defaults", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "changing-scale";
    try {
        const { fixture, lower, upper } = render({ form: form.id, minimum: 20, maximum: 80 });
        const update = (max: number) => {
            fixture.componentRef.setInput("max", max);
            fixture.detectChanges();
        };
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

test("reset follows the current form, ignores cancellation and stops on destroy", async () => {
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    first.id = "first-owner";
    second.id = "second-owner";
    try {
        const { fixture, lower, upper } = render({ minimum: 15, maximum: 70, form: first.id });
        const model = fixture.componentInstance;
        const read = () => [model.minimum(), model.maximum()];
        const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
        move(lower, "40");
        move(upper, "65");
        fixture.componentRef.setInput("form", second.id);
        fixture.detectChanges();
        expect(lower.form).toBe(second);
        expect(upper.form).toBe(second);
        first.reset();
        second.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        second.reset();
        await settle();
        expect(read()).toEqual([40, 65]);
        second.reset();
        await settle();
        expect(read()).toEqual([15, 70]);
        move(upper, "55");
        second.reset();
        fixture.destroy();
        await settle();
        expect(read()).toEqual([15, 55]);
    } finally {
        first.remove();
        second.remove();
    }
});
