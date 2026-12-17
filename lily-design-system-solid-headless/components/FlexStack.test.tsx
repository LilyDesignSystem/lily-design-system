import { render, screen } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, test } from "vitest";

import Subject from "./FlexStack";

describe("FlexStack", () => {
    test("renders children content", () => {
        render(() => <Subject>Inner</Subject>);

        expect(screen.getByText("Inner")).toBeTruthy();
    });

    test("applies the flex-stack root class", () => {
        render(() => <Subject data-testid="fs">Inner</Subject>);

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.className.includes("flex-stack")).toBe(true);
    });

    test("defaults to column direction", () => {
        render(() => <Subject data-testid="fs">Inner</Subject>);

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.style.flexDirection).toBe("column");
    });

    test("accepts row direction", () => {
        render(() => (
            <Subject
                direction="row"
                data-testid="fs"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.style.flexDirection).toBe("row");
    });

    test("applies custom gap, align, and justify", () => {
        render(() => (
            <Subject
                gap="0.5rem"
                align="center"
                justify="space-between"
                data-testid="fs"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.gap).toBe("0.5rem");
        expect(el.style.alignItems).toBe("center");
        expect(el.style.justifyContent).toBe("space-between");
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                id="row1"
                data-testid="fs"
            >
                Inner
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.getAttribute("id")).toBe("row1");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inlineStyle={false} writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    test("inlineStyle={false} writes no style attribute", () => {
        render(() => (
            <Subject
                inlineStyle={false}
                direction="row"
                gap="md"
                align="center"
                justify="space-between"
                data-testid="fs"
            >
                No style
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("row");
        expect(el.getAttribute("data-gap")).toBe("md");
        expect(el.getAttribute("data-align")).toBe("center");
        expect(el.getAttribute("data-justify")).toBe("space-between");
    });

    test("inlineStyle={false} leaves out data-align and data-justify when unset", () => {
        render(() => (
            <Subject
                inlineStyle={false}
                data-testid="fs"
            >
                No style
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-direction")).toBe("column");
        expect(el.getAttribute("data-gap")).toBe("1rem");
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });

    test("inlineStyle={false} stays without a style attribute when its props change", () => {
        const [gap, setGap] = createSignal("sm");
        const [direction, setDirection] = createSignal<"row" | "column">("column");
        render(() => (
            <Subject
                inlineStyle={false}
                gap={gap()}
                direction={direction()}
                data-testid="fs"
            >
                No style
            </Subject>
        ));
        setGap("lg");
        setDirection("row");
        flush();

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.hasAttribute("style")).toBe(false);
        expect(el.getAttribute("data-gap")).toBe("lg");
        expect(el.getAttribute("data-direction")).toBe("row");
    });

    test("by default writes the inline style and no layout data-* beyond data-direction", () => {
        render(() => (
            <Subject
                align="center"
                justify="end"
                data-testid="fs"
            >
                Default
            </Subject>
        ));

        const el: HTMLElement = screen.getByTestId("fs");
        expect(el.style.display).toBe("flex");
        expect(el.style.gap).toBe("1rem");
        expect(el.hasAttribute("data-gap")).toBe(false);
        expect(el.hasAttribute("data-align")).toBe(false);
        expect(el.hasAttribute("data-justify")).toBe(false);
    });
});
