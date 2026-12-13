// @vitest-environment jsdom
// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it, and choosing an item closes a
// popover menu and returns focus to the trigger that names it.
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./menu.js";

afterEach(() => document.body.replaceChildren());

const items =
    '<div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1">Export</div>';

function setup(slug) {
    const id = `${slug}-1`;
    document.body.innerHTML =
        `<button type="button" commandfor="${id}" popovertarget="${id}">Actions</button>` +
        render(slug, { label: "Actions", id, html: items }).html;
    const cleanups = autoInit();
    const root = document.getElementById(id);
    // jsdom has no Popover API and will not focus inside a [popover] it takes as closed; the menu was wired as a
    // popover above, so drop the attribute to let the item take focus.
    root.removeAttribute("popover");
    const hide = vi.fn();
    root.hidePopover = hide;
    const item = (name) =>
        [...root.querySelectorAll('[role="menuitem"]')].find((i) => i.textContent === name);
    const spies = { Print: vi.fn(), Export: vi.fn() };
    item("Print").addEventListener("click", spies.Print);
    item("Export").addEventListener("click", spies.Export);
    return { root, item, spies, hide, cleanups, trigger: document.querySelector("button") };
}

for (const slug of ["dropdown-menu", "context-menu"]) {
    describe(`${slug}: choosing an item`, () => {
        for (const key of ["Enter", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item, closes the menu and returns focus`, () => {
                const { item, spies, hide, trigger } = setup(slug);
                item("Print").focus();
                item("Print").dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
                expect(spies.Print).toHaveBeenCalledTimes(1);
                expect(spies.Export).not.toHaveBeenCalled();
                expect(hide).toHaveBeenCalledTimes(1);
                expect(document.activeElement).toBe(trigger);
            });
        }

        test("a click on a disabled item leaves the menu open", () => {
            const { item, hide } = setup(slug);
            item("Print").setAttribute("aria-disabled", "true");
            item("Print").click();
            expect(hide).not.toHaveBeenCalled();
        });

        test("the cleanup stops closing it", () => {
            const { item, hide, cleanups } = setup(slug);
            for (const c of cleanups) c();
            item("Print").click();
            expect(hide).not.toHaveBeenCalled();
        });
    });
}
