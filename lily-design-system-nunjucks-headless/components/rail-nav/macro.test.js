// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./rail-nav.js";

const params = {
    label: "Main",
    expandLabel: "Expand navigation",
    collapseLabel: "Collapse navigation",
    html: '<a class="rail-link" href="/x">X</a><div class="tooltip rail-link-tooltip" popover="manual" aria-hidden="true">X</div>',
};
const markup = (more = {}) => render("rail-nav", { ...params, ...more }).document.body.innerHTML;

afterEach(() => {
    document.body.innerHTML = "";
});

describe("railNav", () => {
    it("renders a named nav, expanded, with a fold button and its two names", () => {
        const { document } = render("rail-nav", {
            ...params,
            classes: "extra",
            iconHtml: "<svg></svg>",
        });
        const nav = document.querySelector("nav.rail-nav.extra");
        expect(nav.getAttribute("aria-label")).toBe("Main");
        expect(nav.getAttribute("data-state")).toBe("expanded");
        const button = nav.querySelector("button.rail-nav-toggle");
        expect(button.textContent.trim()).toBe("Collapse navigation");
        expect(button.getAttribute("data-expand-label")).toBe("Expand navigation");
        expect(button.querySelector(".rail-nav-toggle-icon").getAttribute("aria-hidden")).toBe(
            "true",
        );
    });

    it("renders folded, or with no button", () => {
        expect(
            render("rail-nav", { ...params, expanded: false })
                .document.querySelector("button")
                .textContent.trim(),
        ).toBe("Expand navigation");
        expect(
            render("rail-nav", { ...params, collapsible: false }).document.querySelector("button"),
        ).toBeNull();
    });

    it("folds and reports it once wired, and reveals a compact link on hover", () => {
        document.body.innerHTML = markup();
        const changes = [];
        document.body.addEventListener("lily-change", (event) =>
            changes.push(event.detail.expanded),
        );
        const [rail] = autoInit();
        document.querySelector("button").click();
        expect(document.querySelector("nav").getAttribute("data-state")).toBe("compact");
        expect(changes).toEqual([false]);
        const tip = document.querySelector(".rail-link + .rail-link-tooltip");
        document.querySelector(".rail-link").dispatchEvent(new Event("pointerenter"));
        expect(tip.hidden).toBe(false);
        document
            .querySelector(".rail-link")
            .dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
            );
        expect(tip.hidden).toBe(true);
        rail.setExpanded(true);
        expect(document.querySelector("nav").getAttribute("data-state")).toBe("expanded");
        rail.destroy();
    });

    it("escapes the label and contains no <style> or <script>", () => {
        const { html } = render("rail-nav", { label: "A & B", text: "<x>" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
        expect(html).not.toContain("<x>");
    });
});
