import { afterEach, describe, expect, test } from "vitest";

import { Byline } from "./byline.js";

if (!customElements.get("lily-byline")) {
    customElements.define("lily-byline", Byline);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Byline", () => {
    test("the custom element itself is the wrapper (self-is-the-wrapper)", () => {
        const host = render("<lily-byline>By Jane Doe</lily-byline>");

        expect(host.className).toBe("byline");
    });

    test("has no aria-label when label is absent", () => {
        const host = render("<lily-byline>By Jane Doe</lily-byline>");

        expect(host.hasAttribute("aria-label")).toBe(false);
    });

    test("does not name its root", () => {
        const host = render('<lily-byline label="Article byline">By Jane Doe</lily-byline>');

        expect(host.hasAttribute("aria-label")).toBe(false);
    });

    test("preserves author and time markup as authored", () => {
        const host = render(
            '<lily-byline>By <a rel="author" href="/authors/jane">Jane Doe</a> ' +
                '<time datetime="2026-09-06">6 September 2026</time></lily-byline>',
        );

        expect(host.querySelector("a[rel='author']")!.textContent).toBe("Jane Doe");
        expect(host.querySelector("time")!.getAttribute("datetime")).toBe("2026-09-06");
    });

    test("is idempotent if connectedCallback runs more than once", () => {
        const host = render("<lily-byline>By Jane Doe</lily-byline>");

        (host as unknown as Byline).connectedCallback();

        expect(host.className).toBe("byline");
    });

    test("sorts the authors and the two dates into their parts (tasks.md P96-T76)", () => {
        const host = render(
            '<lily-byline>By <a rel="author" href="/a">Jane Doe</a> ' +
                '<time slot="published" datetime="2026-04-15">15 April</time>' +
                '<time slot="updated" datetime="2026-04-16">16 April</time></lily-byline>',
        );

        expect(Array.from(host.children, (el) => el.className)).toEqual([
            "byline-authors",
            "byline-published",
            "byline-updated",
        ]);
        expect(host.querySelector(".byline-authors")!.textContent!.trim()).toBe("By Jane Doe");
        expect(host.querySelector(".byline-published time")!.textContent).toBe("15 April");
        expect(host.querySelector(".byline-updated time")!.textContent).toBe("16 April");
    });

    test("leaves out a date part it was not given, and never wraps twice", () => {
        const host = render("<lily-byline>By Jane Doe</lily-byline>");
        expect(Array.from(host.children, (el) => el.className)).toEqual(["byline-authors"]);

        const copy = host.cloneNode(true) as HTMLElement;
        document.body.appendChild(copy);
        expect(copy.querySelectorAll(".byline-authors")).toHaveLength(1);
        expect(copy.textContent).toBe("By Jane Doe");
    });
});
