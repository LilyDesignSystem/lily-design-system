// Behaviour tests for LocalePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-locale-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const picker = await import("../../LocalePicker.razor.js");

beforeEach(() => openPage());

test("sets lang always, and dir only when a direction is given", () => {
    picker.applyLocale("ar", "rtl", "ar");
    assert.equal(document.documentElement.lang, "ar");
    assert.equal(document.documentElement.dir, "rtl");
    picker.applyLocale("fr-CA", null, "fr_CA");
    assert.equal(document.documentElement.lang, "fr-CA");
    assert.equal(document.documentElement.dir, "rtl");
});

test("keeps the choice only under a storage key", () => {
    picker.applyLocale("fr-CA", null, "fr_CA");
    picker.applyLocale("fr-CA", null, "fr_CA", "");
    assert.equal(localStorage.length, 0);
    assert.equal(picker.readStorage("k"), null);
    picker.applyLocale("fr-CA", null, "fr_CA", "k");
    assert.equal(picker.readStorage("k"), "fr_CA");
});

test("a page that refuses storage still applies the choice", () => {
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() {
            throw new Error("refused");
        },
    });
    picker.applyLocale("fr-CA", null, "fr_CA", "k");
    assert.equal(document.documentElement.getAttribute("lang"), "fr-CA");
    assert.equal(picker.readStorage("k"), null);
});

test("lists the browser's languages, most wanted first", () => {
    const languages = (navigator) => {
        Object.defineProperty(globalThis, "navigator", { configurable: true, value: navigator });
        return picker.languages();
    };
    assert.deepEqual(languages({ languages: ["cy", "en"], language: "cy" }), ["cy", "en"]);
    assert.deepEqual(languages({ languages: [], language: "fr" }), ["fr"]);
    assert.deepEqual(languages({}), []);
});
