import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("nestNav", () => {
    it("renders a <nav> with the base class, classes, id and attributes", () => {
        const { document } = render("nest-nav", {
            text: "Words",
            classes: "extra",
            id: "x",
            attributes: { "data-test": "y" },
        });
        const el = document.querySelector("nav.nest-nav.extra");
        expect(el.id).toBe("x");
        expect(el.getAttribute("data-test")).toBe("y");
        expect(el.textContent.trim()).toBe("Words");
    });

    it("renders its own parameter", () => {
        const { document } = render("nest-nav", { label: "Name" });
        expect(document.querySelector("nav").getAttribute("aria-label")).toBe("Name");
    });

    it("takes html or caller content", () => {
        expect(
            render("nest-nav", { html: "<b>h</b>" }).document.querySelector("nav b"),
        ).toBeTruthy();
        expect(render("nest-nav", {}, "<i>c</i>").document.querySelector("nav i")).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("nest-nav", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
