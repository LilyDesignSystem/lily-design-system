import { afterEach, describe, expect, test } from "vitest";

import { FlexStack } from "./flex-stack.js";

if (!customElements.get("lily-flex-stack")) {
    customElements.define("lily-flex-stack", FlexStack);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("FlexStack", () => {
    test("renders as itself with the base class", () => {
        const host = render("<lily-flex-stack><span>One</span></lily-flex-stack>");

        expect(host.tagName.toLowerCase()).toBe("lily-flex-stack");
        expect(host.className).toBe("flex-stack");
    });

    test("defaults data-direction to column and data-gap to 1rem", () => {
        const host = render("<lily-flex-stack></lily-flex-stack>");

        expect(host.getAttribute("data-direction")).toBe("column");
        expect(host.getAttribute("data-gap")).toBe("1rem");
    });

    test("reflects a row direction and custom gap via data attributes", () => {
        const host = render('<lily-flex-stack direction="row" gap="0.5rem"></lily-flex-stack>');

        expect(host.getAttribute("data-direction")).toBe("row");
        expect(host.getAttribute("data-gap")).toBe("0.5rem");
    });

    test("exposes align and justify via data attributes only when provided", () => {
        const host = render(
            '<lily-flex-stack align="center" justify="space-between"></lily-flex-stack>',
        );

        expect(host.getAttribute("data-align")).toBe("center");
        expect(host.getAttribute("data-justify")).toBe("space-between");
    });

    test("omits data-align and data-justify when not provided", () => {
        const host = render("<lily-flex-stack></lily-flex-stack>");

        expect(host.hasAttribute("data-align")).toBe(false);
        expect(host.hasAttribute("data-justify")).toBe(false);
    });

    test("preserves children in place", () => {
        const host = render("<lily-flex-stack><span>One</span><span>Two</span></lily-flex-stack>");

        expect(host.children.length).toBe(2);
        expect(host.textContent).toBe("OneTwo");
    });

    test("appends the consumer's class hook to the base class", () => {
        const host = render('<lily-flex-stack class="toolbar"></lily-flex-stack>');

        expect(host.className).toBe("flex-stack toolbar");
    });

    test("does not apply an inline style (deviation from other frameworks)", () => {
        const host = render('<lily-flex-stack direction="row"></lily-flex-stack>');

        expect(host.getAttribute("style")).toBeNull();
    });
});

describe("FlexStack follows its attributes (P50-T28)", () => {
    test("shows a change to direction, gap, align, justify and class", () => {
        const host = render('<lily-flex-stack align="start">A</lily-flex-stack>');
        host.setAttribute("direction", "row");
        host.setAttribute("gap", "2rem");
        host.removeAttribute("align");
        host.setAttribute("justify", "end");
        host.setAttribute("class", "wide");
        expect(host.getAttribute("data-direction")).toBe("row");
        expect(host.getAttribute("data-gap")).toBe("2rem");
        expect(host.hasAttribute("data-align")).toBe(false);
        expect(host.getAttribute("data-justify")).toBe("end");
        expect(host.className).toBe("flex-stack wide");
    });
    // Without a style attribute (tasks.md P96-T28): this element never writes one, and inline-style="false" keeps it
    // so, with the layout in data-* for the consumer's stylesheet.
    test('inline-style="false" writes no style attribute and keeps the layout in data-*', () => {
        const host = render(
            '<lily-flex-stack inline-style="false" direction="row" gap="md" align="center" justify="space-between"></lily-flex-stack>',
        );

        expect(host.hasAttribute("style")).toBe(false);
        expect(host.getAttribute("data-direction")).toBe("row");
        expect(host.getAttribute("data-gap")).toBe("md");
        expect(host.getAttribute("data-align")).toBe("center");
        expect(host.getAttribute("data-justify")).toBe("space-between");
    });
});
