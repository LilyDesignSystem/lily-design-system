// Behaviour tests for SearchPicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-search-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../SearchPicker.razor.js");

beforeEach(() =>
    openPage(
        undefined,
        '<div id="root"><button id="trigger">Find</button><div id="panel"><input id="field"></div></div><button id="outside">Out</button>',
    ),
);

const at = (id) => document.getElementById(id);

test("focus on an element decides at once: outside has left, inside has not", async () => {
    at("outside").focus();
    assert.equal(await module.focusLeft("panel", 1000), true);
    at("trigger").focus();
    assert.equal(await module.focusLeft("panel", 1000), false);
});

test("focus is read after the move that raised focusout is over", async () => {
    at("field").focus();
    const left = module.focusLeft("panel", 1000);
    at("outside").focus();
    assert.equal(await left, true);
});

test("focus on nothing waits for the click that caused it, as in Safari", async () => {
    for (const [id, expected] of [
        ["trigger", false],
        ["outside", true],
    ]) {
        const left = module.focusLeft("panel", 1000);
        setTimeout(() => at(id).click(), 5);
        assert.equal(await left, expected, id);
    }
});

test("no click, or no panel, is not a departure", async () => {
    assert.equal(await module.focusLeft("panel", 5), false);
    assert.equal(await module.focusLeft("absent", 5), false);
});
