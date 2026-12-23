// context-menu.test.js
// ContextMenu component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("div.context-menu");
const target = () => document.querySelector(".context-menu-target");
const items = () => [...document.querySelectorAll(".context-menu-item")];
const press = async (target, key, init = {}) => {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
    await tick();
};

describe("ContextMenu", () => {
    it("renders the element with its base class", async () => {
        await mount("context-menu");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("context-menu")).toBe(true);
    });

    it('is a hidden role="menu"', async () => {
        await mount("context-menu");
        expect(el().getAttribute("role")).toBe("menu");
        expect(el().hidden).toBe(true);
    });
    it("opens on the context-menu event at the pointer and focuses the first item", async () => {
        await mount("context-menu");
        target().dispatchEvent(
            new MouseEvent("contextmenu", {
                bubbles: true,
                cancelable: true,
                clientX: 40,
                clientY: 60,
            }),
        );
        await tick();
        await tick();
        expect(el().hidden).toBe(false);
        expect(el().style.getPropertyValue("--context-menu-x")).toBe("40px");
        expect(el().style.getPropertyValue("--context-menu-y")).toBe("60px");
        expect(document.activeElement).toBe(items()[0]);
    });
    it("opens from the keyboard (ContextMenu key and Shift+F10)", async () => {
        await mount("context-menu");
        await press(target(), "ContextMenu");
        await tick();
        expect(el().hidden).toBe(false);
        document.body.click();
        await tick();
        expect(el().hidden).toBe(true);
        await press(target(), "F10", { shiftKey: true });
        await tick();
        expect(el().hidden).toBe(false);
    });
    it("respects composition and cancelled choices, and preserves focus moved by an action", async () => {
        await mount("context-menu");
        await press(target(), "F10", { shiftKey: true, isComposing: true });
        expect(el().hidden).toBe(true);
        await press(target(), "ContextMenu");
        await tick();
        items()[0].addEventListener("click", (event) => event.preventDefault(), { once: true });
        items()[0].click();
        await tick();
        expect(el().hidden).toBe(false);
        const outside = document.body.appendChild(document.createElement("button"));
        items()[0].addEventListener("click", () => outside.focus());
        items()[0].click();
        await tick();
        expect(el().hidden).toBe(true);
        expect(document.activeElement).toBe(outside);
    });
    it("Escape closes and returns focus to the target", async () => {
        await mount("context-menu");
        target().focus();
        await press(target(), "ContextMenu");
        await tick();
        await press(document.activeElement, "Escape");
        expect(el().hidden).toBe(true);
        expect(document.activeElement).toBe(target());
    });
    it("marks Escape handled, so a dialog or drawer around the menu stays open (tasks.md P76-T4)", async () => {
        await mount("context-menu");
        target().focus();
        await press(target(), "ContextMenu");
        await tick();
        const escape = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        document.activeElement.dispatchEvent(escape);
        expect(escape.defaultPrevented).toBe(true);
    });
    it("arrows move through the items; choosing one closes", async () => {
        await mount("context-menu");
        await press(target(), "ContextMenu");
        await tick();
        await press(items()[0], "ArrowDown");
        expect(document.activeElement).toBe(items()[1]);
        items()[1].click();
        await tick();
        expect(el().hidden).toBe(true);
    });
    it("skips a disabled item and never runs it, finds an item by letter, and Tab closes (tasks.md P87-T16)", async () => {
        await mount("context-menu");
        items().forEach((item, i) => {
            item.textContent = ["Edit", "Delete", "Share"][i];
        });
        const last = items().length - 1;
        items()[last].setAttribute("aria-disabled", "true");
        const act = vi.fn();
        items()[last].addEventListener("click", act);
        await press(target(), "ContextMenu");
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
        expect(el().hidden).toBe(false);
        const tab = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        document.activeElement.dispatchEvent(tab);
        await tick();
        expect(tab.defaultPrevented).toBe(false);
        expect(el().hidden).toBe(true);
        expect(document.activeElement).toBe(target());
    });

    describe("with the Popover API", () => {
        const proto = HTMLElement.prototype;
        afterEach(() => {
            delete proto.showPopover;
            delete proto.hidePopover;
        });

        it("is popover=auto, opens with showPopover and follows the toggle event", async () => {
            proto.showPopover = vi.fn();
            proto.hidePopover = vi.fn();
            await mount("context-menu");
            expect(el().getAttribute("popover")).toBe("auto");
            expect(el().hidden).toBe(false);
            target().dispatchEvent(
                new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
            );
            await tick();
            await tick();
            expect(proto.showPopover).toHaveBeenCalled();
            const closed = new Event("toggle");
            Object.assign(closed, { newState: "closed", oldState: "open" });
            el().dispatchEvent(closed);
            await tick();
            expect(proto.hidePopover).toHaveBeenCalled();
        });
    });

    // A right-click's own release does not close the menu it opened (tasks.md P75-T1): macOS fires contextmenu on the
    // press, and in Firefox and WebKit the same click's pointerup light-dismissed the menu. jsdom has no light dismiss, so
    // the toggle event a browser fires is dispatched by hand.
    describe("and the release of the press that opened it", () => {
        async function opened() {
            await mount("context-menu");
            target().dispatchEvent(
                new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
            );
            await tick();
            await tick();
        }
        const closed = () => Object.assign(new Event("toggle"), { newState: "closed" });

        it("a close straight after the opening press's release is undone", async () => {
            await opened();
            document.dispatchEvent(new Event("pointerup"));
            el().dispatchEvent(closed());
            await tick();
            expect(el().hidden).toBe(false);
        });
        it("after a new press, a close stands", async () => {
            await opened();
            document.dispatchEvent(new Event("pointerdown"));
            document.dispatchEvent(new Event("pointerup"));
            el().dispatchEvent(closed());
            await tick();
            expect(el().hidden).toBe(true);
        });
    });
});
