// drill-button.test.js
// DrillButton component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.drill-button");

describe("DrillButton", () => {
    it("renders the element with its base class", async () => {
        await mount("drill-button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("drill-button")).toBe(true);
    });

    it("uses the button element", async () => {
        await mount("drill-button");
        expect(el().tagName.toLowerCase()).toBe("button");
    });
});
