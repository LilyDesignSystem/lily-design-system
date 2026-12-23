import { afterEach, describe, expect, test } from "vitest";

import { Splitter } from "./splitter.js";

if (!customElements.get("lily-splitter")) {
    customElements.define("lily-splitter", Splitter);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Splitter", () => {
    test("carries the base class and role=separator", () => {
        const host = render('<lily-splitter label="Resize panels"></lily-splitter>');

        expect(host.classList.contains("splitter")).toBe(true);
        expect(host.getAttribute("role")).toBe("separator");
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-splitter label="Resize panels"></lily-splitter>');

        expect(host.getAttribute("aria-label")).toBe("Resize panels");
    });

    test("defaults orientation to vertical", () => {
        const host = render('<lily-splitter label="Resize panels"></lily-splitter>');

        expect(host.getAttribute("aria-orientation")).toBe("vertical");
    });

    test("honours an explicit orientation", () => {
        const host = render(
            '<lily-splitter label="Resize panels" orientation="horizontal"></lily-splitter>',
        );

        expect(host.getAttribute("aria-orientation")).toBe("horizontal");
    });

    test("is keyboard-focusable and reports default range values", () => {
        const host = render('<lily-splitter label="Resize panels"></lily-splitter>');

        expect(host.tabIndex).toBe(0);
        expect(host.getAttribute("aria-valuenow")).toBe("50");
        expect(host.getAttribute("aria-valuemin")).toBe("0");
        expect(host.getAttribute("aria-valuemax")).toBe("100");
    });

    test("merges the consumer's class attribute with the base class", () => {
        const host = render(
            '<lily-splitter label="Resize panels" class="my-splitter"></lily-splitter>',
        );

        expect(host.classList.contains("splitter")).toBe(true);
        expect(host.classList.contains("my-splitter")).toBe(true);
    });
});

test("clamps the initial position and reports one commit per effective key press", () => {
    const bar = render(
        '<lily-splitter label="Resize" value="120" min="10" max="80" unit-size="2" step="5"></lily-splitter>',
    );
    const commits: number[] = [];
    bar.addEventListener("splitter-commit", (event) =>
        commits.push((event as CustomEvent).detail.value),
    );
    const key = (key: string, repeat = false) =>
        bar.dispatchEvent(
            new KeyboardEvent("keydown", { key, repeat, bubbles: true, cancelable: true }),
        );
    expect(bar.getAttribute("aria-valuenow")).toBe("80");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("160px");
    key("ArrowRight");
    key("ArrowLeft");
    expect(bar.style.getPropertyValue("--splitter-position")).toBe("150px");
    key("Enter");
    key("Enter", true);
    expect(bar.getAttribute("aria-valuenow")).toBe("10");
    key("Enter");
    expect(bar.getAttribute("aria-valuenow")).toBe("75");
    expect(commits).toEqual([75, 10, 75]);
});
