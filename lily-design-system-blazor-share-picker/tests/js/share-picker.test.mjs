// Behaviour tests for SharePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-share-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../SharePicker.razor.js");

const browser = (navigator) =>
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: navigator });
const refuse = () => Promise.reject(new Error("refused"));

beforeEach(() => openPage());

test("a browser with neither API: no sheet, no copy, no error", async () => {
    browser({});
    assert.equal(module.canShare(), false);
    assert.equal(module.canCopy(), false);
    assert.equal(await module.share("u", "t", "x"), "unsupported");
    assert.equal(await module.copy("u"), false);
});

test("shares the address, title and text, and tells a dismissed sheet from an absent one", async () => {
    const shared = [];
    browser({ share: async (data) => void shared.push(data) });
    assert.equal(module.canShare(), true);
    assert.equal(await module.share("https://example.org/", "Title", "Text"), "shared");
    assert.deepEqual(shared, [{ url: "https://example.org/", title: "Title", text: "Text" }]);
    browser({ share: refuse });
    assert.equal(await module.share("u", "t", "x"), "dismissed");
});

test("copies the address, and says when the browser refuses", async () => {
    const copied = [];
    browser({ clipboard: { writeText: async (text) => void copied.push(text) } });
    assert.equal(module.canCopy(), true);
    assert.equal(await module.copy("https://example.org/"), true);
    assert.deepEqual(copied, ["https://example.org/"]);
    browser({ clipboard: { writeText: refuse } });
    assert.equal(await module.copy("u"), false);
});
