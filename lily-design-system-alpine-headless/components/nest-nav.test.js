// nest-nav.test.js
// NestNav component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("nav.nest-nav");

describe("NestNav", () => {
    it("renders the element with its base class", async () => {
        await mount("nest-nav");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("nest-nav")).toBe(true);
    });

    it("shows one level at a time, keeps path, and moves focus with the level", async () => {
        await mount("nest-nav");
        const deeper = el().querySelector(".nest-list .nest-list");
        const open = el().querySelector(".nest-button");
        const back = el().querySelector(".nest-back-button");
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
