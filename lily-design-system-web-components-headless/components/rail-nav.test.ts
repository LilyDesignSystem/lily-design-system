import { afterEach, describe, expect, test } from "vitest";

import { RailLink } from "./rail-link.js";
import { RailNav } from "./rail-nav.js";

if (!customElements.get("lily-rail-nav")) customElements.define("lily-rail-nav", RailNav);
if (!customElements.get("lily-rail-link")) customElements.define("lily-rail-link", RailLink);

afterEach(() => {
    document.body.innerHTML = "";
});

const find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    document.querySelector<T>(selector)!;
const shown = () =>
    Array.from(document.querySelectorAll<HTMLElement>(".rail-nav-tooltip, .rail-link-tooltip"))
        .filter((el) => !el.hidden)
        .map((el) => el.textContent);

const mount = (attrs = "") => {
    document.body.innerHTML = `<lily-rail-nav class="extra" label="Main" expand-label="Expand navigation" collapse-label="Collapse navigation" ${attrs}>
        <span slot="icon">M</span>
        <ul>
            <li><lily-rail-link href="/roadmaps" label="Roadmaps" initials="Ro" current></lily-rail-link></li>
            <li><lily-rail-link href="/reports" label="Reports" target="_blank"><svg></svg></lily-rail-link></li>
        </ul>
    </lily-rail-nav>`;
};

describe("lily-rail-nav", () => {
    test("is a named nav; the button folds and expands, renames itself, keeps focus and reports it", () => {
        mount();
        const nav = find("nav.rail-nav.extra");
        const button = find<HTMLButtonElement>("button.rail-nav-toggle");
        expect(nav.getAttribute("aria-label")).toBe("Main");
        expect(nav.getAttribute("data-state")).toBe("expanded");
        expect(button.textContent).toContain("Collapse navigation");
        expect(button.querySelector(".rail-nav-toggle-icon")!.textContent).toBe("M");
        const changes: boolean[] = [];
        document.body.addEventListener("lily-change", (event) =>
            changes.push((event as CustomEvent).detail.expanded),
        );
        button.focus();
        button.click();
        expect(nav.getAttribute("data-state")).toBe("compact");
        expect(button.textContent).toContain("Expand navigation");
        expect(document.activeElement).toBe(button);
        button.click();
        expect(changes).toEqual([false, true]);
    });

    test("the application can set the state with the compact attribute", () => {
        mount("compact");
        expect(find("nav").getAttribute("data-state")).toBe("compact");
        find("lily-rail-nav").removeAttribute("compact");
        expect(find("nav").getAttribute("data-state")).toBe("expanded");
    });

    test('collapsible="false" renders no fold button', () => {
        mount('collapsible="false"');
        expect(document.querySelector("button")).toBeNull();
    });

    test("compact: a link reveals its label on focus and Escape hides it", () => {
        mount("compact");
        const link = find<HTMLAnchorElement>('a[href="/reports"]');
        // A Tab first: jsdom's :focus-visible follows the last interaction in the file, and the others clicked.
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true }));
        link.focus();
        expect(shown()).toEqual(["Reports"]);
        link.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(shown()).toEqual([]);
    });
});
