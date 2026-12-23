// Behaviour tests for src/LilyBlazorHeadless/Components/Field.razor.js and wwwroot/form-reset.js (tasks.md P96-T45,
// P96-T46): bUnit renders the markup but runs no script, so the browser half is tested here.
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/field-link.test.mjs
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
for (const k of ["window", "document", "HTMLElement", "Node", "MutationObserver", "Event"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/Field.razor.js");
const { attachFormReset } = await import("../../src/LilyBlazorHeadless/wwwroot/form-reset.js");

test("Field puts its ids first on the control, keeps the consumer's, and takes back only its own", () => {
    document.body.innerHTML = `<div class="field"><label for="medicine">Medicine</label>
        <p id="medicine-desc">As on the label</p>
        <input id="medicine" aria-describedby="counter">
        <p id="medicine-error">Choose a medicine</p></div>`;
    const root = document.querySelector(".field");
    const input = document.getElementById("medicine");
    const handle = attach(root);
    handle.set("medicine", "medicine-desc medicine-error", true);
    assert.equal(input.getAttribute("aria-describedby"), "medicine-desc medicine-error counter");
    assert.equal(input.getAttribute("aria-invalid"), "true");
    handle.set("medicine", "medicine-desc", false);
    assert.equal(input.getAttribute("aria-describedby"), "medicine-desc counter");
    assert.equal(input.hasAttribute("aria-invalid"), false);
    handle.dispose();
});

test("a form reset calls the component back one tick later, and not when cancelled", async () => {
    document.body.innerHTML = `<form id="f"></form><button><input type="hidden" name="r" form="f"></button>`;
    const form = document.getElementById("f");
    const calls = [];
    const dotnet = { invokeMethodAsync: (name) => (calls.push(name), Promise.resolve()) };
    const handle = attachFormReset(document.querySelector("input"), dotnet, "OnFormReset");
    form.reset();
    assert.deepEqual(calls, []);
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.dispatchEvent(new Event("reset", { cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
    handle.dispose();
    form.reset();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["OnFormReset"]);
});

test("a cancelled reset cannot replace an accepted reset and the current form owns the callback", async () => {
    document.body.innerHTML =
        '<form id="a"></form><form id="b"></form><input type="hidden" form="a">';
    const [a, b] = document.forms;
    const field = document.querySelector("input");
    const calls = [];
    const handle = attachFormReset(
        field,
        {
            invokeMethodAsync(name) {
                calls.push(name);
            },
        },
        "reset",
    );
    const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
    a.reset();
    a.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    a.reset();
    await tick();
    assert.deepEqual(calls, ["reset"]);
    a.reset();
    field.setAttribute("form", "b");
    await tick();
    assert.deepEqual(calls, ["reset"]);
    b.reset();
    await tick();
    assert.deepEqual(calls, ["reset", "reset"]);
    b.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 2);
});

test("a switch sends its pending reset before the delegated click and stops on disposal", async () => {
    document.body.innerHTML =
        '<form><button type="button" role="switch"><input type="hidden" name="r"></button></form>';
    const form = document.querySelector("form");
    const button = form.querySelector("button");
    const calls = [];
    const handle = attachFormReset(
        form.querySelector("input"),
        {
            invokeMethodAsync(name) {
                calls.push(name);
            },
        },
        "reset",
    );
    form.addEventListener("click", () => calls.push("toggle"));
    form.reset();
    button.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    assert.deepEqual(calls, ["reset", "toggle"]);
    form.reset();
    handle.dispose();
    button.click();
    assert.deepEqual(calls, ["reset", "toggle", "toggle"]);
});
