// sortable-list-item.test.js
// SortableListItem component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("li.sortable-list-item");

describe("SortableListItem", () => {
    it("renders the element with its base class", async () => {
        await mount("sortable-list-item");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("sortable-list-item")).toBe(true);
    });
    undefined;
});
