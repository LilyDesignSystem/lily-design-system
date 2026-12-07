// nest-list-item.test.js
// NestListItem component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("li.nest-list-item");

describe("NestListItem", () => {
    it("renders the element with its base class", async () => {
        await mount("nest-list-item");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("nest-list-item")).toBe(true);
    });

    it("uses the li element", async () => {
        await mount("nest-list-item");
        expect(el().tagName.toLowerCase()).toBe("li");
    });
});
