// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { expect, it } from "vitest";
import { mount, tick } from "../test/mount.js";

const trigger = () => document.querySelector(".dropdown-menu-trigger");
const menu = () => document.querySelector(".dropdown-menu-popup");
const items = () => [...menu().querySelectorAll('[role^="menuitem"]')];
const press = async (target, key) => {
    target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    await tick();
    await tick();
};

async function setup(checked) {
    await mount("dropdown-menu");
    if (checked !== undefined) {
        items().forEach((item, i) => {
            item.setAttribute("role", "menuitemradio");
            item.setAttribute("aria-checked", String(i === checked));
        });
    }
}

it("ArrowDown opens on the checked item", async () => {
    await setup(1);
    await press(trigger(), "ArrowDown");
    expect(document.activeElement).toBe(items()[1]);
});

it("ArrowUp opens on the last item", async () => {
    await setup();
    await press(trigger(), "ArrowUp");
    expect(document.activeElement).toBe(items()[items().length - 1]);
});

it("Enter opens on the first item when none is checked", async () => {
    await setup();
    await press(trigger(), "Enter");
    trigger().dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 }),
    );
    await tick();
    await tick();
    expect(document.activeElement).toBe(items()[0]);
});

it("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    await setup();
    trigger().dispatchEvent(
        new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
    );
    await tick();
    await tick();
    expect(document.activeElement).toBe(menu());
    await press(menu(), "ArrowDown");
    expect(document.activeElement).toBe(items()[0]);
});
