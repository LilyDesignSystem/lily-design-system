// tasks.md P75-T2b: the APG menu button. A chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item, a submenu's parent and a click beside the items leave it open.
import { afterEach, describe, expect, test, vi } from "vitest";

import { SplitButton } from "./split-button.js";

if (!customElements.get("lily-split-button"))
    customElements.define("lily-split-button", SplitButton);

afterEach(() => document.body.replaceChildren());

function setup(attrs = "") {
    document.body.innerHTML = `<lily-split-button label="Save options" primary-label="Save" menu-label="More save options" menu-open><div role="menu"><div role="menuitem" tabindex="-1" ${attrs}>Print</div><div role="menuitem" tabindex="-1">Export</div></div></lily-split-button>`;
    const host = document.querySelector("lily-split-button") as HTMLElement;
    const item = (name: string) =>
        [...host.querySelectorAll<HTMLElement>("[role=menuitem]")].find(
            (i) => i.textContent === name,
        )!;
    const print = vi.fn();
    item("Print").addEventListener("click", print);
    const trigger = host.querySelector(".split-button-menu-trigger") as HTMLElement;
    const primary = host.querySelector(".split-button-primary") as HTMLElement;
    const isOpen = () => trigger.getAttribute("aria-expanded") === "true";
    return { host, item, print, trigger, primary, isOpen };
}

describe("lily-split-button: choosing an item", () => {
    test("an item chosen with focus in the menu closes it and returns focus to the trigger", () => {
        const { item, print, trigger, isOpen } = setup();
        expect(isOpen()).toBe(true);
        item("Print").focus();
        item("Print").click();
        expect(print).toHaveBeenCalledTimes(1);
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("an item chosen with focus elsewhere leaves focus where it was", () => {
        const { item, primary, isOpen } = setup();
        primary.focus();
        item("Print").click();
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(primary);
    });

    test("a disabled item, a submenu's parent and the menu itself leave it open", () => {
        const { item, host, isOpen } = setup('aria-disabled="true"');
        item("Print").click();
        item("Export").setAttribute("aria-controls", "more");
        item("Export").click();
        (host.querySelector("[role=menu]") as HTMLElement).click();
        expect(isOpen()).toBe(true);
    });
});
