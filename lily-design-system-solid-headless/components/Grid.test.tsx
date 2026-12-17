import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, test } from "vitest";

import Subject from "./Grid";

describe("Grid", () => {
    test("renders children content", () => {
        render(() => <Subject>Inner</Subject>);

        expect(screen.getByText("Inner")).toBeTruthy();
    });

    test("applies the grid root class", () => {
        render(() => <Subject data-testid="g">Inner</Subject>);

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.className.includes("grid")).toBe(true);
    });

    test("defaults to 12 columns using repeat()", () => {
        render(() => <Subject data-testid="g">Inner</Subject>);

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("data-columns")).toBe("12");
        expect(el.style.gridTemplateColumns).toMatch(/^repeat\(12, minmax\(0(px)?, 1fr\)\)$/);
    });

    test("accepts numeric columns", () => {
        render(() => (
            <Subject
                columns={3}
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("data-columns")).toBe("3");
        expect(el.style.gridTemplateColumns).toMatch(/^repeat\(3, minmax\(0(px)?, 1fr\)\)$/);
    });

    test("accepts a custom grid-template-columns string", () => {
        render(() => (
            <Subject
                columns="200px 1fr 200px"
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("data-columns")).toBe("200px 1fr 200px");
        expect(el.style.gridTemplateColumns).toBe("200px 1fr 200px");
    });

    test("applies custom gap", () => {
        render(() => (
            <Subject
                gap="2rem"
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gap).toBe("2rem");
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                id="layout"
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.getAttribute("id")).toBe("layout");
    });

    test("minColumnWidth generates a fluid auto-fit template", () => {
        render(() => (
            <Subject
                minColumnWidth="12rem"
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gridTemplateColumns).toBe(
            "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))",
        );
        expect(el.getAttribute("data-min-column-width")).toBe("12rem");
    });

    test("minColumnWidth wins over columns", () => {
        render(() => (
            <Subject
                columns={3}
                minColumnWidth="120px"
                data-testid="g"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.gridTemplateColumns).toContain("min(120px, 100%)");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle={false} writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle={false} writes no style attribute", () => {
        render(() => (
            <Subject
                inlineStyle={false}
                columns="cards"
                gap="md"
                data-testid="g"
            >
                No style
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("cards");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.hasAttribute("data-min-column-width")).toBe(false);
    });

    test("inlineStyle={false} keeps data-min-column-width", () => {
        render(() => (
            <Subject
                inlineStyle={false}
                minColumnWidth="12rem"
                data-testid="g"
            >
                No style
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-min-column-width")).toBe("12rem");
        expect(el.getAttribute("data-columns")).toBe("12");
        expect(el.getAttribute("data-gap")).toBe("1rem");
    });

    test("inlineStyle={false} stays without a style attribute when its props change", () => {
        const [columns, setColumns] = createSignal(3);
        const [gap, setGap] = createSignal("1rem");
        render(() => (
            <Subject
                inlineStyle={false}
                columns={columns()}
                gap={gap()}
                data-testid="g"
            >
                No style
            </Subject>
        ));
        setColumns(4);
        setGap("lg");
        flush();

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-columns")).toBe("4");
        expect(el.getAttribute("data-gap")).toBe("lg");
    });

    test("by default writes the inline style and no data-gap", () => {
        render(() => (
            <Subject
                columns={3}
                data-testid="g"
            >
                Default
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("g");
        expect(el.style.display).toBe("grid");
        expect(el.style.gap).toBe("1rem");
        expect(el.hasAttribute("data-gap")).toBe(false);
    });
});
