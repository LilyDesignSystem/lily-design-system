import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("combobox", () => {
    it("renders a <div> with a role=combobox input and a role=listbox", () => {
        const { document } = render("combobox", {
            id: "c",
            label: "Search",
        });
        const wrap = document.querySelector("div.combobox");
        expect(wrap).toBeTruthy();
        const input = document.querySelector("input[role=combobox]");
        expect(input).toBeTruthy();
        expect(input.getAttribute("aria-controls")).toBe("c-listbox");
        expect(input.getAttribute("aria-expanded")).toBe("false");
        const list = document.querySelector("ul[role=listbox]");
        expect(list).toBeTruthy();
        expect(list.hasAttribute("hidden")).toBe(true);
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("combobox", { id: "x" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });

    it("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        const { document } = render("combobox", {
            id: "person",
            label: "Person",
            describedBy: "person-desc person-error",
            invalid: true,
        });
        const input = document.querySelector("input[role=combobox]");
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrap = document.querySelector("div.combobox");
        expect(wrap.hasAttribute("aria-describedby")).toBe(false);
        expect(wrap.hasAttribute("aria-invalid")).toBe(false);
    });

    it("no describedBy or invalid renders neither attribute", () => {
        const { document } = render("combobox", { id: "fruit", label: "Fruit" });
        const input = document.querySelector("input[role=combobox]");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });
});
