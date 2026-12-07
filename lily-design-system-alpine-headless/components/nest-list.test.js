// nest-list.test.js
// NestList component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("ol.nest-list");

describe("NestList", () => {
    it("renders the element with its base class", async () => {
        await mount("nest-list");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("nest-list")).toBe(true);
    });

    it("uses the ol element", async () => {
        await mount("nest-list");
        expect(el().tagName.toLowerCase()).toBe("ol");
    });
});
