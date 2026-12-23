import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Badge } from "./Badge";

describe("Badge", () => {
    test("renders the <span> root with the base class", () => {
        const fixture = TestBed.createComponent(Badge);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("span.badge");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Badge);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("span.badge");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });

    // A live region only when asked (tasks.md P85-T5).
    test("is a plain span by default; a label makes it role=img", () => {
        const fixture = TestBed.createComponent(Badge);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".badge");
        expect(el.getAttribute("role")).toBeNull();
        expect(el.getAttribute("aria-label")).toBeNull();
        fixture.componentRef.setInput("label", "Story");
        fixture.detectChanges();
        expect(el.getAttribute("role")).toBe("img");
        expect(el.getAttribute("aria-label")).toBe("Story");
    });

    test("live: role=status, with its label", () => {
        const fixture = TestBed.createComponent(Badge);
        fixture.componentRef.setInput("live", true);
        fixture.componentRef.setInput("label", "4 unread messages");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".badge");
        expect(el.getAttribute("role")).toBe("status");
        expect(el.getAttribute("aria-label")).toBe("4 unread messages");
    });

    test("exposes the type", () => {
        const fixture = TestBed.createComponent(Badge);
        fixture.componentRef.setInput("type", "error");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector(".badge");
        expect(el.getAttribute("data-type")).toBe("error");
    });
});

test("a blank name leaves static text available and a live badge unnamed", () => {
    const fixture = TestBed.createComponent(Badge);
    fixture.componentRef.setInput("label", " \u00a0");
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector(".badge");
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
    fixture.componentRef.setInput("live", true);
    fixture.detectChanges();
    expect(badge.getAttribute("role")).toBe("status");
    expect(badge.hasAttribute("aria-label")).toBe(false);
    fixture.componentRef.setInput("label", "  未読  ");
    fixture.componentRef.setInput("live", false);
    fixture.detectChanges();
    expect(badge.getAttribute("role")).toBe("img");
    expect(badge.getAttribute("aria-label")).toBe("  未読  ");
    fixture.componentRef.setInput("label", "\u3000");
    fixture.detectChanges();
    expect(badge.hasAttribute("role")).toBe(false);
    expect(badge.hasAttribute("aria-label")).toBe(false);
});
