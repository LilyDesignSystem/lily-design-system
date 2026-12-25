import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { AngleSliderRangeInput } from "./AngleSliderRangeInput";

describe("AngleSliderRangeInput", () => {
    test("renders the input root with the base class", () => {
        const fixture = TestBed.createComponent(AngleSliderRangeInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.angle-slider-range-input");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(AngleSliderRangeInput);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.angle-slider-range-input");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    // Guards the canonical type from components/{slug}/AGENTS.md — every
    // typed input in this library once rendered type="text" (fixed
    // 2026-08-26), and nothing asserted otherwise.
    test('renders the canonical input type "range"', () => {
        const fixture = TestBed.createComponent(AngleSliderRangeInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.angle-slider-range-input");
        expect(el.getAttribute("type")).toBe("range");
    });

    test("carries the range and the value text", () => {
        const fixture = TestBed.createComponent(AngleSliderRangeInput);
        fixture.componentRef.setInput("max", 180);
        fixture.componentRef.setInput("step", 5);
        fixture.componentRef.setInput("value", "90");
        fixture.componentRef.setInput("valueTextSuffix", " degrees");
        fixture.componentRef.setInput("name", "hue");
        fixture.componentRef.setInput("id", "h");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input");
        expect(el.getAttribute("max")).toBe("180");
        expect(el.getAttribute("step")).toBe("5");
        expect(el.getAttribute("name")).toBe("hue");
        expect(el.getAttribute("id")).toBe("h");
        expect(el.getAttribute("aria-valuemax")).toBe("180");
        expect(el.getAttribute("aria-valuenow")).toBe("90");
        expect(el.getAttribute("aria-valuetext")).toBe("90 degrees");
    });
});

test("the angle and value text follow the external form and live limits", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "rotation";
    const fixture = TestBed.createComponent(AngleSliderRangeInput);
    try {
        for (const [key, value] of Object.entries({
            label: "Rotation",
            form: form.id,
            name: "angle",
            step: 15,
            value: "187.5",
        }))
            fixture.componentRef.setInput(key, value);
        fixture.detectChanges();
        await fixture.whenStable();
        const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
        const read = () => [
            new FormData(form).get("angle"),
            field.getAttribute("aria-valuenow"),
            field.getAttribute("aria-valuetext"),
        ];
        expect(read()).toEqual(["195", "195", "195°"]);
        field.value = "240";
        field.dispatchEvent(new Event("input"));
        fixture.componentRef.setInput("min", 210);
        fixture.componentRef.setInput("valueTextSuffix", " degrees");
        fixture.detectChanges();
        expect(read()).toEqual(["240", "240", "240 degrees"]);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        fixture.detectChanges();
        expect(read()).toEqual(["210", "210", "210 degrees"]);
        fixture.componentRef.setInput("disabled", true);
        fixture.detectChanges();
        field.value = "300";
        field.dispatchEvent(new Event("input"));
        expect(fixture.componentInstance.value()).toBe("210");
    } finally {
        fixture.destroy();
        form.remove();
    }
});

test("an empty angle has a numeric accessible value", () => {
    const fixture = TestBed.createComponent(AngleSliderRangeInput);
    fixture.detectChanges();
    const field = fixture.nativeElement.querySelector("input");
    expect(field.getAttribute("aria-valuenow")).toBe(field.value);
    expect(field.getAttribute("aria-valuetext")).toBe(field.value + "°");
});

test("a negative minimum preserves angles just below a decimal midpoint", () => {
    const fixture = TestBed.createComponent(AngleSliderRangeInput);
    fixture.componentRef.setInput("min", -90);
    fixture.componentRef.setInput("step", 0.1);
    fixture.componentRef.setInput("value", "0.14999999999999997");
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
    expect(field.value).toBe("0.1");
    expect(field.getAttribute("aria-valuenow")).toBe("0.1");
    expect(field.getAttribute("aria-valuetext")).toBe("0.1°");
});
