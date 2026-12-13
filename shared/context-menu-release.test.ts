// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

function closed(): Event {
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
        expect(document.activeElement?.textContent).toBe("Open");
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
});
