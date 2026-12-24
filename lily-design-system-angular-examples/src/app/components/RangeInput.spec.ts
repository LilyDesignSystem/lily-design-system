import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { RangeInput } from "./RangeInput";

describe("RangeInput", () => {
    test("renders the input root with the base class", () => {
        const fixture = TestBed.createComponent(RangeInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.range-input");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(RangeInput);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.range-input");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    // Guards the canonical type from components/{slug}/AGENTS.md — every
    // typed input in this library once rendered type="text" (fixed
    // 2026-08-26), and nothing asserted otherwise.
    test('renders the canonical input type "range"', () => {
        const fixture = TestBed.createComponent(RangeInput);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input.range-input");
        expect(el.getAttribute("type")).toBe("range");
    });

    test("sets the range before the value, so a value above 100 is not clamped", () => {
        const fixture = TestBed.createComponent(RangeInput);
        fixture.componentRef.setInput("max", 200);
        fixture.componentRef.setInput("value", "150");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("input");
        expect(el.getAttribute("max")).toBe("200");
        expect(el.value).toBe("150");
    });
});

test("follows the external owner, preserving edits immediately after reset", async () => {
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    first.id = "first-range";
    second.id = "second-range";
    const fixture = TestBed.createComponent(RangeInput);
    try {
        for (const [key, val] of Object.entries({
            label: "Speed",
            form: first.id,
            name: "speed",
            min: 100,
            max: 200,
            value: "150",
        }))
            fixture.componentRef.setInput(key, val);
        fixture.detectChanges();
        await fixture.whenStable();
        const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
        const move = (value: string) => {
            field.value = value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
            fixture.detectChanges();
        };
        expect(new FormData(first).get("speed")).toBe("150");
        move("175");
        fixture.componentRef.setInput("form", second.id);
        fixture.detectChanges();
        await fixture.whenStable();
        first.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(new FormData(second).get("speed")).toBe("175");
        second.reset();
        expect(field.value).toBe("150");
        move("185");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(fixture.componentInstance.value()).toBe("185");
        fixture.componentRef.setInput("min", 160);
        fixture.detectChanges();
        second.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(fixture.componentInstance.value()).toBe("160");
        expect(field.value).toBe("160");
    } finally {
        fixture.destroy();
        first.remove();
        second.remove();
    }
});

test("uses a finite scale for invalid limits and ignores disabled input", () => {
    const fixture = TestBed.createComponent(RangeInput);
    for (const [key, val] of Object.entries({ label: "Speed", min: 120, max: 40, value: "130" }))
        fixture.componentRef.setInput(key, val);
    fixture.detectChanges();
    const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
    expect([field.min, field.max, field.value]).toEqual(["120", "120", "120"]);
    for (const [key, val] of Object.entries({ min: NaN, max: Infinity, value: "", disabled: true }))
        fixture.componentRef.setInput(key, val);
    fixture.detectChanges();
    expect([field.min, field.max, field.value]).toEqual(["0", "100", "50"]);
    field.value = "70";
    field.dispatchEvent(new Event("input"));
    expect(fixture.componentInstance.value()).toBe("");
});
