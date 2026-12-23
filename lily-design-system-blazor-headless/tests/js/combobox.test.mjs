// Behaviour tests for src/LilyBlazorHeadless/Components/Combobox.razor.js, generated from shared/combobox-client.js
// (tasks.md P76-T4). Under Blazor Server a report to C# is handled a round trip later, so a key shows or hides the list
// in the browser at once and C# pushes nothing back for it; sync() carries only a change the page made itself.
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/combobox.test.mjs
// Needs the `jsdom` package (resolved normally, or via the JSDOM_PATH env var).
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
for (const k of ["window", "document", "HTMLElement", "Node", "KeyboardEvent"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attachDotNet } = await import("../../src/LilyBlazorHeadless/Components/Combobox.razor.js");

function mount() {
    document.body.innerHTML = `<input role="combobox" aria-expanded="false" aria-controls="list">
        <div role="listbox" id="list" hidden>
            <div role="option">Riverside Health Centre</div>
            <div role="option">Hillview Surgery</div>
        </div>`;
    const input = document.querySelector("input");
    const list = document.getElementById("list");
    const calls = [];
    const dotnet = {
        invokeMethodAsync: (name, ...args) => (calls.push([name, ...args]), Promise.resolve()),
    };
    const handle = attachDotNet(input, list, dotnet);
    const key = (k) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }),
        );
    return { input, list, calls, handle, key };
}

test("a key shows the list at once and then reports to C#", () => {
    const { input, list, calls, handle, key } = mount();
    key("ArrowDown");
    assert.equal(list.hidden, false);
    assert.equal(input.getAttribute("aria-expanded"), "true");
    assert.deepEqual(calls, [["OnComboboxOpen", true]]);
    handle.dispose();
});

test("Escape, then two arrows before C# answers, keep the second option", () => {
    const { input, list, calls, handle, key } = mount();
    key("ArrowDown");
    key("Escape");
    assert.equal(list.hidden, true);
    key("ArrowDown");
    key("ArrowDown");
    assert.equal(list.hidden, false);
    const active = document.getElementById(input.getAttribute("aria-activedescendant"));
    assert.equal(active.textContent, "Hillview Surgery");
    key("Enter");
    assert.deepEqual(calls.at(-2), ["OnComboboxChoose", "Hillview Surgery"]);
    handle.dispose();
});

test("sync carries a change the page made, and a close drops the highlight", () => {
    const { input, handle, key } = mount();
    key("ArrowDown");
    assert.ok(input.getAttribute("aria-activedescendant"));
    handle.sync(false);
    assert.equal(input.getAttribute("aria-expanded"), "false");
    assert.equal(input.hasAttribute("aria-activedescendant"), false);
    handle.sync(true);
    assert.equal(input.getAttribute("aria-expanded"), "true");
    handle.dispose();
});

test("new text or a keyboard selection supersedes a pending Blazor reset", async () => {
    const { attachFormReset } = await import("../../src/LilyBlazorHeadless/wwwroot/form-reset.js");
    const { input, list, calls, handle, key } = mount();
    const form = document.createElement("form");
    const field = document.createElement("input");
    field.type = "hidden";
    document.body.append(form);
    form.append(input, field, list);
    const reset = attachFormReset(
        field,
        {
            invokeMethodAsync(name) {
                calls.push([name]);
            },
        },
        "reset",
    );
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    form.reset();
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
    await tick();
    assert.equal(
        calls.some(([name]) => name === "reset"),
        false,
    );
    form.reset();
    key("ArrowDown");
    key("Enter");
    await tick();
    assert.ok(calls.some(([name]) => name === "OnComboboxChoose"));
    assert.equal(
        calls.some(([name]) => name === "reset"),
        false,
    );
    form.reset();
    await tick();
    assert.deepEqual(calls.at(-1), ["reset"]);
    reset.dispose();
    handle.dispose();
});
