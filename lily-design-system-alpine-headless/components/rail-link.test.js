// rail-link.test.js
// RailLink component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("a.rail-link");

describe("RailLink", () => {
    it("renders the element with its base class", async () => {
        await mount("rail-link");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("rail-link")).toBe(true);
    });

    it("uses the a element", async () => {
        await mount("rail-link");
        expect(el().tagName.toLowerCase()).toBe("a");
    });
});
