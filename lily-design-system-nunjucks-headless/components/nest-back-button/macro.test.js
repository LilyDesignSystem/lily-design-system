import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("nestBackButton", () => {
    it("renders a <button> with the base class, classes, id and attributes", () => {
        const { document } = render("nest-back-button", {
            text: "Words",
            classes: "extra",
            id: "x",
            attributes: { "data-test": "y" },
        });
        const el = document.querySelector("button.nest-back-button.extra");
        expect(el.id).toBe("x");
        expect(el.getAttribute("data-test")).toBe("y");
        expect(el.textContent.trim()).toBe("Words");
    });

    it("renders its own parameter", () => {
        const { document } = render("nest-back-button", { label: "Name" });
        expect(document.querySelector("button").getAttribute("aria-label")).toBe("Name");
    });

    it("takes html or caller content", () => {
        expect(
            render("nest-back-button", { html: "<b>h</b>" }).document.querySelector("button b"),
        ).toBeTruthy();
        expect(
            render("nest-back-button", {}, "<i>c</i>").document.querySelector("button i"),
        ).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("nest-back-button", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
