import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("drillList", () => {
    it("renders a <ol> with the base class, classes, id and attributes", () => {
        const { document } = render("drill-list", {
            text: "Words",
            classes: "extra",
            id: "x",
            attributes: { "data-test": "y" },
        });
        const el = document.querySelector("ol.drill-list.extra");
        expect(el.id).toBe("x");
        expect(el.getAttribute("data-test")).toBe("y");
        expect(el.textContent.trim()).toBe("Words");
    });

    it("renders its own parameter", () => {
        const { document } = render("drill-list", { label: "Name" });
        expect(document.querySelector("ol").getAttribute("aria-label")).toBe("Name");
    });

    it("takes html or caller content", () => {
        expect(
            render("drill-list", { html: "<b>h</b>" }).document.querySelector("ol b"),
        ).toBeTruthy();
        expect(render("drill-list", {}, "<i>c</i>").document.querySelector("ol i")).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("drill-list", { text: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
