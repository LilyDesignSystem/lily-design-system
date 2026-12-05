import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { DrillBackButton } from "./DrillBackButton";

@Component({
    standalone: true,
    imports: [DrillBackButton],
    template: `<button lily-drill-back-button className="extra" data-test="x">Words</button>`,
})
class Host {}

describe("DrillBackButton", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.drill-back-button") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
