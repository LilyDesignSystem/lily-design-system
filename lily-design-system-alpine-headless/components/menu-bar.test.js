// menu-bar.test.js
// MenuBar component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.menu-bar");
const items = () => [...document.querySelectorAll(".menu-bar-item")];
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};

describe("MenuBar", () => {
    it("renders the element with its base class", async () => {
        await mount("menu-bar");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("menu-bar")).toBe(true);
    });

    it('is role="menubar" with one tabbable menuitem', async () => {
        await mount("menu-bar");
        expect(el().getAttribute("role")).toBe("menubar");
        expect(items().map((i) => i.getAttribute("role"))).toEqual([
            "menuitem",
            "menuitem",
            "menuitem",
        ]);
        expect(items().map((i) => i.getAttribute("tabindex"))).toEqual(["0", "-1", "-1"]);
    });
    it("ArrowRight / ArrowLeft move focus with wrapping, and the tab stop follows", async () => {
        await mount("menu-bar");
        items()[0].focus();
        await press(items()[0], "ArrowLeft");
        expect(document.activeElement).toBe(items()[2]);
        expect(items().map((i) => i.getAttribute("tabindex"))).toEqual(["-1", "-1", "0"]);
        await press(items()[2], "ArrowRight");
        expect(document.activeElement).toBe(items()[0]);
    });
    it("Home and End jump", async () => {
        await mount("menu-bar");
        items()[0].focus();
        await press(items()[0], "End");
        expect(document.activeElement).toBe(items()[2]);
        await press(items()[2], "Home");
        expect(document.activeElement).toBe(items()[0]);
    });
    it("ignores the other axis", async () => {
        await mount("menu-bar");
        items()[0].focus();
        await press(items()[0], "ArrowDown");
        expect(document.activeElement).toBe(items()[0]);
    });
    it("keeps the tab stop on the current item for cancelled and composing arrows", async () => {
        await mount("menu-bar");
        const first = items()[0];
        first.focus();
        await press(first, "ArrowRight", { keyCode: 229 });
        first.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
        await press(first, "ArrowRight");
        expect(document.activeElement).toBe(first);
        expect(items().map((i) => i.tabIndex)).toEqual([0, -1, -1]);
    });
    it("ignores a disabled opener and closes a submenu on leaf click or outside focus", async () => {
        await mount("menu-bar");
        const first = items()[0];
        first.setAttribute("aria-controls", "more");
        first.setAttribute("aria-expanded", "false");
        first.setAttribute("aria-disabled", "true");
        el().insertAdjacentHTML(
            "beforeend",
            '<div role="menu" id="more" hidden><button role="menuitem">Print</button></div>',
        );
        const submenu = document.getElementById("more");
        first.click();
        expect(submenu.hidden).toBe(true);
        first.removeAttribute("aria-disabled");
        first.click();
        expect(submenu.hidden).toBe(false);
        submenu.firstElementChild.focus();
        submenu.firstElementChild.click();
        expect(submenu.hidden).toBe(true);
        expect(document.activeElement).toBe(first);
        first.click();
        document.body.appendChild(document.createElement("button")).focus();
        expect(submenu.hidden).toBe(true);
        expect(first.getAttribute("aria-expanded")).toBe("false");
    });
});
