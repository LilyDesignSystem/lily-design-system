// A browser reports a half-typed number or date ("-", "1e", "1.") as blank. Writing that blank back wipes it.
import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { DateInput } from "./DateInput";
import { NumberInput } from "./NumberInput";
import { TimeInput } from "./TimeInput";

const native = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!;

/** Makes the box read blank, as a half-typed entry does, and records what is written into it. */
function halfType(field: HTMLInputElement): string[] {
    const writes: string[] = [];
    native.set!.call(field, "");
    Object.defineProperty(field, "value", {
        configurable: true,
        get: () => native.get!.call(field),
        set: (value: string) => {
            writes.push(value);
            native.set!.call(field, value);
        },
    });
    return writes;
}

describe("a half-typed entry", () => {
    test.each([
        ["NumberInput", NumberInput, "1"],
        ["DateInput", DateInput, "2027-01-02"],
        ["TimeInput", TimeInput, "09:30"],
    ] as const)("stays in a %s", (_, Subject, start) => {
        const fixture = TestBed.createComponent(Subject as typeof NumberInput);
        fixture.componentRef.setInput("label", "L");
        fixture.componentRef.setInput("value", start);
        fixture.detectChanges();
        const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
        expect(field.value).toBe(start);
        const writes = halfType(field);
        field.dispatchEvent(new Event("input"));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe("");
        expect(writes).toEqual([]);
    });

    test("a value the app changes is still shown, and the same number is left as typed", () => {
        const fixture = TestBed.createComponent(NumberInput);
        fixture.componentRef.setInput("label", "L");
        const show = (value: string) => {
            fixture.componentRef.setInput("value", value);
            fixture.detectChanges();
        };
        show("3");
        const field: HTMLInputElement = fixture.nativeElement.querySelector("input");
        field.value = "2.0";
        show("2");
        expect(field.value).toBe("2.0");
        show("7");
        expect(field.value).toBe("7");
        show("");
        expect(field.value).toBe("");
    });
});
