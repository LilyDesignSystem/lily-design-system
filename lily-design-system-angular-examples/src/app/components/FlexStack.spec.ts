import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { FlexStack } from "./FlexStack";

describe("FlexStack", () => {
    test("renders the div root with the base class", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.flex-stack");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("div.flex-stack");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("never names its root", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.hasAttribute("aria-label")).toBe(false);
        expect(el.hasAttribute("role")).toBe(false);
    });

    test("lays out its items", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("direction", "row");
        fixture.componentRef.setInput("gap", "2rem");
        fixture.componentRef.setInput("align", "center");
        fixture.componentRef.setInput("justify", "end");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.style.display).toBe("flex");
        expect(el.style.flexDirection).toBe("row");
        expect(el.style.gap).toBe("2rem");
        expect(el.style.alignItems).toBe("center");
        expect(el.style.justifyContent).toBe("end");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle false writes no style attribute", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.componentRef.setInput("direction", "row");
        fixture.componentRef.setInput("gap", "md");
        fixture.componentRef.setInput("align", "center");
        fixture.componentRef.setInput("justify", "space-between");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.getAttribute("data-align")).toBe("center");
        expect(el.getAttribute("data-justify")).toBe("space-between");
    });

    test("inlineStyle false leaves out data-align and data-justify when unset", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.getAttribute("data-gap")).toBe("1rem");
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });

    test("inlineStyle false stays without a style attribute when its inputs change", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("inlineStyle", false);
        fixture.componentRef.setInput("gap", "sm");
        fixture.detectChanges();
        fixture.componentRef.setInput("gap", "lg");
        fixture.componentRef.setInput("direction", "row");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-gap")).toBe("lg");
        expect(el.getAttribute("data-direction")).toBe("row");
    });

    test("by default writes the inline style and no layout data-* beyond data-direction", () => {
        const fixture = TestBed.createComponent(FlexStack);
        fixture.componentRef.setInput("align", "center");
        fixture.componentRef.setInput("justify", "end");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".flex-stack");
        expect(el.style.display).toBe("flex");
        expect(el.style.gap).toBe("1rem");
        expect(el.hasAttribute("data-gap")).toBe(false);
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });
});
