import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { DrillButton } from "./DrillButton";

@Component({
    standalone: true,
    imports: [DrillButton],
    template: `<button lily-drill-button className="extra" data-test="x">Words</button>`,
})
class Host {}

describe("DrillButton", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.drill-button") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
