import { afterEach, describe, expect, test } from "vitest";

import { Grid } from "./grid.js";

if (!customElements.get("lily-grid")) {
    customElements.define("lily-grid", Grid);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Grid", () => {
    test("renders as itself with the base class", () => {
        const host = render("<lily-grid></lily-grid>");

        expect(host.tagName.toLowerCase()).toBe("lily-grid");
        expect(host.className).toBe("grid");
    });

    test("defaults data-columns to 12 and data-gap to 1rem", () => {
        const host = render("<lily-grid></lily-grid>");

        expect(host.getAttribute("data-columns")).toBe("12");
        expect(host.getAttribute("data-gap")).toBe("1rem");
    });

    test("reflects a numeric columns attribute verbatim", () => {
        const host = render('<lily-grid columns="3" gap="1.5rem"></lily-grid>');

        expect(host.getAttribute("data-columns")).toBe("3");
        expect(host.getAttribute("data-gap")).toBe("1.5rem");
    });

    test("reflects a custom track-string columns attribute verbatim", () => {
        const host = render('<lily-grid columns="200px 1fr 200px"></lily-grid>');

        expect(host.getAttribute("data-columns")).toBe("200px 1fr 200px");
    });

    test("preserves children in place", () => {
        const host = render("<lily-grid><div>One</div><div>Two</div></lily-grid>");

        expect(host.children.length).toBe(2);
    });

    test("does not apply an inline style (deviation from other frameworks)", () => {
        const host = render('<lily-grid columns="3"></lily-grid>');

        expect(host.getAttribute("style")).toBeNull();
    });

    test("min-column-width exposes the fluid template as a custom property", () => {
        const host = render('<lily-grid min-column-width="120px" columns="3"></lily-grid>');

        expect(host.getAttribute("data-min-column-width")).toBe("120px");
        expect(host.style.getPropertyValue("--grid-template-columns")).toBe(
            "repeat(auto-fit, minmax(min(120px, 100%), 1fr))",
        );
    });

    test("without min-column-width no custom property is set", () => {
        const host = render('<lily-grid columns="3"></lily-grid>');

        expect(host.style.getPropertyValue("--grid-template-columns")).toBe("");
    });
});

describe("Grid follows its attributes (P50-T28)", () => {
    test("shows a change to columns, min-column-width, gap and class", () => {
        const host = render('<lily-grid min-column-width="10rem">A</lily-grid>');
        host.setAttribute("columns", "3");
        host.setAttribute("gap", "2rem");
        host.removeAttribute("min-column-width");
        host.setAttribute("class", "wide");
        expect(host.getAttribute("data-columns")).toBe("3");
        expect(host.getAttribute("data-gap")).toBe("2rem");
        expect(host.hasAttribute("data-min-column-width")).toBe(false);
        expect(host.style.getPropertyValue("--grid-template-columns")).toBe("");
        expect(host.className).toBe("grid wide");
        host.setAttribute("min-column-width", "12rem");
        expect(host.style.getPropertyValue("--grid-template-columns")).toContain("12rem");
    });
    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so inline-style="false" writes none, not even the
    // --grid-template-columns custom property.
    test('inline-style="false" writes no style attribute, even with min-column-width', () => {
        const host = render(
            '<lily-grid inline-style="false" min-column-width="12rem" columns="cards" gap="md"></lily-grid>',
        );

        expect(host.hasAttribute("style")).toBe(false);
        expect(host.getAttribute("data-min-column-width")).toBe("12rem");
        expect(host.getAttribute("data-columns")).toBe("cards");
        expect(host.getAttribute("data-gap")).toBe("md");
    });

    test('inline-style="false" stays without a style attribute when its attributes change', () => {
        const host = render('<lily-grid inline-style="false" columns="3"></lily-grid>');
        host.setAttribute("min-column-width", "10rem");
        host.setAttribute("columns", "4");
        host.setAttribute("gap", "lg");

        expect(host.hasAttribute("style")).toBe(false);
        expect(host.getAttribute("data-columns")).toBe("4");
        expect(host.getAttribute("data-gap")).toBe("lg");
        expect(host.getAttribute("data-min-column-width")).toBe("10rem");
    });

    test("by default min-column-width still sets the custom property", () => {
        const host = render('<lily-grid min-column-width="12rem"></lily-grid>');

        expect(host.style.getPropertyValue("--grid-template-columns")).toBe(
            "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))",
        );
    });
});
