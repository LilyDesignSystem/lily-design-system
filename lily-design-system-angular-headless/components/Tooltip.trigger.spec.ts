import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { Tooltip } from "./Tooltip";

@Component({
    standalone: true,
    imports: [Tooltip],
    template: `<button type="button" id="save">Save</button>
        <lily-tooltip label="Save the draft" triggerId="save" />`,
})
class Host {}

describe("Tooltip with triggerId", () => {
    test("shows on the trigger's keyboard focus and hides on Escape", async () => {
        const fixture = TestBed.createComponent(Host);
        document.body.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        await fixture.whenStable();
        const panel = (): HTMLElement => fixture.nativeElement.querySelector(".tooltip");
        expect(panel().hidden).toBe(true);
        const button: HTMLButtonElement = fixture.nativeElement.querySelector("button");
        button.focus();
        fixture.detectChanges();
        await fixture.whenStable();
        expect(panel().hidden).toBe(false);
        button.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        fixture.detectChanges();
        await fixture.whenStable();
        expect(panel().hidden).toBe(true);
        fixture.nativeElement.remove();
    });
});
