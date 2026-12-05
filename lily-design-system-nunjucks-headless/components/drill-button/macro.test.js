import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("drillButton", () => {
    it("renders a <button> with the base class, classes, id and attributes", () => {
        const { document } = render("drill-button", {
            text: "Words",
            classes: "extra",
            id: "x",
            attributes: { "data-test": "y" },
        });
        const el = document.querySelector("button.drill-button.extra");
        expect(el.id).toBe("x");
        expect(el.getAttribute("data-test")).toBe("y");
        expect(el.textContent.trim()).toBe("Words");
    });

    it("takes html or caller content", () => {
        expect(
            render("drill-button", { html: "<b>h</b>" }).document.querySelector("button b"),
        ).toBeTruthy();
        expect(
            render("drill-button", {}, "<i>c</i>").document.querySelector("button i"),
        ).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("drill-button", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
