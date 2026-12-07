// nest-button.test.js
// NestButton component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.nest-button");

describe("NestButton", () => {
    it("renders the element with its base class", async () => {
        await mount("nest-button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("nest-button")).toBe(true);
    });

    it("uses the button element", async () => {
        await mount("nest-button");
        expect(el().tagName.toLowerCase()).toBe("button");
    });
});
