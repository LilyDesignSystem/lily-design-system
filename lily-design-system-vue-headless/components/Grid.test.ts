import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "./Grid.vue";

describe("Grid", () => {
    test("renders children content", () => {
        render(Subject, { slots: { default: "Hello" } });

        expect(screen.getByText("Hello")).toBeTruthy();
    });

    test("has grid class on root", () => {
        render(Subject, { props: { "data-testid": "g" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.classList.contains("grid")).toBe(true);
    });

    test("defaults to 12 equal columns", () => {
        render(Subject, { props: { "data-testid": "g" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("data-columns")).toBe("12");
        expect(el.style.gridTemplateColumns).toMatch(/^repeat\(12, minmax\(0(px)?, 1fr\)\)$/);
    });

    test("accepts numeric columns prop", () => {
        render(Subject, { props: { columns: 3, "data-testid": "g" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("data-columns")).toBe("3");
        expect(el.style.gridTemplateColumns).toMatch(/^repeat\(3, minmax\(0(px)?, 1fr\)\)$/);
    });

    test("accepts string columns template", () => {
        render(Subject, {
            props: { columns: "200px 1fr", "data-testid": "g" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gridTemplateColumns).toBe("200px 1fr");
    });

    test("applies default gap 1rem", () => {
        render(Subject, { props: { "data-testid": "g" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gap).toBe("1rem");
    });

    test("accepts custom gap", () => {
        render(Subject, {
            props: { gap: "2rem", "data-testid": "g" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gap).toBe("2rem");
    });

    test("uses display grid", () => {
        render(Subject, { props: { "data-testid": "g" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.display).toBe("grid");
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: { id: "main-grid", "data-testid": "g" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("id")).toBe("main-grid");
    });

    test("minColumnWidth generates a fluid auto-fit template", () => {
        render(Subject, {
            props: { minColumnWidth: "12rem", "data-testid": "g" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gridTemplateColumns).toBe(
            "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))",
        );
        expect(el.getAttribute("data-min-column-width")).toBe("12rem");
    });

    test("minColumnWidth wins over columns", () => {
        render(Subject, {
            props: { columns: 3, minColumnWidth: "120px", "data-testid": "g" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gridTemplateColumns).toContain("min(120px, 100%)");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle false writes no style attribute", () => {
        render(Subject, {
            props: { inlineStyle: false, columns: "cards", gap: "md", "data-testid": "g" },
            slots: { default: "No style" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("cards");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.hasAttribute("data-min-column-width")).toBe(false);
    });

    test("inlineStyle false keeps data-min-column-width", () => {
        render(Subject, {
            props: { inlineStyle: false, minColumnWidth: "12rem", "data-testid": "g" },
            slots: { default: "No style" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-min-column-width")).toBe("12rem");
        expect(el.getAttribute("data-columns")).toBe("12");
        expect(el.getAttribute("data-gap")).toBe("1rem");
    });

    test("inlineStyle false stays without a style attribute when its props change", async () => {
        const { rerender } = render(Subject, {
            props: { inlineStyle: false, columns: 3, "data-testid": "g" },
            slots: { default: "No style" },
        });
        await rerender({ inlineStyle: false, columns: 4, gap: "lg", "data-testid": "g" });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("4");
        expect(el.getAttribute("data-gap")).toBe("lg");
    });

    test("by default writes the inline style and no data-gap", () => {
        render(Subject, {
            props: { columns: 3, "data-testid": "g" },
            slots: { default: "Default" },
        });

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.display).toBe("grid");
        expect(el.style.gap).toBe("1rem");
        expect(el.hasAttribute("data-gap")).toBe(false);
    });
});
