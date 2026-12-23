// Behaviour tests for src/LilyBlazorHeadless/Components/TransferList.razor.js
// (mirrors the Svelte TransferList.test.ts focus-after-a-move cases, tasks.md P75-T6).
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/transfer-list.test.mjs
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
for (const k of ["window", "document", "HTMLElement", "Node", "MouseEvent"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/TransferList.razor.js");

function mount() {
    document.body.innerHTML =
        '<div class="transfer-list" role="group" aria-label="Roles">' +
        '<section class="transfer-list-source" aria-label="Available"><ul role="listbox" tabindex="0" aria-label="Available"></ul></section>' +
        '<div class="transfer-list-actions"><button type="button" data-transfer-to="target">Add</button></div>' +
        '<section class="transfer-list-target" aria-label="Selected"><ul role="listbox" tabindex="0" aria-label="Selected"></ul></section>' +
        "</div>";
    const root = document.querySelector(".transfer-list");
    const handle = attach(root);
    return {
        handle,
        button: root.querySelector("[data-transfer-to]"),
        target: root.querySelector('.transfer-list-target [role="listbox"]'),
    };
}
const later = () => new Promise((r) => setTimeout(r, 5));

test("focus stays on the move button while it still has work", async () => {
    const { handle, button } = mount();
    button.focus();
    button.click();
    await later();
    assert.equal(document.activeElement, button);
    handle.dispose();
});

test("focus follows the items when the move leaves the button disabled", async () => {
    const { handle, button, target } = mount();
    button.addEventListener("click", () => (button.disabled = true));
    button.focus();
    button.click();
    await later();
    assert.equal(document.activeElement, target);
    handle.dispose();
});

test("a move button removed during its click still sends focus to the destination", async () => {
    const { handle, button, target } = mount();
    const icon = button.appendChild(document.createElement("span"));
    button.addEventListener("click", () => button.remove());
    button.focus();
    icon.click();
    await later();
    assert.equal(document.activeElement, target);
    handle.dispose();
});

test("a move leaves focus on an outside control chosen by the app", async () => {
    const { handle, button } = mount();
    const outside = document.body.appendChild(document.createElement("button"));
    try {
        button.focus();
        button.addEventListener("click", () => {
            button.disabled = true;
            outside.focus();
        });
        button.click();
        await later();
        assert.equal(document.activeElement, outside);
    } finally {
        outside.remove();
    }
    handle.dispose();
});

test("disposing a transfer list cancels its pending focus change", async () => {
    const { handle, button, target } = mount();
    button.focus();
    button.click();
    button.disabled = true;
    handle.dispose();
    await later();
    assert.notEqual(document.activeElement, target);
});
