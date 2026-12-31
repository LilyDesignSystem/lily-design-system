// Behaviour tests for ThemePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-theme-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const picker = await import("../../ThemePicker.razor.js");
let page;
let queries;

beforeEach(() => {
    page = openPage("https://example.org/");
    queries = { dark: false, still: false, listeners: new Set() };
    globalThis.matchMedia = (query) => ({
        matches: query.includes("reduced-motion") ? queries.still : queries.dark,
        addEventListener: (_, listener) => queries.listeners.add(listener),
        removeEventListener: (_, listener) => queries.listeners.delete(listener),
    });
});

const apply = (more = {}) => {
    const o = { name: "theme", href: "/a/dark.css", theme: "dark", choice: "dark", ...more };
    picker.applyTheme(
        o.name,
        o.href,
        o.theme,
        o.choice,
        o.key,
        o.cookie,
        o.color ?? false,
        o.transition ?? false,
    );
};
const links = () => [...document.head.querySelectorAll("link[data-lily-theme-picker]")];

test("applies a theme: one managed link for each picker, and data-theme", () => {
    apply();
    apply({ href: "/a/light.css", theme: "light" });
    apply({ name: 'odd"]name', href: "/b/dark.css" });
    assert.deepEqual(
        links().map((link) => [link.dataset.lilyThemePicker, link.getAttribute("href"), link.rel]),
        [
            ["theme", "/a/light.css", "stylesheet"],
            ['odd"]name', "/b/dark.css", "stylesheet"],
        ],
    );
    assert.equal(document.documentElement.dataset.theme, "dark");
});

test("keeps the choice, not the theme, and only where it is told to", () => {
    apply();
    assert.equal(localStorage.length, 0);
    assert.equal(picker.readCookies(), "");
    apply({ choice: "system", key: "lily-theme", cookie: "lily-theme=system; Path=/" });
    assert.equal(picker.readStorage("lily-theme"), "system");
    assert.equal(picker.readCookies(), "lily-theme=system");
});

test("the cookie is Secure over https only", () => {
    const written = [];
    const watch = () =>
        Object.defineProperty(document, "cookie", {
            configurable: true,
            get: () => "",
            set: (value) => {
                written.push(value);
            },
        });
    watch();
    apply({ cookie: "t=dark" });
    page = openPage("http://example.org/");
    watch();
    apply({ cookie: "t=dark" });
    assert.deepEqual(written, ["t=dark; Secure", "t=dark"]);
});

test("a page that refuses storage and cookies still gets its theme", () => {
    const refuse = () => {
        throw new Error("refused");
    };
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get: refuse });
    Object.defineProperty(document, "cookie", { configurable: true, get: refuse, set: refuse });
    apply({ key: "lily-theme", cookie: "t=dark" });
    assert.equal(document.documentElement.dataset.theme, "dark");
    assert.equal(picker.readStorage("lily-theme"), null);
    assert.equal(picker.readCookies(), null);
});

test("sets theme-color from --lily-brand once the stylesheet has loaded, only when asked", () => {
    const loaded = () => links()[0].dispatchEvent(new page.window.Event("load"));
    const meta = () => document.head.querySelector('meta[name="theme-color"]')?.content;
    document.documentElement.style.setProperty("--lily-brand", "#005eb8");
    apply();
    loaded();
    assert.equal(meta(), undefined);
    apply({ color: true });
    assert.equal(meta(), undefined);
    loaded();
    assert.equal(meta(), "#005eb8");
    document.documentElement.style.removeProperty("--lily-brand");
    apply({ color: true });
    loaded();
    assert.equal(meta(), "#005eb8", "a theme without --lily-brand leaves the tag alone");
});

test("uses a view transition when asked, supported and motion is allowed, and applies the theme either way", () => {
    let transitions = 0;
    document.startViewTransition = (update) => {
        transitions += 1;
        void update();
    };
    apply({ theme: "a" });
    assert.equal(transitions, 0);
    apply({ theme: "b", transition: true });
    assert.equal(transitions, 1);
    assert.equal(document.documentElement.dataset.theme, "b");
    queries.still = true;
    apply({ theme: "c", transition: true });
    assert.equal(transitions, 1);
    assert.equal(document.documentElement.dataset.theme, "c");
    queries.still = false;
    delete document.startViewTransition;
    apply({ theme: "d", transition: true });
    assert.equal(document.documentElement.dataset.theme, "d");
});

test("watches the device's colour scheme once for each picker, until told to stop", () => {
    const calls = [];
    const ref = { invokeMethodAsync: (...args) => calls.push(args) };
    queries.dark = true;
    assert.equal(picker.prefersDark(), true);
    picker.watchColorScheme("one", ref);
    picker.watchColorScheme("one", ref);
    assert.equal(queries.listeners.size, 1);
    for (const listener of queries.listeners) listener({ matches: false });
    assert.deepEqual(calls, [["OnColorSchemeChanged", false]]);
    picker.unwatchColorScheme("one");
    picker.unwatchColorScheme("one");
    assert.equal(queries.listeners.size, 0);
});

test("a host without matchMedia has no answer and no watcher", () => {
    delete globalThis.matchMedia;
    assert.equal(picker.prefersDark(), null);
    picker.watchColorScheme("two", {});
    apply({ transition: true });
    assert.equal(document.documentElement.dataset.theme, "dark");
});
