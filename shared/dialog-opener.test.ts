// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";

import { openerOf } from "./dialog-opener";

afterEach(() => {
    document.body.innerHTML = "";
});

function page() {
    document.body.innerHTML = `<button id="opener">Open</button><button id="in">In</button>`;
    const $ = (id: string) => document.getElementById(id)!;
    return { opener: $("opener"), inside: $("in") };
}

// Safari does not focus a button it is clicked on (tasks.md P85-T38); jsdom's click() does not focus one either.
describe("openerOf", () => {
    function during(target: HTMLElement): HTMLElement | null {
        let found: HTMLElement | null = null;
        target.addEventListener("click", () => (found = openerOf(document)), { once: true });
        target.click();
        return found;
    }

    test("is the focused element, whatever was clicked", () => {
        const { opener, inside } = page();
        inside.focus();
        expect(during(opener)).toBe(inside);
    });

    test("with nothing focused, is the control being clicked, even from inside it", () => {
        const { opener } = page();
        expect(during(opener)).toBe(opener);
        opener.innerHTML = "<span>Open</span>";
        expect(during(opener.querySelector("span")!)).toBe(opener);
    });

    test("is the body outside a click, and for a click on nothing that takes focus", () => {
        page();
        const text = document.body.appendChild(document.createElement("p"));
        expect(openerOf(document)).toBe(document.body);
        expect(during(text)).toBe(document.body);
        expect(openerOf(document.implementation.createHTMLDocument())).not.toBeNull();
    });
});
