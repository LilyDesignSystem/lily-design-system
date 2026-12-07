// nest-back-button.test.js
// NestBackButton component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("button.nest-back-button");

describe("NestBackButton", () => {
    it("renders the element with its base class", async () => {
        await mount("nest-back-button");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("nest-back-button")).toBe(true);
    });

    it("uses the button element", async () => {
        await mount("nest-back-button");
        expect(el().tagName.toLowerCase()).toBe("button");
    });
});
