import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("status-tag", () => {
    it("renders a <span> with the base class", () => {
        const { document } = render("status-tag", { label: "Test", text: "Content" });
        const el = document.querySelector(".status-tag");
        expect(el).toBeTruthy();
    });

    it("appends params.classes to the root element", () => {
        const { document } = render("status-tag", { label: "Test", classes: "extra" });
        const el = document.querySelector(".status-tag.extra");
        expect(el).toBeTruthy();
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("status-tag", { label: "Test" });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });

    it("is a static label, with label as hidden text", () => {
        const { document } = render("status-tag", { label: "Status:", text: "Done" });
        const el = document.querySelector(".status-tag");
        expect(el.hasAttribute("role")).toBe(false);
        expect(el.hasAttribute("aria-label")).toBe(false);
        expect(el.querySelector(".screen-reader-span").textContent).toBe("Status:\u00a0");
    });

    it("renders type as data-type, default when unset, as Svelte does", () => {
        const plain = render("status-tag", { text: "Draft" }).document.querySelector(".status-tag");
        expect(plain.getAttribute("data-type")).toBe("default");
        const set = render("status-tag", { text: "Failed", type: "error" }).document.querySelector(
            ".status-tag",
        );
        expect(set.getAttribute("data-type")).toBe("error");
    });
});
