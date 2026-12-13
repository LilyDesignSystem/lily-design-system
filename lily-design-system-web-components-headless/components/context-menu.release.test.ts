// A right-click's own release does not close the context menu it opened (tasks.md P75-T1): the component wires
// shared/context-menu-release.ts while it is open. jsdom has no light dismiss, so the toggle a browser fires is
// dispatched by hand.
import { afterEach, describe, expect, test } from "vitest";

import { ContextMenu } from "./context-menu.js";

if (!customElements.get("lily-context-menu"))
    customElements.define("lily-context-menu", ContextMenu);

function closed(): Event {
    return Object.assign(new Event("toggle"), { newState: "closed", oldState: "open" });
}

afterEach(() => {
    document.body.innerHTML = "";
});

function opened(): HTMLElement {
    document.body.innerHTML =
        '<lily-context-menu label="Actions" open><div role="menuitem" tabindex="-1">Cut</div></lily-context-menu>';
    return document.body.firstElementChild as HTMLElement;
}

describe("ContextMenu and the release of the press that opened it", () => {
    test("a close straight after the opening press's release is undone", () => {
        const menu = opened();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(menu.hasAttribute("open")).toBe(true);
    });

    test("after a new press, a close stands", () => {
        const menu = opened();
        document.dispatchEvent(new Event("pointerdown"));
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(menu.hasAttribute("open")).toBe(false);
    });

    test("closing stops the watch, and removing the element does too", () => {
        const menu = opened();
        menu.removeAttribute("open");
        menu.toggleAttribute("open", true);
        menu.remove();
        document.dispatchEvent(new Event("pointerup"));
        menu.dispatchEvent(closed());
        expect(menu.hasAttribute("open")).toBe(false);
    });
});
