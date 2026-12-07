import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { NestListItem } from "./NestListItem";

@Component({
    standalone: true,
    imports: [NestListItem],
    template: `<li lily-nest-list-item className="extra" data-test="x">Words</li>`,
})
class Host {}

describe("NestListItem", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("li.nest-list-item") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
