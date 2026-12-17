// The page behind a modal opened without showModal() (tasks.md P96-T31, ported from the Svelte catalog's
// Dialog/modal-focus.test.ts) through Drawer.razor.js, which every Blazor modal opens through: every element beside the
// path from <body> to an open modal is inert and aria-hidden="true"; each element's own values come back only after the
// last fallback modal closes, in any order. jsdom has no showModal, so open() takes the fallback.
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

// The page: one element with no values of its own, one with aria-hidden="false" and one already inert, then two
// dialogs.
function page() {
    document.body.innerHTML =
        '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>' +
        '<dialog id="lower"><button>Lower</button></dialog><dialog id="upper"><button>Upper</button></dialog>';
    return {
        els: [...document.body.children].slice(0, 3),
        lower: document.querySelector("#lower"),
        upper: document.querySelector("#upper"),
    };
}
const state = (els) => els.map((el) => [el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);
const own = [
    [false, null],
    [false, "false"],
    [true, null],
];
const hidden = [
    [true, "true"],
    [true, "true"],
    [true, "true"],
];

test("the page is inert and aria-hidden while the modal is open, and gets its own values back", () => {
    const { els, lower, upper } = page();
    const handle = open(lower);
    assert.deepEqual(state(els), hidden);
    assert.equal(upper.getAttribute("aria-hidden"), "true");
    assert.equal(lower.hasAttribute("inert"), false);
    assert.equal(lower.hasAttribute("aria-hidden"), false);
    handle.close();
    assert.deepEqual(state(els), own);
    assert.equal(upper.hasAttribute("aria-hidden"), false);
});

test("out of order: the lower modal removed first leaves the page hidden; the last close restores it", () => {
    const { els, lower, upper } = page();
    const a = open(lower);
    const b = open(upper);
    assert.deepEqual(state(els), hidden);
    // The stack's own inert guards the lower modal; the page's aria-hidden is not put on it.
    assert.equal(lower.hasAttribute("inert"), true);
    assert.equal(lower.hasAttribute("aria-hidden"), false);
    lower.remove();
    a.close();
    assert.deepEqual(state(els), hidden);
    assert.equal(upper.hasAttribute("inert"), false);
    b.close();
    assert.deepEqual(state(els), own);
});

test("out of order with both still in the page: the lower closed first is hidden behind the upper", () => {
    const { els, lower, upper } = page();
    const a = open(lower);
    const b = open(upper);
    a.close();
    assert.deepEqual(state(els), hidden);
    assert.equal(lower.hasAttribute("inert"), true);
    assert.equal(lower.getAttribute("aria-hidden"), "true");
    b.close();
    assert.deepEqual(state(els), own);
    assert.equal(lower.hasAttribute("inert"), false);
    assert.equal(lower.hasAttribute("aria-hidden"), false);
});

test("in order: closing the upper keeps the page hidden behind the lower", () => {
    const { els, lower, upper } = page();
    const a = open(lower);
    const b = open(upper);
    b.close();
    assert.deepEqual(state(els), hidden);
    a.close();
    assert.deepEqual(state(els), own);
});

test("the path to a modal nested in the page stays open; its siblings at every level are hidden", () => {
    document.body.innerHTML =
        '<header></header><div id="app"><p>Text</p><section id="host"><dialog><button>OK</button></dialog></section></div>';
    const handle = open(document.querySelector("dialog"));
    const at = (selector) => document.querySelector(selector).getAttribute("aria-hidden");
    assert.deepEqual(
        [at("header"), at("p"), at("#app"), at("#host")],
        ["true", "true", null, null],
    );
    handle.close();
    assert.deepEqual([at("header"), at("p")], [null, null]);
});

test("a native modal leaves the page to the browser", () => {
    const { els, lower } = page();
    lower.showModal = function () {
        this.setAttribute("open", "");
    };
    const handle = open(lower);
    assert.deepEqual(state(els), own);
    handle.close();
});

test("a non-modal dialog leaves the page alone", () => {
    const { els, lower } = page();
    const handle = open(lower, false);
    assert.deepEqual(state(els), own);
    handle.close();
    assert.deepEqual(state(els), own);
});
