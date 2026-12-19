// Where focus goes and closing by the backdrop in Drawer.razor.js (tasks.md P85-T16), the rules of shared/dialog-options.ts.
// jsdom has no layout, so the dialog's box is given here.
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
for (const k of ["window", "document", "HTMLElement", "Node", "Event", "MouseEvent"]) {
    globalThis[k] = k === "window" ? dom.window : dom.window[k];
}
const { open } = await import("../../src/LilyBlazorHeadless/Components/Drawer.razor.js");

function setup() {
    document.body.innerHTML = `<button id="opener">Open</button><button id="other">Other</button><dialog><button id="delete">Delete</button><button id="cancel">Cancel</button></dialog>`;
    const $ = (id) => document.getElementById(id);
    const dialog = document.querySelector("dialog");
    dialog.getBoundingClientRect = () => ({ left: 10, top: 10, right: 110, bottom: 110 });
    $("opener").focus();
    let cancels = 0;
    dialog.addEventListener("cancel", () => cancels++);
    const fire = (type, [clientX, clientY], target) =>
        target.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY }));
    const click = (from, to, target = dialog) => {
        fire("pointerdown", from, target);
        fire("click", to, target);
    };
    return { $, dialog, click, cancels: () => cancels };
}

const inside = [50, 50];
const outside = [5, 50];

test("initialFocus takes focus on opening; one outside the dialog is ignored", () => {
    const first = setup();
    open(first.dialog, false, first.$("cancel"));
    assert.equal(document.activeElement, first.$("cancel"));
    const second = setup();
    open(second.dialog, false, second.$("other"));
    assert.equal(document.activeElement, second.$("delete"));
});

test("returnFocus takes focus on closing; once it is gone, the opener does", () => {
    const first = setup();
    open(first.dialog, false, null, first.$("other")).close();
    assert.equal(document.activeElement, first.$("other"));
    const second = setup();
    const handle = open(second.dialog, false, null, second.$("other"));
    second.$("other").remove();
    handle.close();
    assert.equal(document.activeElement, second.$("opener"));
});

test("close takes a returnFocus chosen while the dialog was open", () => {
    const { $, dialog } = setup();
    open(dialog, false).close($("other"));
    assert.equal(document.activeElement, $("other"));
});

test("a click on the backdrop asks to close with a cancel event", () => {
    const { dialog, click, cancels } = setup();
    const handle = open(dialog, false, null, null, true);
    for (const point of [outside, [150, 50], [50, 5], [50, 150]]) click(point, point);
    assert.equal(cancels(), 4);
    handle.close();
    click(outside, outside);
    assert.equal(cancels(), 4);
});

test("a click inside, a drag across the edge either way, or a child outside the box does not", () => {
    const { $, dialog, click, cancels } = setup();
    open(dialog, false, null, null, true);
    click(inside, inside);
    click(inside, outside);
    click(outside, inside);
    click(outside, outside, $("cancel"));
    assert.equal(cancels(), 0);
});

test("the backdrop does nothing unless asked", () => {
    const { dialog, click, cancels } = setup();
    open(dialog, false);
    click(outside, outside);
    assert.equal(cancels(), 0);
});
