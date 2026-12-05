import { afterEach, describe, expect, test } from "vitest";

import { DrillListItem } from "./drill-list-item.js";

if (!customElements.get("lily-drill-list-item"))
    customElements.define("lily-drill-list-item", DrillListItem);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("DrillListItem", () => {
    test("builds a li with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-drill-list-item class="extra" data-test="x">Words</lily-drill-list-item>';
        const el = document.querySelector("li.drill-list-item")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("value becomes data-value", () => {
        document.body.innerHTML = '<lily-drill-list-item value="two">x</lily-drill-list-item>';
        expect(document.querySelector("li")!.getAttribute("data-value")).toBe("two");
    });
});
