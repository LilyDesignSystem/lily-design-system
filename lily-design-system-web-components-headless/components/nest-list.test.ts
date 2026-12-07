import { afterEach, describe, expect, test } from "vitest";

import { NestList } from "./nest-list.js";

if (!customElements.get("lily-nest-list")) customElements.define("lily-nest-list", NestList);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("NestList", () => {
    test("builds a ol with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-nest-list class="extra" data-test="x">Words</lily-nest-list>';
        const el = document.querySelector("ol.nest-list")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-nest-list>x</lily-nest-list>";
        const host = document.querySelector("lily-nest-list")!;
        host.setAttribute("class", "later");
        host.setAttribute("label", "Name");
        expect(host.querySelector("ol")!.getAttribute("aria-label")).toBe("Name");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("ol")).toHaveLength(1);
        expect(host.querySelector("ol")!.className).toBe("nest-list later");
    });
});
