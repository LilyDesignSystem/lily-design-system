// @vitest-environment jsdom
import { afterEach, describe, it, expect } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./sortable-list.js";

afterEach(() => {
    document.body.innerHTML = "";
});

const items = ["Milk", "Eggs"]
    .map(
        (n) =>
            `<li class="sortable-list-item">${n}<button type="button" class="sortable-list-item-up" aria-label="Move ${n} up">Move ${n} up</button><button type="button" class="sortable-list-item-down" aria-label="Move ${n} down">Move ${n} down</button></li>`,
    )
    .join("");

describe("sortableList", () => {
    it("renders a named ordered list", () => {
        const { document } = render("sortable-list", {
            label: "Priorities",
            classes: "extra",
            html: items,
        });
        const ol = document.querySelector("ol.sortable-list.extra");
        expect(ol.getAttribute("aria-label")).toBe("Priorities");
        expect(ol.querySelectorAll("li")).toHaveLength(2);
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("sortable-list", { label: "Priorities", html: items });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("sortable-list.js", () => {
    it("respects a cancelled click and leaves focus on the move button", () => {
        document.body.innerHTML = render("sortable-list", {
            label: "Priorities",
            html: items,
        }).html;
        const [wired] = autoInit();
        const button = document.querySelector('[aria-label="Move Milk down"]');
        button.focus();
        button.addEventListener("click", (event) => event.preventDefault(), { once: true });
        button.click();
        expect(document.querySelector("li").contains(button)).toBe(true);
        expect(document.activeElement).toBe(button);
        button.click();
        expect(button.getAttribute("aria-disabled")).toBe("true");
        wired.dispose();
    });

    it("moves an item with its button (Enter or Space on a native button), keeping the ends right", () => {
        document.body.innerHTML = render("sortable-list", {
            label: "Priorities",
            html: items,
        }).html;
        autoInit();
        const down = document.querySelector('[aria-label="Move Milk down"]');
        down.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        down.click();
        expect([...document.querySelectorAll("li")].map((li) => li.firstChild.textContent)).toEqual(
            ["Eggs", "Milk"],
        );
        expect(down.getAttribute("aria-disabled")).toBe("true");
    });
});
