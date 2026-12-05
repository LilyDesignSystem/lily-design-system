import { afterEach, describe, expect, test } from "vitest";

import { RailLink } from "./rail-link.js";

if (!customElements.get("lily-rail-link")) customElements.define("lily-rail-link", RailLink);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("lily-rail-link", () => {
    test("is one native link, named by its label, with initials as a decorative icon", () => {
        document.body.innerHTML =
            '<lily-rail-link class="extra" href="/roadmaps" label="Roadmaps" initials="Ro" target="_blank"></lily-rail-link>';
        const link = document.querySelector<HTMLAnchorElement>("a.rail-link.extra")!;
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.target).toBe("_blank");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon")!.getAttribute("aria-hidden")).toBe("true");
        expect(link.querySelector(".rail-link-icon")!.textContent).toBe("Ro");
        expect(link.querySelector(".rail-link-label")!.textContent).toBe("Roadmaps");
    });

    test("follows its attributes", () => {
        document.body.innerHTML = '<lily-rail-link href="/a" label="A" current></lily-rail-link>';
        const host = document.querySelector("lily-rail-link")!;
        const link = document.querySelector("a")!;
        expect(link.getAttribute("aria-current")).toBe("page");
        host.removeAttribute("current");
        host.removeAttribute("href");
        host.setAttribute("label", "B");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.hasAttribute("href")).toBe(false);
        expect(link.textContent).toBe("B");
    });
});

describe("lily-rail-link in a compact rail", () => {
    test("reveals its label on focus and Escape hides it", () => {
        document.body.innerHTML =
            '<nav class="rail-nav" data-state="compact"><lily-rail-link href="/reports" label="Reports"></lily-rail-link></nav>';
        const link = document.querySelector("a")!;
        const tip = document.querySelector<HTMLElement>(".rail-link-tooltip")!;
        link.focus();
        expect(tip.hidden).toBe(false);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hidden).toBe(true);
    });
});
