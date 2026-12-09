// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { render } from "../../test/render.js";

describe("sortableListItem", () => {
    it("renders an li with its content and two named buttons", () => {
        const { document } = render("sortable-list-item", {
            text: "Milk",
            moveUpLabel: "Move Milk up",
            moveDownLabel: "Move Milk down",
            classes: "extra",
        });
        const li = document.querySelector("li.sortable-list-item.extra");
        expect(li.firstChild.textContent.trim()).toBe("Milk");
        expect(li.querySelector(".sortable-list-item-up").getAttribute("aria-label")).toBe(
            "Move Milk up",
        );
        expect(li.querySelector(".sortable-list-item-up").hasAttribute("aria-disabled")).toBe(
            false,
        );
    });

    it("marks the ends aria-disabled", () => {
        const { document } = render("sortable-list-item", {
            text: "Milk",
            moveUpLabel: "Up",
            moveDownLabel: "Down",
            first: true,
            last: true,
        });
        expect(document.querySelector(".sortable-list-item-up").getAttribute("aria-disabled")).toBe(
            "true",
        );
        expect(
            document.querySelector(".sortable-list-item-down").getAttribute("aria-disabled"),
        ).toBe("true");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("sortable-list-item", {
            text: "Milk",
            moveUpLabel: "Up",
            moveDownLabel: "Down",
        });
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});
