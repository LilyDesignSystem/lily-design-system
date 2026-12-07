import { afterEach, describe, expect, test } from "vitest";

import { NestListItem } from "./nest-list-item.js";

if (!customElements.get("lily-nest-list-item"))
    customElements.define("lily-nest-list-item", NestListItem);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("NestListItem", () => {
    test("builds a li with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-nest-list-item class="extra" data-test="x">Words</lily-nest-list-item>';
        const el = document.querySelector("li.nest-list-item")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("value becomes data-value", () => {
        document.body.innerHTML = '<lily-nest-list-item value="two">x</lily-nest-list-item>';
        expect(document.querySelector("li")!.getAttribute("data-value")).toBe("two");
    });
});
