// drill-back-button.test.js
// DrillBackButton component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.drill-back-button");

describe("DrillBackButton", () => {
    it("renders the element with its base class", async () => {
        await mount("drill-back-button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("drill-back-button")).toBe(true);
    });

    it("uses the button element", async () => {
        await mount("drill-back-button");
        expect(el().tagName.toLowerCase()).toBe("button");
    });
});
