// DropdownMenu's opening focus policy through Popover.razor.js (tasks.md P85-T8, findings 26 and 32): Enter, Space and
// ArrowDown on the trigger open on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the
// menu. Other menus (no openFocus option) still open on the first item.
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

const dotnet = {
    calls: [],
    invokeMethodAsync(name, value) {
        this.calls.push([name, value]);
        return Promise.resolve();
    },
};
const radios =
    '<div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div>';
const plain =
    '<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div>';

// jsdom has no Popover API, so the menu takes the hidden fallback, as in an older browser.
function setup(items, options = { menu: true, openFocus: true }) {
    document.body.innerHTML = `<button id="t">Language</button><div id="m" role="menu" tabindex="-1" hidden>${items}</div>`;
    const trigger = document.getElementById("t");
    const menu = document.getElementById("m");
    const handle = attach(menu, dotnet, false, trigger, options);
    return { trigger, menu, handle };
}
const key = (el, k) =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
const click = (el, detail) =>
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail }));

test("ArrowDown opens on the checked item", () => {
    const { trigger, menu, handle } = setup(radios);
    key(trigger, "ArrowDown");
    assert.equal(menu.hidden, false);
    assert.equal(document.activeElement.textContent, "Cymraeg");
    handle.dispose();
});

test("ArrowUp opens on the last item", () => {
    const { trigger, handle } = setup(radios);
    key(trigger, "ArrowUp");
    assert.equal(document.activeElement.textContent, "Français");
    handle.dispose();
});

test("a consumed or composing trigger arrow does not open or notify Blazor", () => {
    const { trigger, menu, handle } = setup(plain);
    const before = dotnet.calls.length;
    for (const init of [{ keyCode: 229 }, { isComposing: true }, {}]) {
        const event = new KeyboardEvent("keydown", {
            key: "ArrowUp",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        if (!Object.keys(init).length) event.preventDefault();
        trigger.dispatchEvent(event);
        assert.equal(menu.hidden, true);
    }
    assert.equal(dotnet.calls.length, before);
    handle.dispose();
});

test("cancelled choices and submenu triggers stay open, a choice returns shadow focus to the trigger", () => {
    const { trigger, menu, handle } = setup(plain);
    const shadow = document.body
        .appendChild(document.createElement("div"))
        .attachShadow({ mode: "open" });
    shadow.append(trigger, menu);
    key(trigger, "ArrowDown");
    const item = menu.firstElementChild;
    assert.equal(shadow.activeElement, item);
    item.addEventListener("click", (event) => event.preventDefault(), { once: true });
    item.click();
    assert.equal(menu.hidden, false);
    item.setAttribute("aria-controls", "more");
    item.click();
    assert.equal(menu.hidden, false);
    item.removeAttribute("aria-controls");
    item.click();
    assert.equal(menu.hidden, true);
    assert.equal(shadow.activeElement, trigger);
    handle.dispose();
});

test("Enter opens on the first item when none is checked", () => {
    const { trigger, handle } = setup(plain);
    key(trigger, "Enter");
    click(trigger, 0);
    assert.equal(document.activeElement.textContent, "Edit");
    handle.dispose();
});

test("a pointer opening focuses the menu", () => {
    const { trigger, menu, handle } = setup(plain);
    click(trigger, 1);
    assert.equal(document.activeElement, menu);
    key(menu, "ArrowDown");
    assert.equal(document.activeElement.textContent, "Edit");
    handle.dispose();
});

test("without openFocus a pointer opening still focuses the first item (other menus)", () => {
    const { trigger, handle } = setup(plain, { menu: true });
    click(trigger, 1);
    assert.equal(document.activeElement.textContent, "Edit");
    key(trigger, "ArrowUp");
    handle.dispose();
});

// With the Popover API the browser closes the menu on Escape but, in WebKit, gives focus to nothing; the module closes it
// and focuses the trigger itself (tasks.md P96-T35). jsdom has no Popover API, so the menu gets a stand-in.
test("Escape with the Popover API closes the menu and focuses the trigger", () => {
    document.body.innerHTML = `<button id="t">Language</button><div id="m" role="menu" tabindex="-1">${plain}</div>`;
    // No popover attribute: jsdom knows it and treats a popover it never showed as unrendered, so nothing in it could
    // take focus. The stand-in methods below are what the module tests for.
    const trigger = document.getElementById("t");
    const menu = document.getElementById("m");
    let shown = false;
    menu.showPopover = () => {
        shown = true;
    };
    menu.hidePopover = () => {
        shown = false;
    };
    const matches = menu.matches.bind(menu);
    menu.matches = (selector) => (selector === ":popover-open" ? shown : matches(selector));
    const handle = attach(menu, dotnet, true, trigger, { menu: true, openFocus: true });
    assert.equal(shown, true);
    const item = menu.querySelector("[role='menuitem']");
    item.focus();
    const event = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    item.dispatchEvent(event);
    assert.equal(shown, false);
    assert.equal(event.defaultPrevented, true);
    assert.equal(document.activeElement, trigger);
    handle.dispose();
});

test("initialFocus first opens on the first item, not the checked one, and can change", () => {
    const options = { menu: true, openFocus: true, initialFocus: "first" };
    const { trigger, menu, handle } = setup(radios, options);
    key(trigger, "ArrowDown");
    assert.equal(document.activeElement.textContent, "English");
    key(menu, "Escape");
    handle.setInitialFocus("checked");
    key(trigger, "ArrowDown");
    assert.equal(document.activeElement.textContent, "Cymraeg");
    handle.dispose();
});

test("with the Popover API, ArrowDown passes the trigger as the source, for anchor positioning", () => {
    const { trigger, menu, handle } = setup(plain);
    const calls = [];
    menu.matches = () => false;
    menu.showPopover = (shown) => calls.push(shown);
    menu.hidePopover = () => {};
    key(trigger, "ArrowDown");
    assert.deepEqual(calls, [{ source: trigger }]);
    handle.dispose();
});

// With every item disabled the menu takes focus, so it is heard and Escape reaches it (tasks.md P85-T17).
test("a menu without openFocus focuses itself when no item can be used", () => {
    document.body.innerHTML =
        '<div id="m" role="menu" tabindex="-1"><div role="menuitem" tabindex="-1" aria-disabled="true">No</div></div>';
    const menu = document.getElementById("m");
    const handle = attach(menu, dotnet, false, undefined, { menu: true, contextMenu: true });
    handle.set(true);
    assert.equal(document.activeElement, menu);
    handle.dispose();
});
