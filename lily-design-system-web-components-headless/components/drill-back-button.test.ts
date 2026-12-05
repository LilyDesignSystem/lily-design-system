import { afterEach, describe, expect, test } from "vitest";

import { DrillBackButton } from "./drill-back-button.js";

if (!customElements.get("lily-drill-back-button"))
    customElements.define("lily-drill-back-button", DrillBackButton);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("DrillBackButton", () => {
    test("builds a button with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-drill-back-button class="extra" data-test="x">Words</lily-drill-back-button>';
        const el = document.querySelector("button.drill-back-button")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-drill-back-button>x</lily-drill-back-button>";
        const host = document.querySelector("lily-drill-back-button")!;
        host.setAttribute("class", "later");
        host.setAttribute("label", "Name");
        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Name");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("button")).toHaveLength(1);
        expect(host.querySelector("button")!.className).toBe("drill-back-button later");
    });
});
