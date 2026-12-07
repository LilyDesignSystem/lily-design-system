import { afterEach, describe, expect, test } from "vitest";

import { NestBackButton } from "./nest-back-button.js";

if (!customElements.get("lily-nest-back-button"))
    customElements.define("lily-nest-back-button", NestBackButton);

afterEach(() => {
    document.body.innerHTML = "";
});

describe("NestBackButton", () => {
    test("builds a button with the base class, class hook, attributes and children", () => {
        document.body.innerHTML =
            '<lily-nest-back-button class="extra" data-test="x">Words</lily-nest-back-button>';
        const el = document.querySelector("button.nest-back-button")!;
        expect(el.classList.contains("extra")).toBe(true);
        expect(el.getAttribute("data-test")).toBe("x");
        expect(el.textContent).toBe("Words");
    });

    test("follows its attributes without building twice", () => {
        document.body.innerHTML = "<lily-nest-back-button>x</lily-nest-back-button>";
        const host = document.querySelector("lily-nest-back-button")!;
        host.setAttribute("class", "later");
        host.setAttribute("label", "Name");
        expect(host.querySelector("button")!.getAttribute("aria-label")).toBe("Name");
        host.remove();
        document.body.appendChild(host);
        expect(host.querySelectorAll("button")).toHaveLength(1);
        expect(host.querySelector("button")!.className).toBe("nest-back-button later");
    });
});
