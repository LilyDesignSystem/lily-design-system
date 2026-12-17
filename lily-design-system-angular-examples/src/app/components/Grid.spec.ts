import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Grid } from "./Grid";

describe("Grid", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.grid");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.grid");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    const style = (setup: (f: any) => void) => {
        const fixture = TestBed.createComponent(Grid);
        setup(fixture);
        fixture.detectChanges();
        return fixture.nativeElement.querySelector("div.grid").getAttribute("style") as string;
    };

    test("defaults to 12 equal columns", () => {
        expect(style(() => {})).toMatch(/repeat\(12, minmax\(0(px)?, 1fr\)\)/);
    });

    test("minColumnWidth generates a fluid auto-fit template", () => {
        const s = style((f) => f.componentRef.setInput("minColumnWidth", "12rem"));
        expect(s).toContain("repeat(auto-fit, minmax(min(12rem, 100%), 1fr))");
    });

    test("minColumnWidth wins over columns", () => {
        const s = style((f) => {
            f.componentRef.setInput("columns", 3);
            f.componentRef.setInput("minColumnWidth", "120px");
        });
        expect(s).toContain("min(120px, 100%)");
        expect(s).not.toContain("repeat(3,");
    });

    test("never names its root", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".grid");
        expect(el.hasAttribute("aria-label")).toBe(false);
        expect(el.hasAttribute("role")).toBe(false);
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle false writes no style attribute", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.componentRef.setInput("columns", "cards");
        fixture.componentRef.setInput("gap", "md");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".grid");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("cards");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.hasAttribute("data-min-column-width")).toBe(false);
    });

    test("inlineStyle false keeps data-min-column-width", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.componentRef.setInput("minColumnWidth", "12rem");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".grid");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-min-column-width")).toBe("12rem");
        expect(el.getAttribute("data-columns")).toBe("12");
        expect(el.getAttribute("data-gap")).toBe("1rem");
    });

    test("inlineStyle false stays without a style attribute when its inputs change", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.componentRef.setInput("columns", 3);
        fixture.detectChanges();
        fixture.componentRef.setInput("columns", 4);
        fixture.componentRef.setInput("gap", "lg");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".grid");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("4");
        expect(el.getAttribute("data-gap")).toBe("lg");
    });

    test("by default writes the inline style and no data-gap", () => {
        const fixture = TestBed.createComponent(Grid);
        fixture.componentRef.setInput("columns", 3);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".grid");
        expect(el.style.display).toBe("grid");
        expect(el.style.gap).toBe("1rem");
        expect(el.hasAttribute("data-gap")).toBe(false);
    });
});
