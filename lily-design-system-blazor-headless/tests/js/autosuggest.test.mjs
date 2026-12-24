// Behaviour tests for src/LilyBlazorHeadless/Components/Autosuggest.razor.js
// (the default actions the C# key handler cannot cancel).
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/autosuggest.test.mjs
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
const { importComponent } = await import("./import-component.mjs");
const { attach } = await importComponent("Autosuggest");

function mount(expanded) {
    document.body.innerHTML = `<input role="combobox" aria-expanded="${expanded}">`;
    const input = document.querySelector("input");
    if (expanded === "true") input.setAttribute("aria-activedescendant", "row");
    return { input, handle: attach(input) };
}
const press = (el, key) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    el.dispatchEvent(event);
    return event.defaultPrevented;
};

test("ArrowDown and ArrowUp are always cancelled", () => {
    const { input, handle } = mount("false");
    assert.equal(press(input, "ArrowDown"), true);
    assert.equal(press(input, "ArrowUp"), true);
    handle.dispose();
});

test("Home, End, Enter and Escape are cancelled only while the list is open", () => {
    const closed = mount("false");
    for (const key of ["Home", "End", "Enter", "Escape"])
        assert.equal(press(closed.input, key), false, key);
    closed.handle.dispose();
    const open = mount("true");
    for (const key of ["Home", "End", "Enter", "Escape"])
        assert.equal(press(open.input, key), true, key);
    open.handle.dispose();
});

test("typing is never cancelled, and dispose detaches", () => {
    const { input, handle } = mount("true");
    assert.equal(press(input, "a"), false);
    handle.dispose();
    assert.equal(press(input, "ArrowDown"), false);
});

test("IME candidate keys keep their default action when the list is open", () => {
    const { input, handle } = mount("true");
    for (const init of [{ isComposing: true }, { keyCode: 229 }]) {
        for (const key of ["ArrowDown", "Enter", "Escape"]) {
            const event = new KeyboardEvent("keydown", {
                key,
                bubbles: true,
                cancelable: true,
                ...init,
            });
            assert.equal(input.dispatchEvent(event), true);
        }
    }
    handle.dispose();
});

test("legacy IME list keys bypass Blazor's delegated handler only while attached", () => {
    const { input, handle } = mount("true");
    const received = [];
    const onKey = (event) => received.push(event.key);
    document.addEventListener("keydown", onKey);
    const send = (key) =>
        input.dispatchEvent(new KeyboardEvent("keydown", { key, keyCode: 229, bubbles: true }));
    try {
        send("Enter");
        send("a");
        assert.deepEqual(received, ["a"]);
        handle.dispose();
        send("Enter");
        assert.deepEqual(received, ["a", "Enter"]);
    } finally {
        document.removeEventListener("keydown", onKey);
    }
});

test("reset reaches the binding before delegated keys, never after a newer edit or disposal", async () => {
    document.body.innerHTML =
        '<form id="a"></form><form id="b"></form><input form="a" role="combobox" aria-expanded="true" aria-activedescendant="row">';
    const [a, b] = document.forms;
    const input = document.querySelector("input");
    const calls = [];
    const dotnet = { invokeMethodAsync: (name, value) => calls.push([name, value]) };
    const handle = attach(input, dotnet, "initial");
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    input.value = "old";
    document.addEventListener("keydown", (event) => calls.push(event.key), { once: true });
    a.reset();
    assert.equal(press(input, "Enter"), false);
    assert.deepEqual(calls, [["OnFormReset", "initial"], "Enter"]);
    await tick();
    assert.equal(calls.length, 2);
    input.value = "keep";
    a.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    a.reset();
    await tick();
    assert.equal(input.value, "keep");
    input.setAttribute("form", "b");
    a.reset();
    await tick();
    assert.equal(calls.length, 2);
    b.reset();
    input.value = "fresh";
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await tick();
    assert.equal(calls.length, 2);
    b.reset();
    await tick();
    assert.deepEqual(calls[2], ["OnFormReset", "initial"]);
    b.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 3);
});

test("an unhighlighted Enter submits normally and a newer option click wins over a reset", async () => {
    document.body.innerHTML =
        '<form><input aria-expanded="true"><ul><li role="option">New</li></ul></form>';
    const input = document.querySelector("input");
    const list = document.querySelector("ul");
    const calls = [];
    const handle = attach(
        input,
        { invokeMethodAsync: (name) => calls.push(name) },
        "initial",
        list,
    );
    assert.equal(press(input, "Enter"), false);
    input.form.reset();
    list.firstElementChild.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, []);
    handle.dispose();
});
