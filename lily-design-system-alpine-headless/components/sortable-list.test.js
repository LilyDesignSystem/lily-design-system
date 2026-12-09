// sortable-list.test.js
// SortableList component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("ol.sortable-list");

describe("SortableList", () => {
    it("renders the element with its base class", async () => {
        await mount("sortable-list");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("sortable-list")).toBe(true);
    });

    it("a move button moves its item, keeps the ends right and records the move", async () => {
        await mount("sortable-list");
        await tick();
        const down = el().querySelector('[aria-label="Move Milk down"]');
        down.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        down.click();
        await tick();
        expect(
            [...el().querySelectorAll("li")].map((li) => li.firstChild.textContent.trim()),
        ).toEqual(["Eggs", "Milk"]);
        expect(down.getAttribute("aria-disabled")).toBe("true");
        expect(window.Alpine.$data(el()).lastMove).toEqual({ from: 0, to: 1 });
    });
});
