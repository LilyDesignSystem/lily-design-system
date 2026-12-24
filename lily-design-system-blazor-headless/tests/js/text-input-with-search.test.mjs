import { importComponent } from "./import-component.mjs";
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
const search = await importComponent("TextInputWithSearch");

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

test("a reset restores the query before validation or a delegated click", async (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML = '<input required><button type="button">Search</button>';
    const input = form.querySelector("input");
    const button = form.querySelector("button");
    const calls = [];
    const handle = search.attach(
        input,
        { invokeMethodAsync: (...args) => calls.push(args) },
        button,
        "  東京  ",
    );
    t.after(() => {
        handle.dispose();
        form.remove();
    });
    let model = "Discarded";
    input.value = model;
    form.addEventListener("input", () => {
        model = input.value;
    });
    form.addEventListener("click", () => calls.push(["click", model]));
    form.reset();
    button.click();
    input.value = "Other";
    form.reset();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", cancelable: true }));
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.deepEqual(calls, [
        ["click", "  東京  "],
        ["OnEnter", "  東京  "],
    ]);
    assert.equal(input.value, "  東京  ");
});

test("search binding honours cancellation, newer edits and disposal across resets", async (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    const input = form.appendChild(document.createElement("input"));
    const handle = search.attach(input, {}, null, "Initial");
    t.after(() => form.remove());
    const changes = [];
    form.addEventListener("input", () => changes.push(input.value));
    const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
    input.value = "Keep";
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    await settle();
    assert.equal(input.value, "Keep");
    form.reset();
    input.value = "New";
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await settle();
    assert.deepEqual(changes, ["New"]);
    form.reset();
    await settle();
    assert.deepEqual(changes, ["New", "Initial"]);
    form.reset();
    handle.dispose();
    await settle();
    assert.deepEqual(changes, ["New", "Initial"]);
});

test("a search field moved to another form only synchronizes resets from its current owner", async (t) => {
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    second.id = "other-search-form";
    const input = first.appendChild(document.createElement("input"));
    const handle = search.attach(input, {}, null, "Default");
    t.after(() => {
        handle.dispose();
        first.remove();
        second.remove();
    });
    const changes = [];
    input.addEventListener("input", () => changes.push(input.value));
    input.value = "Edited";
    input.setAttribute("form", second.id);
    first.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.deepEqual(changes, []);
    second.reset();
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.deepEqual(changes, ["Default"]);
});
