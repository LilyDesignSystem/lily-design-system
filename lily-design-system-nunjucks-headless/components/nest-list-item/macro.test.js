import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("nestListItem", () => {
    it("renders a <li> with the base class, classes, id and attributes", () => {
        const { document } = render("nest-list-item", {
            text: "Words",
            classes: "extra",
            id: "x",
            attributes: { "data-test": "y" },
        });
        const el = document.querySelector("li.nest-list-item.extra");
        expect(el.id).toBe("x");
        expect(el.getAttribute("data-test")).toBe("y");
        expect(el.textContent.trim()).toBe("Words");
    });

    it("renders its own parameter", () => {
        const { document } = render("nest-list-item", { value: "two" });
        expect(document.querySelector("li").getAttribute("data-value")).toBe("two");
    });

    it("takes html or caller content", () => {
        expect(
            render("nest-list-item", { html: "<b>h</b>" }).document.querySelector("li b"),
        ).toBeTruthy();
        expect(
            render("nest-list-item", {}, "<i>c</i>").document.querySelector("li i"),
        ).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("nest-list-item", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
