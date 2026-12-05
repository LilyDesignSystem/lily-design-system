import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { RailLink } from "./RailLink";

describe("RailLink", () => {
    test("is one native link, the initials decorative, current marking the page", () => {
        const fixture = TestBed.createComponent(RailLink);
        fixture.componentRef.setInput("href", "/roadmaps");
        fixture.componentRef.setInput("label", "Roadmaps");
        fixture.componentRef.setInput("initials", "Ro");
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const link = fixture.nativeElement.querySelector("a.rail-link.extra") as HTMLAnchorElement;
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon")?.textContent?.trim()).toBe("Ro");
        expect(link.querySelector(".rail-link-icon")?.getAttribute("aria-hidden")).toBe("true");
        expect(link.querySelector(".rail-link-label")?.textContent?.trim()).toBe("Roadmaps");
        fixture.componentRef.setInput("current", true);
        fixture.detectChanges();
        expect(link.getAttribute("aria-current")).toBe("page");
    });
});

describe("RailLink in a compact rail", () => {
    test("reveals its label on focus and Escape hides it", async () => {
        const fixture = TestBed.createComponent(RailLink);
        fixture.componentRef.setInput("href", "/reports");
        fixture.componentRef.setInput("label", "Reports");
        const nav = document.body.appendChild(document.createElement("nav"));
        nav.className = "rail-nav";
        nav.setAttribute("data-state", "compact");
        nav.appendChild(fixture.nativeElement);
        fixture.detectChanges();
        await fixture.whenStable();
        const link = nav.querySelector("a")!;
        const tip = nav.querySelector<HTMLElement>(".rail-link-tooltip")!;
        link.focus();
        expect(tip.hidden).toBe(false);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hidden).toBe(true);
        nav.remove();
    });
});
