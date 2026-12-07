import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { NestBackButton } from "./NestBackButton";

@Component({
    standalone: true,
    imports: [NestBackButton],
    template: `<button lily-nest-back-button className="extra" data-test="x">Words</button>`,
})
class Host {}

describe("NestBackButton", () => {
    test("renders its element with the base class, class hook and attributes", () => {
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("button.nest-back-button") as HTMLElement;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });
});
