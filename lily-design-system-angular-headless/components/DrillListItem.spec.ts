import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { DrillListItem } from "./DrillListItem";

@Component({
    standalone: true,
    imports: [DrillListItem],
    template: `<li lily-drill-list-item className="extra" data-test="x">Words</li>`,
})
class Host {}

describe("DrillListItem", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("li.drill-list-item") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
