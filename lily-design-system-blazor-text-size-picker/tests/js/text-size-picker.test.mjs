// Behaviour tests for TextSizePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-text-size-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const picker = await import("../../TextSizePicker.razor.js");

beforeEach(() => openPage());

test("sets data-text-size on the document", () => {
    picker.applySize("a");
    assert.equal(document.documentElement.getAttribute("data-text-size"), "a");
});

test("keeps the choice only under a storage key", () => {
    picker.applySize("a");
    picker.applySize("a", "");
    assert.equal(localStorage.length, 0);
    assert.equal(picker.readStorage("k"), null);
    picker.applySize("a", "k");
    assert.equal(picker.readStorage("k"), "a");
});

test("a page that refuses storage still applies the choice", () => {
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() {
            throw new Error("refused");
        },
    });
    picker.applySize("a", "k");
    assert.equal(document.documentElement.getAttribute("data-text-size"), "a");
    assert.equal(picker.readStorage("k"), null);
});
