// Focus return in Drawer.razor.js, which every modal overlay opens through (tasks.md P85-T20, from the Roadmaps
// integration): closing a dialog beneath another one leaves focus in the dialog on top; alone, focus goes back.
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
const { open } = await import("../../src/LilyBlazorHeadless/Components/Drawer.razor.js");

function setup() {
    document.body.innerHTML = `<button id="opener">Open</button><dialog id="lower"><button>Save</button></dialog><dialog id="top"><button>Retry</button></dialog>`;
    const opener = document.querySelector("#opener");
    opener.focus();
    return {
        opener,
        lower: document.querySelector("#lower"),
        top: document.querySelector("#top"),
    };
}

test("closing a dialog beneath leaves focus in the dialog on top", () => {
    const { lower, top } = setup();
    const lowerHandle = open(lower, false);
    open(top, false);
    const retry = top.querySelector("button");
    retry.focus();
    lowerHandle.close();
    assert.equal(document.activeElement, retry);
});

test("a dialog closed with focus inside returns it to the opener", () => {
    const { opener, lower } = setup();
    const handle = open(lower, false);
    assert.ok(lower.contains(document.activeElement));
    handle.close();
    assert.equal(document.activeElement, opener);
});

test("a dialog already removed (focus lost to the page) returns it to the opener", () => {
    const { opener, lower } = setup();
    const handle = open(lower, false);
    lower.remove();
    handle.close();
    assert.equal(document.activeElement, opener);
});

for (const formFirst of [true, false])
    test(`a confirmation and the form beneath it closed at once return focus to what opened the form (form first: ${formFirst}; P85-T34)`, () => {
        const { opener, lower, top } = setup();
        const form = open(lower, false);
        lower.querySelector("button").focus();
        const question = open(top, false);
        top.querySelector("button").focus();
        for (const handle of formFirst ? [form, question] : [question, form]) handle.close();
        assert.equal(document.activeElement, opener);
    });

test("two dialogs each opened from inside the other, both closed, leave focus alone", () => {
    const { lower, top } = setup();
    const first = open(lower, false);
    const second = open(top, false);
    first.close();
    const again = open(lower, false);
    second.close();
    again.close();
    // jsdom leaves focus on the closed dialog's button, where a browser gives it to the page; nothing moves it on.
    assert.equal(document.activeElement, lower.querySelector("button"));
});
