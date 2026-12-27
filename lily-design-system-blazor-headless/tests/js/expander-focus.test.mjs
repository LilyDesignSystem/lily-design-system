// Focus in Expander.razor.js (tasks.md P85-T7, finding 9, from the Roadmaps integration): a region removed with focus
// inside returns it to the trigger; focusOnOpen focuses the first control of a region that appears; attaching never
// moves focus.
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
for (const k of ["window", "document", "HTMLElement", "Node", "MutationObserver"]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/Expander.razor.js");

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
const regionHtml =
    '<div class="expander-content" role="region" aria-label="Details"><input aria-label="Name"><button>Done</button></div>';

function setup(expanded) {
    document.body.innerHTML = `<button id="outside">Elsewhere</button><div class="expander"><button>Details</button>${expanded ? regionHtml : ""}</div>`;
    const root = document.querySelector(".expander");
    return {
        root,
        trigger: root.querySelector("button"),
        outside: document.querySelector("#outside"),
    };
}

test("removing the region with focus inside returns focus to the trigger", async () => {
    const { root, trigger } = setup(true);
    const handle = attach(root, false);
    root.querySelector("input").focus();
    root.querySelector(".expander-content").remove();
    await tick();
    assert.equal(document.activeElement, trigger);
    handle.dispose();
});

test("with Region off the content has no role, and focus still returns to the trigger", async () => {
    const { root, trigger } = setup(true);
    root.querySelector(".expander-content").removeAttribute("role");
    const handle = attach(root, false);
    root.querySelector("input").focus();
    root.querySelector(".expander-content").remove();
    await tick();
    assert.equal(document.activeElement, trigger);
    handle.dispose();
});

test("removing the region with focus elsewhere leaves it there", async () => {
    const { root, outside } = setup(true);
    const handle = attach(root, false);
    outside.focus();
    root.querySelector(".expander-content").remove();
    await tick();
    assert.equal(document.activeElement, outside);
    handle.dispose();
});

test("focusOnOpen focuses the first control of a region that appears, never at attach", async () => {
    const { root, trigger } = setup(true);
    trigger.focus();
    const handle = attach(root, true);
    assert.equal(document.activeElement, trigger);
    root.querySelector(".expander-content").remove();
    await tick();
    root.insertAdjacentHTML("beforeend", regionHtml);
    await tick();
    assert.equal(document.activeElement, root.querySelector("input"));
    handle.dispose();
});

test("without focusOnOpen, or after set(false), a region that appears leaves focus alone", async () => {
    const { root, trigger } = setup(false);
    trigger.focus();
    const handle = attach(root, true);
    handle.set(false);
    root.insertAdjacentHTML("beforeend", regionHtml);
    await tick();
    assert.equal(document.activeElement, trigger);
    handle.dispose();
});
