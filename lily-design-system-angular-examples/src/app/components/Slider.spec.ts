import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Slider } from "./Slider";

describe("Slider", () => {
    function render(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(Slider);
        for (const [k, v] of Object.entries(inputs)) fixture.componentRef.setInput(k, v);
        fixture.detectChanges();
        return fixture;
    }

    test("appends the className input to the root class list", () => {
        const el = render({ className: "extra" }).nativeElement.querySelector("input.slider");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("renders a range input with value, min, max, step and label", () => {
        const el = render({
            label: "Volume",
            value: 30,
            min: 10,
            max: 50,
            step: 5,
        }).nativeElement.querySelector("input.slider");
        expect(el.type).toBe("range");
        expect(el.getAttribute("aria-label")).toBe("Volume");
        expect(el.min).toBe("10");
        expect(el.max).toBe("50");
        expect(el.step).toBe("5");
        expect(el.value).toBe("30");
    });

    test("writes the input's value back to the value model", () => {
        const fixture = render();
        const el = fixture.nativeElement.querySelector("input.slider");
        el.value = "40";
        el.dispatchEvent(new Event("input"));
        expect(fixture.componentInstance.value()).toBe(40);
    });

    test("disabled disables the input", () => {
        expect(
            render({ disabled: true }).nativeElement.querySelector("input.slider").disabled,
        ).toBe(true);
    });
});

test("a slider edit after reset supersedes the pending model restore", async () => {
    const form = document.createElement("form");
    document.body.append(form);
    const fixture = TestBed.createComponent(Slider);
    fixture.componentRef.setInput("label", "Volume");
    fixture.componentRef.setInput("value", 20);
    form.append(fixture.nativeElement);
    fixture.detectChanges();
    const field = form.querySelector("input")!;
    try {
        form.reset();
        field.value = "75";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect([field.value, fixture.componentInstance.value()]).toEqual(["75", 75]);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect([field.value, fixture.componentInstance.value()]).toEqual(["20", 20]);
    } finally {
        fixture.destroy();
        form.remove();
    }
});

test("a slider follows its external owner and submits a bounded fractional value", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "speed-owner";
    const fixture = TestBed.createComponent(Slider);
    try {
        for (const [key, value] of Object.entries({
            label: "Speed",
            form: form.id,
            name: "speed",
            min: 100,
            max: 200,
            step: 0.25,
            value: 150.25,
        }))
            fixture.componentRef.setInput(key, value);
        fixture.detectChanges();
        await fixture.whenStable();
        const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
        expect(field.valueAsNumber).toBe(150.25);
        expect(new FormData(form).get("speed")).toBe("150.25");
        field.value = "175.75";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        fixture.componentRef.setInput("min", 160);
        fixture.detectChanges();
        form.reset();
        expect(field.valueAsNumber).toBe(160);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(fixture.componentInstance.value()).toBe(160);
        fixture.componentRef.setInput("disabled", true);
        fixture.detectChanges();
        field.value = "170";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        expect(fixture.componentInstance.value()).toBe(160);
    } finally {
        fixture.destroy();
        form.remove();
    }
});

test("a reversed range has a single position and malformed values use a finite midpoint", () => {
    const fixture = TestBed.createComponent(Slider);
    const field = () => fixture.nativeElement.querySelector("input") as HTMLInputElement;
    for (const [min, max, value, expected] of [
        [120, 90, 150, 120],
        [NaN, Infinity, NaN, 50],
    ]) {
        for (const [key, prop] of Object.entries({ min, max, value }))
            fixture.componentRef.setInput(key, prop);
        fixture.detectChanges();
        expect(field().valueAsNumber).toBe(expected);
        expect(field().max).toBe(String(min === 120 ? 120 : 100));
    }
});
