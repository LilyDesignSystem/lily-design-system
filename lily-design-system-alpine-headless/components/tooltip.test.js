// tooltip.test.js
// Tooltip component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.tooltip");
const trigger = () => document.querySelector(".tooltip-trigger");
const tip = () => document.querySelector("div.tooltip");

describe("Tooltip", () => {
    it("renders the element with its base class", async () => {
        await mount("tooltip");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("tooltip")).toBe(true);
    });

    it("is hidden until the trigger has focus", async () => {
        await mount("tooltip");
        await tick();
        expect(tip().hidden).toBe(true);
        expect(tip().getAttribute("role")).toBe("tooltip");
        trigger().focus();
        await tick();
        expect(tip().hidden).toBe(false);
        expect(tip().getAttribute("aria-hidden")).toBe("false");
    });
    it("shows on hover and stays while the pointer is on the tooltip", async () => {
        await mount("tooltip");
        await tick();
        trigger().dispatchEvent(new Event("pointerenter"));
        await tick();
        expect(tip().hidden).toBe(false);
        trigger().dispatchEvent(new Event("pointerleave"));
        tip().dispatchEvent(new Event("pointerenter"));
        await new Promise((resolve) => setTimeout(resolve, 150));
        expect(tip().hidden).toBe(false);
        tip().dispatchEvent(new Event("pointerleave"));
        await new Promise((resolve) => setTimeout(resolve, 150));
        expect(tip().hidden).toBe(true);
    });
    it("is dismissed by Escape without moving focus", async () => {
        await mount("tooltip");
        await tick();
        trigger().focus();
        await tick();
        expect(tip().hidden).toBe(false);
        trigger().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await tick();
        expect(tip().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });
});
