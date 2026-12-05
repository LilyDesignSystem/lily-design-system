// rail-nav.test.js
// RailNav component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("nav.rail-nav");

describe("RailNav", () => {
    it("renders the element with its base class", async () => {
        await mount("rail-nav");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("rail-nav")).toBe(true);
    });

    it("folds and expands with focus kept, and follows expanded", async () => {
        await mount("rail-nav");
        await tick();
        const button = el().querySelector(".rail-nav-toggle");
        expect(el().getAttribute("data-state")).toBe("expanded");
        expect(button.textContent.trim()).toBe("Collapse navigation");
        button.focus();
        button.click();
        await tick();
        expect(el().getAttribute("data-state")).toBe("compact");
        expect(button.textContent.trim()).toBe("Expand navigation");
        expect(document.activeElement).toBe(button);
        expect(window.Alpine.$data(el()).expanded).toBe(false);
        window.Alpine.$data(el()).expanded = true;
        await tick();
        expect(el().getAttribute("data-state")).toBe("expanded");
    });
    it("reveals a compact link's label on hover, and Escape hides it", async () => {
        await mount("rail-nav");
        await tick();
        el().querySelector(".rail-nav-toggle").click();
        await tick();
        const link = el().querySelector(".rail-link");
        const tip = link.nextElementSibling;
        link.dispatchEvent(new Event("pointerenter"));
        expect(tip.hidden).toBe(false);
        link.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hidden).toBe(true);
    });
});
