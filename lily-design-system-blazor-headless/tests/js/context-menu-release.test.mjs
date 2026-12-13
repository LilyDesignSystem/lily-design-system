// ContextMenu through Popover.razor.js (options.contextMenu): a right-click's own release does not close the menu it
// opened (tasks.md P75-T1). macOS fires contextmenu on the press, and in Firefox and WebKit the same click's pointerup
// light-dismissed the menu. jsdom has no Popover API or light dismiss, so the API is stubbed and the toggle events a
// browser fires are dispatched by hand.
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/context-menu-release.test.mjs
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
for (const k of ["window", "document", "HTMLElement", "Node", "Event"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/Popover.razor.js");

function toggle(node, newState) {
    node.dispatchEvent(Object.assign(new Event("toggle"), { newState }));
}

function mount(options) {
    document.body.innerHTML =
        '<div popover="auto" role="menu"><div role="menuitem" tabindex="-1">Open</div></div>';
    const node = document.querySelector("[role='menu']");
    node.showPopover = () => {};
    node.hidePopover = () => {};
    const calls = [];
    const dotnet = {
        invokeMethodAsync: (name, value) => (calls.push([name, value]), Promise.resolve()),
    };
    const handle = attach(node, dotnet, false, null, options);
    toggle(node, "open");
    return { node, calls, handle };
}

const reported = (calls) => calls.map(([, value]) => value);

test("a close straight after the opening press's release is undone", () => {
    const { node, calls } = mount({ menu: true, contextMenu: true });
    document.dispatchEvent(new Event("pointerup"));
    toggle(node, "closed");
    assert.deepEqual(reported(calls), [true]);
});

test("after a new press, a close stands", () => {
    const { node, calls } = mount({ menu: true, contextMenu: true });
    document.dispatchEvent(new Event("pointerdown"));
    document.dispatchEvent(new Event("pointerup"));
    toggle(node, "closed");
    assert.deepEqual(reported(calls), [true, false]);
});

test("only the context menu watches: a dropdown menu's close stands", () => {
    const { node, calls } = mount({ menu: true });
    document.dispatchEvent(new Event("pointerup"));
    toggle(node, "closed");
    assert.deepEqual(reported(calls), [true, false]);
});

test("disposing stops the watch", () => {
    const { node, calls, handle } = mount({ menu: true, contextMenu: true });
    handle.dispose();
    document.dispatchEvent(new Event("pointerup"));
    toggle(node, "closed");
    assert.deepEqual(reported(calls), [true]);
});
