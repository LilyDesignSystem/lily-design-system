// Behaviour tests for TabBar's keys: attach("tabs") in src/LilyBlazorHeadless/Components/ActionBar.razor.js, generated from
// shared/widget-keys.ts
// (mirrors the Svelte TabBar.test.ts key cases).
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/tab-bar.test.mjs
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
const { attach: attachKind } =
    await import("../../src/LilyBlazorHeadless/Components/ActionBar.razor.js");
const attach = (root) => attachKind("tabs", root);

function mount() {
    document.body.innerHTML = `<div class="tab-bar" role="tablist" aria-label="Sections"><button role="tab">One</button><button role="tab">Two</button><button role="tab">Three</button></div>`;
    const root = document.body.firstElementChild;
    return { root, handle: attach(root) };
}
const item = (text) =>
    [...document.body.querySelectorAll("*")].find((e) => e.firstChild?.nodeValue === text);
const focused = () => document.activeElement.firstChild?.nodeValue;
const press = (key) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement.dispatchEvent(event);
    return event.defaultPrevented;
};

test("ArrowRight moves focus to the next item and wraps from the last to the first", () => {
    const { handle } = mount();
    item("One").focus();
    const seen = [];
    for (let i = 0; i < 3; i++) {
        press("ArrowRight");
        seen.push(focused());
    }
    assert.deepEqual(seen, ["Two", "Three", "One"]);
    handle.dispose();
});

test("ArrowLeft moves focus to the previous item and wraps from the first to the last", () => {
    const { handle } = mount();
    item("One").focus();
    press("ArrowLeft");
    assert.equal(focused(), "Three");
    press("ArrowLeft");
    assert.equal(focused(), "Two");
    handle.dispose();
});

test("Home and End jump to the first and last item", () => {
    const { handle } = mount();
    item("Two").focus();
    press("End");
    assert.equal(focused(), "Three");
    press("Home");
    assert.equal(focused(), "One");
    handle.dispose();
});

test("cancels the keys it handles and leaves other keys alone", () => {
    const { handle } = mount();
    item("One").focus();
    assert.deepEqual(["ArrowRight", "Home", "End", "ArrowDown", "Tab", "Enter"].map(press), [
        true,
        true,
        true,
        false,
        false,
        false,
    ]);
    handle.dispose();
});

test("dispose removes the listener", () => {
    const { handle } = mount();
    handle.dispose();
    item("One").focus();
    assert.equal(press("ArrowRight"), false);
    assert.equal(focused(), "One");
});

// tasks.md P50-T25: the shared tabs keys.
function mountWith(attrs, disabledMiddle = false) {
    document.body.innerHTML = `<div class="tab-bar" role="tablist" aria-label="Sections" ${attrs}><button role="tab">One</button><button role="tab"${disabledMiddle ? " disabled" : ""}>Two</button><button role="tab">Three</button></div>`;
    return attach(document.body.firstElementChild);
}

test("a disabled tab is passed over", () => {
    const handle = mountWith("", true);
    item("One").focus();
    press("ArrowRight");
    assert.equal(focused(), "Three");
    handle.dispose();
});

test("right-to-left swaps the arrows", () => {
    const handle = mountWith('style="direction: rtl"');
    item("One").focus();
    press("ArrowLeft");
    assert.equal(focused(), "Two");
    press("ArrowRight");
    assert.equal(focused(), "One");
    handle.dispose();
});

test("a vertical tab bar moves on Up and Down, not Left and Right", () => {
    const handle = mountWith('aria-orientation="vertical"');
    item("One").focus();
    assert.equal(press("ArrowRight"), false);
    assert.equal(focused(), "One");
    press("ArrowDown");
    assert.equal(focused(), "Two");
    press("ArrowUp");
    assert.equal(focused(), "One");
    handle.dispose();
});
