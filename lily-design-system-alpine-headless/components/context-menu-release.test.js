// context-menu-release.js is a generated copy of shared/context-menu-release.ts, and the component tests reach its
// branches only as focus happens to fall, so coverage differed between machines (tasks.md P105-T4). These are the
// shared module's tests, run against this copy.
import { afterEach, describe, expect, test, vi } from "vitest";
import { keepOpenThroughOpeningRelease } from "../context-menu-release.js";

function closed() {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

function setUp(withApi = true) {
    const menu = document.createElement("div");
    menu.innerHTML = '<div role="menuitem" tabindex="-1">Open</div>';
    document.body.append(menu);
    const showPopover = vi.fn();
    if (withApi) Object.assign(menu, { showPopover });
    const heard = vi.fn();
    menu.addEventListener("toggle", heard);
    const stop = keepOpenThroughOpeningRelease(menu);
    return { menu, showPopover, heard, stop };
}

afterEach(() => document.body.replaceChildren());

describe("keepOpenThroughOpeningRelease", () => {
    test("the opening press's release: the close is undone and the component never hears of it", () => {
        const { menu, showPopover, heard } = setUp();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(showPopover).toHaveBeenCalledOnce();
        expect(heard).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(menu.firstElementChild);
    });

    test("only once: a second close stands", () => {
        const { menu, heard } = setUp();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        menu.dispatchEvent(closed());
        expect(heard).toHaveBeenCalledOnce();
    });

    test("a release after a new press is not the opening one", () => {
        const { menu, showPopover, heard } = setUp();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(showPopover).not.toHaveBeenCalled();
        expect(heard).toHaveBeenCalledOnce();
    });

    test("a key ends the watch", () => {
        const { menu, heard } = setUp();
        document.dispatchEvent(new Event("pointerup"));
        document.dispatchEvent(new Event("keydown"));
        menu.dispatchEvent(closed());
        expect(heard).toHaveBeenCalledOnce();
    });

    test("an opening toggle passes through", () => {
        const { menu, heard } = setUp();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(Object.assign(new Event("toggle"), { newState: "open" }));
        expect(heard).toHaveBeenCalledOnce();
    });

    test("without the Popover API nothing throws", () => {
        const { menu, heard } = setUp(false);
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(heard).not.toHaveBeenCalled();
    });

    test("stopping removes every listener", () => {
        const { menu, showPopover, heard, stop } = setUp();
        stop();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(showPopover).not.toHaveBeenCalled();
        expect(heard).toHaveBeenCalledOnce();
    });

    // A light dismiss gives focus back to nothing, and a popover shown again gives it back to whatever has focus then.
    test("the opener has focus while the menu is shown again, then what had it in the menu", () => {
        const opener = document.body.appendChild(document.createElement("button"));
        const menu = document.createElement("div");
        menu.tabIndex = -1;
        menu.innerHTML =
            '<div role="menuitem" tabindex="-1">One</div><div role="menuitem" tabindex="-1">Two</div>';
        document.body.append(menu);
        let during = null;
        Object.assign(menu, { showPopover: () => (during = document.activeElement) });
        opener.focus();
        const stop = keepOpenThroughOpeningRelease(menu);
        const two = menu.children[1];
        two.focus();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(during).toBe(opener);
        expect(document.activeElement).toBe(two);
        stop();
    });

    test("a menu with no usable item takes focus itself, not the disabled item", () => {
        const menu = document.createElement("div");
        menu.tabIndex = -1;
        menu.innerHTML = '<div role="menuitem" tabindex="-1" aria-disabled="true">No</div>';
        document.body.append(menu);
        Object.assign(menu, { showPopover: vi.fn() });
        const stop = keepOpenThroughOpeningRelease(menu);
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(document.activeElement).toBe(menu);
        stop();
    });

    // A framework can run its effect again while the menu is open, with focus already inside: the opener noted the first
    // time still stands. Opened again with focus on nothing, an earlier opener is forgotten.
    test("watching again while focus is inside keeps the opener", () => {
        const opener = document.body.appendChild(document.createElement("button"));
        const menu = document.createElement("div");
        menu.tabIndex = -1;
        document.body.append(menu);
        const during = [];
        Object.assign(menu, { showPopover: () => during.push(document.activeElement) });
        const release = () => {
            document.dispatchEvent(new Event("pointerup"));
            menu.dispatchEvent(closed());
        };
        opener.focus();
        keepOpenThroughOpeningRelease(menu)();
        menu.focus();
        const stop = keepOpenThroughOpeningRelease(menu);
        release();
        stop();
        menu.blur();
        const again = keepOpenThroughOpeningRelease(menu);
        menu.focus();
        release();
        again();
        expect(during).toEqual([opener, menu]);
    });
});
