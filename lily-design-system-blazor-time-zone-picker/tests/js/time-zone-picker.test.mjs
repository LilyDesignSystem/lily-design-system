// Behaviour tests for TimeZonePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-time-zone-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const picker = await import("../../TimeZonePicker.razor.js");

beforeEach(() => openPage());

test("sets data-time-zone on the document", () => {
    picker.applyZone("a");
    assert.equal(document.documentElement.getAttribute("data-time-zone"), "a");
});

test("keeps the choice only under a storage key", () => {
    picker.applyZone("a");
    picker.applyZone("a", "");
    assert.equal(localStorage.length, 0);
    assert.equal(picker.readStorage("k"), null);
    picker.applyZone("a", "k");
    assert.equal(picker.readStorage("k"), "a");
});

test("a page that refuses storage still applies the choice", () => {
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() {
            throw new Error("refused");
        },
    });
    picker.applyZone("a", "k");
    assert.equal(document.documentElement.getAttribute("data-time-zone"), "a");
    assert.equal(picker.readStorage("k"), null);
});

test("gives the browser's own time zone", () => {
    assert.equal(picker.systemZone(), new Intl.DateTimeFormat().resolvedOptions().timeZone);
});
