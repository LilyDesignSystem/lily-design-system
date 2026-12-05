// drill-list-item.test.js
// DrillListItem component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("li.drill-list-item");

describe("DrillListItem", () => {
    it("renders the element with its base class", async () => {
        await mount("drill-list-item");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("drill-list-item")).toBe(true);
    });

    it("uses the li element", async () => {
        await mount("drill-list-item");
        expect(el().tagName.toLowerCase()).toBe("li");
    });
});
