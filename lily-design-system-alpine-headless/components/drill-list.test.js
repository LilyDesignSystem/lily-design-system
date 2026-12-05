// drill-list.test.js
// DrillList component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("ol.drill-list");

describe("DrillList", () => {
    it("renders the element with its base class", async () => {
        await mount("drill-list");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("drill-list")).toBe(true);
    });

    it("uses the ol element", async () => {
        await mount("drill-list");
        expect(el().tagName.toLowerCase()).toBe("ol");
    });
});
