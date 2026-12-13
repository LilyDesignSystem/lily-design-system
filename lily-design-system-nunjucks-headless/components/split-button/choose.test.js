// @vitest-environment jsdom
// tasks.md P75-T2b: a chosen item in a split-button's menu closes it and returns focus to the trigger.
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../menu/menu.js";

afterEach(() => document.body.replaceChildren());

function setup() {
    document.body.innerHTML = render("split-button", {
        label: "Save options",
        primaryLabel: "Save",
        menuLabel: "More save options",
        menuId: "save-menu",
        html: '<div class="menu" role="menu" aria-label="More"><div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1" aria-disabled="true">Export</div></div>',
    }).html;
    const cleanups = autoInit();
    const menu = document.getElementById("save-menu");
    const hide = vi.fn();
    menu.hidePopover = hide;
    // jsdom will not focus inside a [popover] it takes as closed; the menu was wired as a popover above.
    menu.removeAttribute("popover");
    const item = (name) =>
        [...menu.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent === name);
    const trigger = document.querySelector(".split-button-menu-trigger");
    return { item, hide, trigger, cleanups };
}

describe("split-button: choosing an item", () => {
    for (const key of ["Enter", " "]) {
        test(`${key === " " ? "Space" : "Enter"} on an item closes the menu and returns focus to the trigger`, () => {
            const { item, hide, trigger } = setup();
            item("Print").focus();
            item("Print").dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
            expect(hide).toHaveBeenCalledTimes(1);
            expect(document.activeElement).toBe(trigger);
        });
    }

    test("a disabled item leaves it open", () => {
        const { item, hide } = setup();
        item("Export").click();
        expect(hide).not.toHaveBeenCalled();
    });
});
