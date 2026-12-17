import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("flex-stack", () => {
    it("renders a <div> with the base class and default direction/gap", () => {
        const { document } = render("flex-stack", {});
        const el = document.querySelector("div.flex-stack");
        expect(el).toBeTruthy();
        expect(el.getAttribute("data-direction")).toBe("column");
        const style = el.getAttribute("style");
        expect(style).toContain("display: flex");
        expect(style).toContain("flex-direction: column");
        expect(style).toContain("gap: 1rem");
    });

    it("respects custom direction and gap", () => {
        const { document } = render("flex-stack", {
            direction: "row",
            gap: "0.5rem",
        });
        const el = document.querySelector("div.flex-stack");
        expect(el.getAttribute("data-direction")).toBe("row");
        const style = el.getAttribute("style");
        expect(style).toContain("flex-direction: row");
        expect(style).toContain("gap: 0.5rem");
    });

    it("includes align-items and justify-content when provided", () => {
        const { document } = render("flex-stack", {
            align: "center",
            justify: "space-between",
        });
        const style = document.querySelector("div.flex-stack").getAttribute("style");
        expect(style).toContain("align-items: center");
        expect(style).toContain("justify-content: space-between");
    });

    it("omits align-items when not provided", () => {
        const { document } = render("flex-stack", {});
        const style = document.querySelector("div.flex-stack").getAttribute("style");
        expect(style).not.toContain("align-items");
    });

    it("renders caller content", () => {
        const { document } = render("flex-stack", {}, "<span>A</span>");
        expect(document.querySelector("div.flex-stack span")).toBeTruthy();
    });

    it("appends params.classes", () => {
        const { document } = render("flex-stack", { classes: "tight" });
        expect(document.querySelector("div.flex-stack.tight")).toBeTruthy();
    });

    it("renders params.attributes", () => {
        const { document } = render("flex-stack", {
            attributes: { "data-test": "x" },
        });
        expect(document.querySelector("div.flex-stack").getAttribute("data-test")).toBe("x");
    });

    it("contains no <script> tag", () => {
        const { html } = render("flex-stack", {});
        expect(html).not.toContain("<script");
    });

    it("never sets aria-label", () => {
        const { document } = render("flex-stack", { label: "Ignored" }, "x");
        expect(document.querySelector(".flex-stack").hasAttribute("aria-label")).toBe(false);
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    it("inlineStyle false writes no style attribute", () => {
        const { document } = render("flex-stack", {
            inlineStyle: false,
            direction: "row",
            gap: "md",
            align: "center",
            justify: "space-between",
        });
        const el = document.querySelector("div.flex-stack");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.getAttribute("data-align")).toBe("center");
        expect(el.getAttribute("data-justify")).toBe("space-between");
    });

    it("inlineStyle false leaves out data-align and data-justify when unset", () => {
        const { document } = render("flex-stack", { inlineStyle: false });
        const el = document.querySelector("div.flex-stack");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.getAttribute("data-gap")).toBe("1rem");
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });

    it("by default writes the inline style and no layout data-* beyond data-direction", () => {
        const { document } = render("flex-stack", { align: "center", justify: "end" });
        const el = document.querySelector("div.flex-stack");
        expect(el.getAttribute("style")).toContain("display: flex");
        expect(el.hasAttribute("data-gap")).toBe(false);
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });
});
