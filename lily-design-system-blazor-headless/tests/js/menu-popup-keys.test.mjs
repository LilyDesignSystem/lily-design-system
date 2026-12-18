// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in Menu.razor.js (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");
const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
for (const k of ["window", "document", "HTMLElement", "Node", "MouseEvent", "KeyboardEvent"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/Popover.razor.js");
const dotnet = { invokeMethodAsync: () => Promise.resolve() };
const items = `<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Share</div>`;

const press = (key) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement.textContent;

// DropdownMenu is the menu; SplitButton and ActionGroup wrap the consumer's menu, or bare items, in a popup with no role.
for (const [name, attributes, inner] of [
    ["DropdownMenu", 'role="menu"', items],
    ["SplitButton with a menu", "", `<div role="menu">${items}</div>`],
    ["SplitButton with bare items", "", items],
]) {
    test(`${name}: a disabled item is skipped and never runs, a letter finds one, Tab closes`, () => {
        document.body.innerHTML = `<button id="t">More</button><div id="m" ${attributes} tabindex="-1" hidden>${inner}</div>`;
        const trigger = document.getElementById("t");
        const menu = document.getElementById("m");
        const handle = attach(menu, dotnet, false, trigger, { menu: true });
        trigger.click();
        assert.equal(focused(), "Edit");
        press("ArrowDown");
        assert.equal(focused(), "Share");
        press("e");
        assert.equal(focused(), "Edit");

        let ran = 0;
        const disabled = menu.querySelector("[aria-disabled]");
        disabled.addEventListener("click", () => ran++);
        disabled.focus();
        assert.equal(press("Enter").defaultPrevented, true);
        assert.equal(press(" ").defaultPrevented, true);
        assert.equal(ran, 0);
        assert.equal(menu.hidden, false);

        assert.equal(press("Tab").defaultPrevented, false);
        assert.equal(menu.hidden, true);
        assert.equal(document.activeElement, trigger);
        handle.dispose();
    });
}
