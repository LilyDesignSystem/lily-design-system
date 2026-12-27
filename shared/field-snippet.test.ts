// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("pasting the full HTML snippet repeatedly observes each field once", () => {
    const source = readFileSync(
        "../lily-design-system-html-headless/components/field.html",
        "utf8",
    );
    const original = window.MutationObserver;
    const observed: Node[] = [];
    window.MutationObserver = class extends original {
        override observe(target: Node, options?: MutationObserverInit) {
            observed.push(target);
            super.observe(target, options);
        }
    };
    try {
        for (let i = 0; i < 20; i++) {
            document.body.insertAdjacentHTML("beforeend", source);
            const scripts = document.querySelectorAll("script");
            const initialize = new Function(scripts[scripts.length - 1].textContent!);
            initialize();
            initialize();
        }
        expect(observed).toHaveLength(20);
        expect(new Set(observed).size).toBe(20);
    } finally {
        window.MutationObserver = original;
        document.body.replaceChildren();
    }
});
