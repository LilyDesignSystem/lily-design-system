import { afterEach, describe, expect, test } from "vitest";

import { DrillButton } from "./drill-button.js";

if (!customElements.get("lily-drill-button"))
    customElements.define("lily-drill-button", DrillButton);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("DrillButton", () => {
    test("builds a button with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-drill-button class="extra" data-test="x">Words</lily-drill-button>';
        const el = document.querySelector("button.drill-button")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-drill-button>x</lily-drill-button>";
        const host = document.querySelector("lily-drill-button")!;
        host.setAttribute("class", "later");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("button")).toHaveLength(1);
        expect(host.querySelector("button")!.className).toBe("drill-button later");
    });
});
