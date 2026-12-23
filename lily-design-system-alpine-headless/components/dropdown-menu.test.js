// dropdown-menu.test.js
// DropdownMenu component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.dropdown-menu");

describe("DropdownMenu", () => {
    it("renders the element with its base class", async () => {
        await mount("dropdown-menu");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("dropdown-menu")).toBe(true);
    });

    const trigger = () => document.querySelector(".dropdown-menu-trigger");
    const menu = () => document.querySelector(".dropdown-menu-popup");
    const items = () => [...document.querySelectorAll(".dropdown-menu-item")];
    const press = async (target, key, init = {}) => {
        target.dispatchEvent(
            new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
        );
        await tick();
    };
    it('has a menu trigger and a hidden role="menu"', async () => {
        await mount("dropdown-menu");
        expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        expect(menu().getAttribute("role")).toBe("menu");
        expect(menu().hidden).toBe(true);
    });
    it("opens on click and focuses the first item", async () => {
        await mount("dropdown-menu");
        trigger().click();
        await tick();
        await tick();
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
        expect(menu().hidden).toBe(false);
        expect(document.activeElement).toBe(items()[0]);
    });
    it("opens with ArrowDown on the trigger", async () => {
        await mount("dropdown-menu");
        await press(trigger(), "ArrowDown");
        await tick();
        expect(menu().hidden).toBe(false);
    });
    it("ignores composing and cancelled arrows and keeps a cancelled choice or submenu open", async () => {
        await mount("dropdown-menu");
        await press(trigger(), "ArrowUp", { keyCode: 229 });
        expect(menu().hidden).toBe(true);
        trigger().addEventListener("keydown", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        await press(trigger(), "ArrowDown");
        expect(menu().hidden).toBe(true);
        trigger().click();
        await tick();
        await tick();
        items()[0].addEventListener("click", (event) => event.preventDefault(), { once: true });
        items()[0].click();
        await tick();
        expect(menu().hidden).toBe(false);
        items()[1].setAttribute("aria-controls", "more");
        items()[1].click();
        await tick();
        expect(menu().hidden).toBe(false);
    });
    it("arrows wrap, Home/End jump", async () => {
        await mount("dropdown-menu");
        trigger().click();
        await tick();
        await tick();
        await press(items()[0], "ArrowUp");
        expect(document.activeElement).toBe(items()[items().length - 1]);
        await press(document.activeElement, "ArrowDown");
        expect(document.activeElement).toBe(items()[0]);
        await press(items()[0], "End");
        expect(document.activeElement).toBe(items()[items().length - 1]);
        await press(document.activeElement, "Home");
        expect(document.activeElement).toBe(items()[0]);
    });
    it("Escape closes and returns focus to the trigger", async () => {
        await mount("dropdown-menu");
        trigger().focus();
        trigger().click();
        await tick();
        await tick();
        await press(document.activeElement, "Escape");
        expect(menu().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });
    it("choosing an item closes the menu", async () => {
        await mount("dropdown-menu");
        trigger().focus();
        trigger().click();
        await tick();
        await tick();
        items()[1].click();
        await tick();
        expect(menu().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });
    it("Tab and an outside click close without stealing focus", async () => {
        await mount("dropdown-menu");
        trigger().click();
        await tick();
        await tick();
        await press(document.activeElement, "Tab");
        expect(menu().hidden).toBe(true);
        trigger().click();
        await tick();
        document.body.click();
        await tick();
        expect(menu().hidden).toBe(true);
    });
    it("skips a disabled item and never runs it, finds an item by letter, and Tab closes (tasks.md P87-T16)", async () => {
        await mount("dropdown-menu");
        items().forEach((item, i) => {
            item.textContent = ["Edit", "Delete", "Share"][i];
        });
        const last = items().length - 1;
        items()[last].setAttribute("aria-disabled", "true");
        const act = vi.fn();
        items()[last].addEventListener("click", act);
        trigger().click();
        await tick();
        await tick();
        expect(document.activeElement).toBe(items()[0]);
        await press(items()[0], "End");
        expect(document.activeElement).toBe(items()[last - 1]);
        await press(document.activeElement, "e");
        expect(document.activeElement).toBe(items()[0]);
        items()[last].focus();
        await press(items()[last], "Enter");
        await press(items()[last], " ");
        expect(act).not.toHaveBeenCalled();
        items()[last].click();
        await tick();
        expect(menu().hidden).toBe(false);
        const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        document.activeElement.dispatchEvent(tab);
        await tick();
        expect(tab.defaultPrevented).toBe(false);
        expect(menu().hidden).toBe(true);
        expect(document.activeElement).toBe(trigger());
    });

    it("names the panel for the browser: command/commandfor and popovertarget", async () => {
        await mount("dropdown-menu");
        const t = document.querySelector(".dropdown-menu-trigger"),
            p = document.querySelector(".dropdown-menu-popup");
        expect(t.getAttribute("command")).toBe("toggle-popover");
        expect(t.getAttribute("commandfor")).toBe(p.id);
        expect(t.getAttribute("popovertarget")).toBe(p.id);
    });

    describe("with the Popover API", () => {
        const proto = HTMLElement.prototype;
        afterEach(() => {
            delete proto.showPopover;
            delete proto.hidePopover;
        });

        it("is popover=auto, leaves the click to the browser and follows the toggle event", async () => {
            proto.showPopover = vi.fn();
            proto.hidePopover = vi.fn();
            await mount("dropdown-menu");
            const t = document.querySelector(".dropdown-menu-trigger"),
                p = document.querySelector(".dropdown-menu-popup");
            expect(p.getAttribute("popover")).toBe("auto");
            expect(p.hidden).toBe(false);
            t.click();
            await tick();
            expect(t.getAttribute("aria-expanded")).toBe("false");
            const opened = new Event("toggle");
            Object.assign(opened, { newState: "open", oldState: "closed" });
            p.dispatchEvent(opened);
            await tick();
            expect(t.getAttribute("aria-expanded")).toBe("true");
            const closed = new Event("toggle");
            Object.assign(closed, { newState: "closed", oldState: "open" });
            p.dispatchEvent(closed);
            await tick();
            expect(t.getAttribute("aria-expanded")).toBe("false");
        });

        it("marks Escape handled, so a dialog or drawer around it stays open (tasks.md P76-T4)", async () => {
            proto.showPopover = vi.fn();
            proto.hidePopover = vi.fn();
            await mount("dropdown-menu");
            const p = document.querySelector(".dropdown-menu-popup");
            const opened = new Event("toggle");
            Object.assign(opened, { newState: "open", oldState: "closed" });
            p.dispatchEvent(opened);
            await tick();
            const escape = new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            p.dispatchEvent(escape);
            expect(escape.defaultPrevented).toBe(true);
        });
    });
});

describe("DropdownMenu focus return (tasks.md P96-T35)", () => {
    const trigger = () => document.querySelector(".dropdown-menu-trigger");
    const items = () => [...document.querySelectorAll(".dropdown-menu-item")];
    async function opened() {
        await mount("dropdown-menu");
        trigger().focus();
        trigger().click();
        await tick();
        await tick();
    }

    it("a chosen item returns focus to the trigger", async () => {
        await opened();
        items()[1].focus();
        items()[1].click();
        await tick();
        expect(document.activeElement).toBe(trigger());
    });

    it('data-initial-focus="first" opens on the first item, not the checked one (tasks.md P85-T8)', async () => {
        for (const [first, index] of [
            [false, 1],
            [true, 0],
        ]) {
            await mount("dropdown-menu");
            items()[1].setAttribute("aria-checked", "true");
            if (first)
                document.querySelector(".dropdown-menu-popup").dataset.initialFocus = "first";
            trigger().dispatchEvent(
                new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
            );
            await tick();
            await tick();
            expect(document.activeElement).toBe(items()[index]);
        }
    });

    it("focus an item's action moved elsewhere stays there", async () => {
        await opened();
        const elsewhere = document.body.appendChild(document.createElement("button"));
        // The action runs before the component's own click handler, as an @click on the item would.
        items()[0].addEventListener("click", () => elsewhere.focus(), { capture: true });
        items()[0].focus();
        items()[0].click();
        await tick();
        expect(document.querySelector(".dropdown-menu-popup").hidden).toBe(true);
        expect(document.activeElement).toBe(elsewhere);
    });
});
