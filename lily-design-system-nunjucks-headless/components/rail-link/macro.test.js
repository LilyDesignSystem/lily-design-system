// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../rail-nav/rail-nav.js";

const params = { href: "/roadmaps", label: "Roadmaps", initials: "Ro" };

describe("railLink", () => {
    it("is one native link with a decorative icon and its label", () => {
        const { document } = render("rail-link", {
            ...params,
            classes: "extra",
            attributes: { target: "_blank" },
        });
        const link = document.querySelector("a.rail-link.extra");
        expect(link.getAttribute("href")).toBe("/roadmaps");
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.hasAttribute("aria-current")).toBe(false);
        expect(link.querySelector(".rail-link-icon").getAttribute("aria-hidden")).toBe("true");
        expect(link.querySelector(".rail-link-icon").textContent).toBe("Ro");
        expect(link.querySelector(".rail-link-label").textContent).toBe("Roadmaps");
        expect(document.querySelector(".rail-link-tooltip").getAttribute("aria-hidden")).toBe(
            "true",
        );
    });

    it("marks the current page and takes an icon", () => {
        const { document } = render("rail-link", {
            ...params,
            current: true,
            iconHtml: "<svg></svg>",
        });
        expect(document.querySelector("a").getAttribute("aria-current")).toBe("page");
        expect(document.querySelector(".rail-link-icon svg")).toBeTruthy();
    });

    it("escapes the label", () => {
        expect(render("rail-link", { ...params, label: "<x>" }).html).not.toContain("<x>");
    });
});

describe("railLink in a compact rail", () => {
    it("reveals its label on focus and Escape hides it", () => {
        document.body.innerHTML = `<nav class="rail-nav" data-state="compact">${render("rail-link", params).document.body.innerHTML}</nav>`;
        autoInit();
        const link = document.querySelector("a");
        const tip = document.querySelector(".rail-link-tooltip");
        link.focus();
        expect(tip.hidden).toBe(false);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hidden).toBe(true);
        document.body.innerHTML = "";
    });
});
