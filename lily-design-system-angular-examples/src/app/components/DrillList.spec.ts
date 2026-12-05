import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { DrillList } from "./DrillList";

@Component({
    standalone: true,
    imports: [DrillList],
    template: `<ol lily-drill-list className="extra" data-test="x">Words</ol>`,
})
class Host {}

describe("DrillList", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("ol.drill-list") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
