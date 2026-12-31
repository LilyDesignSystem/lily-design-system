// Behaviour tests for MotionPicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-motion-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const picker = await import("../../MotionPicker.razor.js");

beforeEach(() => openPage());

test("sets data-motion on the document", () => {
    picker.applyMotion("a");
    assert.equal(document.documentElement.getAttribute("data-motion"), "a");
});

test("keeps the choice only under a storage key", () => {
    picker.applyMotion("a");
    picker.applyMotion("a", "");
    assert.equal(localStorage.length, 0);
    assert.equal(picker.readStorage("k"), null);
    picker.applyMotion("a", "k");
    assert.equal(picker.readStorage("k"), "a");
});

test("a page that refuses storage still applies the choice", () => {
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() {
            throw new Error("refused");
        },
    });
    picker.applyMotion("a", "k");
    assert.equal(document.documentElement.getAttribute("data-motion"), "a");
    assert.equal(picker.readStorage("k"), null);
});

test("asks the device about reduced motion, and says no where it cannot tell", () => {
    globalThis.matchMedia = (query) => ({ matches: query === "(prefers-reduced-motion: reduce)" });
    assert.equal(picker.prefersReducedMotion(), true);
    delete globalThis.matchMedia;
    assert.equal(picker.prefersReducedMotion(), false);
});
