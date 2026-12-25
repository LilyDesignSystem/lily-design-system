import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";
import { importComponent } from "./import-component.mjs";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
const { document, KeyboardEvent } = dom.window;
const composer = await importComponent("ChatComposer");

test("Enter submits with Send only once, respecting cancellation, validation and busy state", () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML =
        '<input required><textarea class="chat-composer-input">draft</textarea><button class="chat-composer-button" type="submit">Send</button>';
    const field = form.querySelector("textarea");
    const button = form.querySelector("button");
    const handle = composer.attach(form);
    const enter = (init = {}) =>
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    const submitters = [];
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        submitters.push(e.submitter);
    });
    enter();
    form.querySelector("input").value = "ready";
    field.addEventListener("keydown", (e) => e.preventDefault(), { capture: true, once: true });
    enter();
    enter({ repeat: true });
    enter({ keyCode: 229 });
    button.type = "button";
    enter();
    assert.deepEqual(submitters, []);
    button.type = "submit";
    enter();
    assert.deepEqual(submitters, [button]);
    handle.dispose();
    enter();
    assert.equal(submitters.length, 1);
    form.remove();
});

test("shortcuts submit once and cancelled events never reach delegated Blazor handlers", () => {
    const host = document.body.appendChild(document.createElement("fieldset"));
    host.innerHTML =
        '<form><textarea class="chat-composer-input">draft</textarea><button class="chat-composer-button" type="submit">Send</button></form>';
    const form = host.querySelector("form");
    const field = form.querySelector("textarea");
    const button = form.querySelector("button");
    const handle = composer.attach(form);
    const events = [];
    for (const type of ["keydown", "click", "submit"]) {
        host.addEventListener(type, (event) => {
            events.push(event.type);
            event.preventDefault();
        });
    }
    const shortcut = (init) =>
        field.dispatchEvent(
            new KeyboardEvent("keydown", {
                key: "Enter",
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );
    shortcut({ ctrlKey: true });
    shortcut({ metaKey: true });
    shortcut({ ctrlKey: true, repeat: true });
    shortcut({ metaKey: true, isComposing: true });
    shortcut({ ctrlKey: true, shiftKey: true });
    form.addEventListener("submit", (e) => e.preventDefault(), { capture: true, once: true });
    shortcut({ ctrlKey: true });
    assert.deepEqual(events, ["submit", "submit"]);
    button.type = "button";
    button.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true });
    button.click();
    host.disabled = true;
    button.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true }));
    assert.deepEqual(events, ["submit", "submit"]);
    host.disabled = false;
    button.click();
    handle.dispose();
    shortcut({ metaKey: true });
    assert.deepEqual(events, ["submit", "submit", "click", "keydown"]);
    host.remove();
});

for (const initial of ["Original", ""]) {
    test(
        "a reset updates the delegated input before an immediate submit with " +
            JSON.stringify(initial),
        (t) => {
            const host = document.body.appendChild(document.createElement("div"));
            host.innerHTML =
                '<form><textarea class="chat-composer-input"></textarea><button class="chat-composer-button">Send</button></form>';
            const field = host.querySelector("textarea");
            const form = field.form;
            field.value = initial;
            const handle = composer.attach(form, initial);
            t.after(() => {
                handle.dispose();
                host.remove();
            });
            const events = [];
            let draft = "Discarded";
            field.value = draft;
            host.addEventListener("input", () => {
                draft = field.value;
                events.push(["input", draft]);
            });
            host.addEventListener("submit", (event) => {
                event.preventDefault();
                events.push(["submit", draft]);
            });
            form.reset();
            form.requestSubmit();
            assert.deepEqual(
                events,
                initial
                    ? [
                          ["input", initial],
                          ["submit", initial],
                      ]
                    : [["input", ""]],
            );
        },
    );
}

test("composer reset ignores cancellation, subsequent input and disposal", async (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML =
        '<textarea class="chat-composer-input">Original</textarea><button class="chat-composer-button">Send</button>';
    const field = form.querySelector("textarea");
    const handle = composer.attach(form, "Original");
    t.after(() => form.remove());
    const drafts = [];
    form.addEventListener("input", () => drafts.push(field.value));
    const settle = () => new Promise((resolve) => setTimeout(resolve, 5));
    field.value = "Keep";
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await settle();
    assert.equal(field.value, "Keep");
    form.reset();
    field.value = "New";
    field.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    await settle();
    assert.deepEqual(drafts, ["New"]);
    form.reset();
    await settle();
    assert.deepEqual(drafts, ["New", "Original"]);
    field.value = "Last";
    form.reset();
    handle.dispose();
    await settle();
    assert.deepEqual(drafts, ["New", "Original"]);
});

test("an edit and Enter before the first server render can send once", (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML =
        '<textarea class="chat-composer-input"></textarea><button type="submit" data-state="send" class="chat-composer-button" disabled>Send</button>';
    const field = form.querySelector("textarea");
    const button = form.querySelector("button");
    const handle = composer.attach(form, "");
    t.after(() => {
        handle.dispose();
        form.remove();
    });
    const sent = [];
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        sent.push(field.value);
    });
    const edit = (value) => {
        field.value = value;
        field.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
        field.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
    };
    edit("one");
    assert.deepEqual(sent, ["one"]);
    edit("  ");
    assert.equal(button.disabled, true);
    field.disabled = true;
    edit("disabled");
    assert.equal(button.disabled, true);
    field.disabled = false;
    button.type = "button";
    button.dataset.state = "stop";
    button.disabled = false;
    edit("");
    assert.equal(button.disabled, false);
    assert.deepEqual(sent, ["one"]);
    handle.dispose();
    button.type = "submit";
    button.dataset.state = "send";
    button.disabled = true;
    edit("late");
    assert.equal(button.disabled, true);
});

test("Enter immediately after reset can submit a restored nonempty message", (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    form.innerHTML =
        '<textarea class="chat-composer-input">Original</textarea><button type="submit" data-state="send" class="chat-composer-button">Send</button>';
    const field = form.querySelector("textarea");
    const button = form.querySelector("button");
    const handle = composer.attach(form, "Original");
    t.after(() => {
        handle.dispose();
        form.remove();
    });
    field.value = "";
    field.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    assert.equal(button.disabled, true);
    const events = [];
    form.addEventListener("input", () => events.push(["input", field.value]));
    form.addEventListener("submit", (event) => {
        event.preventDefault();
        events.push(["send", field.value]);
    });
    form.reset();
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    field.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    assert.deepEqual(events, [
        ["input", "Original"],
        ["send", "Original"],
    ]);
});
