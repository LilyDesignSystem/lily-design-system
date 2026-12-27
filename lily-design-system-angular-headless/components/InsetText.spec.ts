import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";
import { Component } from "@angular/core";

import { InsetText } from "./InsetText";

describe("InsetText", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(InsetText);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.inset-text");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(InsetText);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.inset-text");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("has role=note with its label", () => {
        const fixture = TestBed.createComponent(InsetText);
        fixture.componentRef.setInput("label", "Story");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".inset-text");
        expect(el.getAttribute("role")).toBe("note");
        expect(el.getAttribute("aria-label")).toBe("Story");
    });

    // The note role can be replaced or removed (tasks.md P85-T26).
    test("[role] replaces the note role, and null removes it", () => {
        const fixture = TestBed.createComponent(InsetText);
        fixture.componentRef.setInput("role", "region");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".inset-text");
        expect(el.getAttribute("role")).toBe("region");
        fixture.componentRef.setInput("role", null);
        fixture.detectChanges();
        expect(el.hasAttribute("role")).toBe(false);
    });

    test("a role written on the element is not left on the host too", () => {
        @Component({
            standalone: true,
            imports: [InsetText],
            template: '<lily-inset-text role="region" label="Aside">x</lily-inset-text>',
        })
        class Host {}
        const fixture = TestBed.createComponent(Host);
        fixture.detectChanges();
        const host = fixture.nativeElement.querySelector("lily-inset-text");
        expect(host.querySelector(".inset-text").getAttribute("role")).toBe("region");
        expect(host.hasAttribute("role")).toBe(false);
    });
});
