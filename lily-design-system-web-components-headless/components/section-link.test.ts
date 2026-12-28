import { afterEach, describe, expect, test } from "vitest";

import { SectionLink } from "./section-link.js";

if (!customElements.get("lily-section-link")) {
    customElements.define("lily-section-link", SectionLink);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("SectionLink", () => {
    test("renders a native anchor with the given href", () => {
        const host = render('<lily-section-link href="/section-1">Section 1</lily-section-link>');

        const a = host.querySelector("a") as HTMLAnchorElement;
        expect(a.className).toBe("section-link");
        expect(a.getAttribute("href")).toBe("/section-1");
        expect(a.textContent).toBe("Section 1");
    });

    test("sets aria-current=page when current is present", () => {
        const host = render(
            '<lily-section-link href="/section-1" current>Section 1</lily-section-link>',
        );

        expect(host.querySelector("a")!.getAttribute("aria-current")).toBe("page");
    });

    test("does not set aria-current when current is absent", () => {
        const host = render('<lily-section-link href="/section-1">Section 1</lily-section-link>');

        expect(host.querySelector("a")!.hasAttribute("aria-current")).toBe(false);
    });

    test("root class hook includes the consumer's class attribute", () => {
        const host = render('<lily-section-link href="/x" class="extra">Go</lily-section-link>');

        expect(host.querySelector("a")!.className).toBe("section-link extra");
    });

    test("passes through rest attributes", () => {
        const host = render(
            '<lily-section-link href="/x" data-testid="section-link">Go</lily-section-link>',
        );

        expect(host.querySelector("a")!.getAttribute("data-testid")).toBe("section-link");
    });

    test("moves children into the rendered anchor", () => {
        const host = render(
            '<lily-section-link href="/x"><span>Overview</span></lily-section-link>',
        );

        expect(host.querySelector("a > span")!.textContent).toBe("Overview");
    });

    test("is idempotent if connectedCallback runs more than once", () => {
        const host = render('<lily-section-link href="/x">Go</lily-section-link>');

        (host as unknown as SectionLink).connectedCallback();

        expect(host.querySelectorAll("a.section-link").length).toBe(1);
    });

    test("shows a change to its attributes after it is mounted (P50-T28)", () => {
        document.body.innerHTML = `<lily-section-link href="#a">A</lily-section-link>`;
        const el = document.querySelector("lily-section-link")!;
        el.setAttribute("href", "#b");
        el.setAttribute("current", "");
        const a = el.querySelector("a")!;
        expect(a.getAttribute("href")).toBe("#b");
        expect(a.getAttribute("aria-current")).toBe("page");
        el.removeAttribute("current");
        expect(a.hasAttribute("aria-current")).toBe(false);
    });

    test("links to #top without an href, also after the href is removed", () => {
        const host = render("<lily-section-link>Top</lily-section-link>");
        const a = host.querySelector("a")!;
        expect(a.getAttribute("href")).toBe("#top");
        host.setAttribute("href", "#b");
        expect(a.getAttribute("href")).toBe("#b");
        host.removeAttribute("href");
        expect(a.getAttribute("href")).toBe("#top");
    });
});
