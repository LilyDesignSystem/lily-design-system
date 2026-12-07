import { afterEach, describe, expect, test } from "vitest";

import { NestButton } from "./nest-button.js";

if (!customElements.get("lily-nest-button")) customElements.define("lily-nest-button", NestButton);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("NestButton", () => {
    test("builds a button with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-nest-button class="extra" data-test="x">Words</lily-nest-button>';
        const el = document.querySelector("button.nest-button")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-nest-button>x</lily-nest-button>";
        const host = document.querySelector("lily-nest-button")!;
        host.setAttribute("class", "later");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("button")).toHaveLength(1);
        expect(host.querySelector("button")!.className).toBe("nest-button later");
    });
});
