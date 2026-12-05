import { afterEach, describe, expect, test } from "vitest";

import { DrillList } from "./drill-list.js";

if (!customElements.get("lily-drill-list")) customElements.define("lily-drill-list", DrillList);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("DrillList", () => {
    test("builds a ol with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-drill-list class="extra" data-test="x">Words</lily-drill-list>';
        const el = document.querySelector("ol.drill-list")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-drill-list>x</lily-drill-list>";
        const host = document.querySelector("lily-drill-list")!;
        host.setAttribute("class", "later");
        host.setAttribute("label", "Name");
        expect(host.querySelector("ol")!.getAttribute("aria-label")).toBe("Name");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("ol")).toHaveLength(1);
        expect(host.querySelector("ol")!.className).toBe("drill-list later");
    });
});
