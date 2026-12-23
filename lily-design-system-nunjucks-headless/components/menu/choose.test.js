// @vitest-environment jsdom
// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it, and choosing an item closes a
// popover menu and returns focus to the trigger that names it.
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./menu.js";

afterEach(() => document.body.replaceChildren());

const items =
    '<div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1">Export</div>';

function setup(slug, scope = document.body) {
    const id = `${slug}-1`;
    scope.innerHTML =
        `<button type="button" commandfor="${id}" popovertarget="${id}">Actions</button>` +
        render(slug, { label: "Actions", id, html: items }).html;
    const cleanups = autoInit(scope);
    const root = scope.querySelector("#" + id);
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
    return { root, item, spies, hide, cleanups, trigger: scope.querySelector("button") };
}

test("a dropdown opens from its own trigger and restores focus within the same shadow root", () => {
    document.body.innerHTML = '<button commandfor="dropdown-menu-1">Other</button>';
    const shadow = document.body
        .appendChild(document.createElement("div"))
        .attachShadow({ mode: "open" });
    const { root, trigger, item, hide } = setup("dropdown-menu", shadow);
    root.showPopover = vi.fn();
    const arrow = () =>
        new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true });
    document.querySelector("button").dispatchEvent(arrow());
    expect(root.showPopover).not.toHaveBeenCalled();
    trigger.dispatchEvent(arrow());
    expect(root.showPopover).toHaveBeenCalledWith({ source: trigger });
    root.dispatchEvent(Object.assign(new Event("toggle"), { newState: "open" }));
    expect(shadow.activeElement).toBe(item("Export"));
    item("Export").click();
    expect(hide).toHaveBeenCalledTimes(1);
    expect(shadow.activeElement).toBe(trigger);
});

test("cancelled or composing keys neither open nor dismiss a dropdown", () => {
    const { root, trigger, item, hide } = setup("dropdown-menu");
    root.showPopover = vi.fn();
    root.matches = () => true;
    for (const init of [{ isComposing: true }, { keyCode: 229 }, { altKey: true }, {}]) {
        for (const key of ["ArrowUp", "Escape", "Tab"]) {
            const event = new KeyboardEvent("keydown", {
                key,
                bubbles: true,
                cancelable: true,
                ...init,
            });
            const cancelled = !Object.keys(init).length;
            if (cancelled) event.preventDefault();
            (key === "ArrowUp" ? trigger : item("Print")).dispatchEvent(event);
            expect(event.defaultPrevented).toBe(cancelled);
        }
    }
    expect(root.showPopover).not.toHaveBeenCalled();
    expect(hide).not.toHaveBeenCalled();
});

for (const slug of ["dropdown-menu", "context-menu"]) {
    describe(`${slug}: choosing an item`, () => {
        test("Escape closes only the submenu, a cancelled leaf stays open and a choice dismisses both", () => {
            const { root, item, hide, trigger } = setup(slug);
            const opener = item("Export");
            opener.setAttribute("aria-controls", "formats");
            opener.setAttribute("aria-expanded", "false");
            root.insertAdjacentHTML(
                "beforeend",
                '<div role="menu" id="formats" hidden><button role="menuitem">CSV</button></div>',
            );
            const leaf = item("CSV");
            const matches = root.matches.bind(root);
            root.matches = (selector) => selector === ":popover-open" || matches(selector);
            opener.focus();
            opener.click();
            leaf.focus();
            leaf.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
            );
            expect(hide).not.toHaveBeenCalled();
            expect(document.activeElement).toBe(opener);
            opener.click();
            leaf.focus();
            leaf.addEventListener("click", (event) => event.preventDefault(), { once: true });
            leaf.click();
            expect(hide).not.toHaveBeenCalled();
            expect(opener.getAttribute("aria-expanded")).toBe("true");
            expect(document.activeElement).toBe(leaf);
            leaf.click();
            expect(hide).toHaveBeenCalledTimes(1);
            expect(opener.getAttribute("aria-expanded")).toBe("false");
            expect(document.activeElement).toBe(trigger);
        });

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

        test("a cancelled selection keeps the popup open and focus on the item", () => {
            const { item, hide } = setup(slug);
            item("Print").focus();
            item("Print").addEventListener("click", (event) => event.preventDefault());
            item("Print").click();
            expect(hide).not.toHaveBeenCalled();
            expect(document.activeElement).toBe(item("Print"));
        });

        test("a disabled item's action never runs from the keyboard (tasks.md P87-T16)", () => {
            const { item, spies, hide } = setup(slug);
            item("Print").setAttribute("aria-disabled", "true");
            item("Print").focus();
            for (const key of ["Enter", " "])
                item("Print").dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
            expect(spies.Print).not.toHaveBeenCalled();
            expect(hide).not.toHaveBeenCalled();
        });

        test("Tab closes the menu, focuses the trigger and is not prevented, so it goes on from there", () => {
            const { root, item, hide, trigger } = setup(slug);
            root.matches = () => true; // jsdom knows no :popover-open
            item("Print").focus();
            const tab = new KeyboardEvent("keydown", {
                key: "Tab",
                bubbles: true,
                cancelable: true,
            });
            item("Print").dispatchEvent(tab);
            expect(tab.defaultPrevented).toBe(false);
            expect(hide).toHaveBeenCalledTimes(1);
            expect(document.activeElement).toBe(trigger);
        });

        test("the cleanup stops closing it", () => {
            const { item, hide, cleanups } = setup(slug);
            for (const c of cleanups) c();
            item("Print").click();
            expect(hide).not.toHaveBeenCalled();
        });
    });
}
