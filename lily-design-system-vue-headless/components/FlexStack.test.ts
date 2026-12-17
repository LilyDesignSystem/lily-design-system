import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "./FlexStack.vue";

describe("FlexStack", () => {
    test("renders children content", () => {
        render(Subject, { slots: { default: "Hello" } });

        expect(screen.getByText("Hello")).toBeTruthy();
    });

    test("has flex-stack class on root", () => {
        render(Subject, { props: { "data-testid": "fs" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.classList.contains("flex-stack")).toBe(true);
    });

    test("defaults to column direction", () => {
        render(Subject, { props: { "data-testid": "fs" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.style.flexDirection).toBe("column");
    });

    test("accepts row direction", () => {
        render(Subject, {
            props: { direction: "row", "data-testid": "fs" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.style.flexDirection).toBe("row");
    });

    test("applies default 1rem gap", () => {
        render(Subject, { props: { "data-testid": "fs" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.gap).toBe("1rem");
    });

    test("accepts custom gap", () => {
        render(Subject, {
            props: { gap: "0.5rem", "data-testid": "fs" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.gap).toBe("0.5rem");
    });

    test("applies align and justify", () => {
        render(Subject, {
            props: { align: "center", justify: "space-between", "data-testid": "fs" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.alignItems).toBe("center");
        expect(el.style.justifyContent).toBe("space-between");
    });

    test("uses display flex", () => {
        render(Subject, { props: { "data-testid": "fs" }, slots: { default: "Hello" } });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.display).toBe("flex");
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: { id: "stack", "data-testid": "fs" },
            slots: { default: "Hello" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("id")).toBe("stack");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle false writes no style attribute", () => {
        render(Subject, {
            props: {
                inlineStyle: false,
                direction: "row",
                gap: "md",
                align: "center",
                justify: "space-between",
                "data-testid": "fs",
            },
            slots: { default: "No style" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.getAttribute("data-align")).toBe("center");
        expect(el.getAttribute("data-justify")).toBe("space-between");
    });

    test("inlineStyle false leaves out data-align and data-justify when unset", () => {
        render(Subject, {
            props: { inlineStyle: false, "data-testid": "fs" },
            slots: { default: "No style" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.getAttribute("data-gap")).toBe("1rem");
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });

    test("inlineStyle false stays without a style attribute when its props change", async () => {
        const { rerender } = render(Subject, {
            props: { inlineStyle: false, gap: "sm", "data-testid": "fs" },
            slots: { default: "No style" },
        });
        await rerender({ inlineStyle: false, gap: "lg", direction: "row", "data-testid": "fs" });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-gap")).toBe("lg");
        expect(el.getAttribute("data-direction")).toBe("row");
    });

    test("by default writes the inline style and no layout data-* beyond data-direction", () => {
        render(Subject, {
            props: { align: "center", justify: "end", "data-testid": "fs" },
            slots: { default: "Default" },
        });

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.display).toBe("flex");
        expect(el.hasAttribute("data-gap")).toBe(false);
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });
});
