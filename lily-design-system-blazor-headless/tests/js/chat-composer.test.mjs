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
const composer = await import("../../src/LilyBlazorHeadless/Components/ChatComposer.razor.js");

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
