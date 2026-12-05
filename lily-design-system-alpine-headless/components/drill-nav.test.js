// drill-nav.test.js
// DrillNav component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("nav.drill-nav");

describe("DrillNav", () => {
    it("renders the element with its base class", async () => {
        await mount("drill-nav");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("drill-nav")).toBe(true);
    });

    it("shows one level at a time, keeps path, and moves focus with the level", async () => {
        await mount("drill-nav");
        const deeper = el().querySelector(".drill-list .drill-list");
        const open = el().querySelector(".drill-button");
        const back = el().querySelector(".drill-back-button");
        expect(deeper.hidden).toBe(true);
        open.click();
        await tick();
        expect(deeper.hidden).toBe(false);
        expect(window.Alpine.$data(el()).path).toEqual(["two"]);
        expect(document.activeElement).toBe(back);
        back.click();
        await tick();
        expect(document.activeElement).toBe(open);
        window.Alpine.$data(el()).path = ["two"];
        await tick();
        expect(deeper.hidden).toBe(false);
    });
});
