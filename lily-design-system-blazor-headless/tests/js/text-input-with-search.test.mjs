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
const { document, KeyboardEvent } = dom.window;
const search = await import("../../src/LilyBlazorHeadless/Components/TextInputWithSearch.razor.js");

test("search validates before dispatch and leaves composing, disabled and cancelled Enter alone", () => {
    const group = document.createElement("fieldset");
    const input = group.appendChild(document.createElement("input"));
    const button = group.appendChild(document.createElement("button"));
    const searches = [];
    const handle = search.attach(
        input,
        { invokeMethodAsync: (...args) => searches.push(args) },
        button,
    );
    const enter = (init = {}) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", cancelable: true, ...init }),
        );
    let invalid = 0;
    input.addEventListener("invalid", () => invalid++);
    input.required = true;
    assert.equal(enter(), false);
    button.click();
    assert.equal(invalid, 2);
    input.value = "Terms";
    assert.equal(enter({ keyCode: 229 }), true);
    group.disabled = true;
    assert.equal(enter(), true);
    group.disabled = false;
    input.addEventListener("keydown", (e) => e.preventDefault(), { once: true, capture: true });
    enter();
    assert.deepEqual(searches, []);
    assert.equal(enter(), false);
    assert.deepEqual(searches, [["OnEnter", "Terms"]]);
    handle.dispose();
    assert.equal(enter(), true);
    input.value = "";
    button.click();
    assert.equal(invalid, 2);
});
