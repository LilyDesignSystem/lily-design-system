import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { importComponent } from "./import-component.mjs";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

const { attach } = await importComponent("WheelPicker");

function mount(t) {
    const dom = new JSDOM(`<form id="a"></form><form id="b"></form>
        <div><div role="listbox"><div role="option">Jan</div><div role="option" aria-disabled="true">Feb</div></div>
        <input type="hidden" form="a"></div>`);
    t.after(() => dom.window.close());
    const { document, KeyboardEvent } = dom.window;
    const [first, second] = document.forms;
    const list = document.querySelector('[role="listbox"]');
    const input = document.querySelector("input");
    const calls = [];
    const handle = attach(
        list,
        {
            invokeMethodAsync(name) {
                calls.push(name);
                return Promise.resolve();
            },
        },
        { orientation: "vertical" },
    );
    calls.length = 0;
    document.addEventListener("keydown", () => calls.push("key"));
    const key = (init = {}) =>
        list.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "ArrowDown",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    return { first, second, list, input, calls, handle, key };
}
const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

test("a completed reset reaches .NET before a delegated arrow and never replays", async (t) => {
    const { first, key, calls, handle } = mount(t);
    first.reset();
    first.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    first.reset();
    assert.equal(key({ isComposing: true }), true);
    assert.equal(key({ keyCode: 229 }), true);
    assert.deepEqual(calls, []);
    assert.equal(key(), false);
    assert.deepEqual(calls, ["OnWheelReset", "key"]);
    await tick();
    assert.equal(calls.length, 2);
    handle.dispose();
});

test("a later enabled option supersedes reset and disabled options preserve it", async (t) => {
    const { first, list, calls, handle } = mount(t);
    first.reset();
    list.firstElementChild.click();
    await tick();
    assert.deepEqual(calls, []);
    first.reset();
    list.lastElementChild.click();
    await tick();
    assert.deepEqual(calls, ["OnWheelReset"]);
    handle.dispose();
});

test("reset follows the live owner, also without a hidden field, and stops on disposal", async (t) => {
    const { first, second, input, calls, handle } = mount(t);
    input.setAttribute("form", "b");
    first.reset();
    await tick();
    assert.deepEqual(calls, []);
    second.reset();
    await tick();
    assert.deepEqual(calls, ["OnWheelReset"]);
    input.remove();
    handle.set({ orientation: "vertical", form: "a" });
    first.reset();
    await tick();
    assert.equal(calls.length, 2);
    first.reset();
    handle.dispose();
    await tick();
    assert.equal(calls.length, 2);
});

test("a zoom gesture or cancelled wheel never reports a selection to .NET", async (t) => {
    const { list, calls, handle } = mount(t);
    const { WheelEvent } = list.ownerDocument.defaultView;
    const turn = async (ctrlKey) => {
        list.dispatchEvent(new WheelEvent("wheel", { ctrlKey, deltaY: 5, cancelable: true }));
        await new Promise((resolve) => setTimeout(resolve, 200));
    };
    await turn(true);
    list.addEventListener("wheel", (event) => event.preventDefault(), { once: true });
    await turn(false);
    assert.deepEqual(calls, []);
    await turn(false);
    assert.deepEqual(calls, ["OnWheelChoose"]);
    handle.dispose();
});
