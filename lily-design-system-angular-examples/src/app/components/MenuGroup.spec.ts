import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { MenuGroup } from "./MenuGroup";

describe("MenuGroup", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(MenuGroup);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.menu-group");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(MenuGroup);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.menu-group");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("has role=group, as in Svelte", () => {
        const fixture = TestBed.createComponent(MenuGroup);
        fixture.componentRef.setInput("label", "Story");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".menu-group");
        expect(el.getAttribute("role")).toBe("group");
        expect(el.getAttribute("aria-label")).toBe("Story");
    });

    // The stable sub-classes the Svelte catalog renders (tasks.md P96-T76).
    test("shows the label as menu-group-heading, hidden from assistive technology", () => {
        const fixture = TestBed.createComponent(MenuGroup);
        fixture.componentRef.setInput("label", "Story");
        fixture.detectChanges();
        const heading = fixture.nativeElement.querySelector(".menu-group-heading");
        expect(heading.textContent.trim()).toBe("Story");
        expect(heading.getAttribute("aria-hidden")).toBe("true");
    });
});
