// TagInputDiv edits that overlap a reply from .NET.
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
const { document, KeyboardEvent, Event } = dom.window;
const tagInputDiv = await importComponent("TagInputDiv");

const press = (node, key, init = {}) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
    node.dispatchEvent(event);
    return event;
};
const field = (value) => {
    const input = document.createElement("input");
    input.value = value;
    return input;
};

const answering = (answer) => {
    const calls = [];
    return { calls, invokeMethodAsync: (...args) => (calls.push(args), Promise.resolve(answer)) };
};
const paste = (node, text) => {
    const event = new Event("paste", { bubbles: true, cancelable: true });
    event.clipboardData = { getData: () => text };
    node.dispatchEvent(event);
    return event;
};
const settled = () => new Promise((resolve) => setTimeout(resolve));

test("TagInputDiv ignores cancelled, composing, read-only and disabled actions", async () => {
    const group = document.createElement("fieldset");
    const input = group.appendChild(field("draft"));
    const dotnet = answering("");
    tagInputDiv.attach(input, dotnet, true);
    for (const type of ["keydown", "paste"])
        input.addEventListener(type, (event) => event.preventDefault(), {
            once: true,
            capture: true,
        });
    press(input, "Enter");
    paste(input, "a,b");
    assert.equal(press(input, "Enter", { keyCode: 229 }).defaultPrevented, false);
    input.readOnly = true;
    press(input, "Enter");
    paste(input, "a,b");
    input.readOnly = false;
    group.disabled = true;
    press(input, "Enter");
    paste(input, "a,b");
    await settled();
    assert.deepEqual(dotnet.calls, []);
    assert.equal(input.value, "draft");
});

test("TagInputDiv ignores a delayed paste after another edit, disposal or a mode change", async () => {
    for (const change of ["draft", "edit", "dispose", "readonly", "mode"]) {
        const input = field("xyz");
        const handle = tagInputDiv.attach(input, answering("b"), true);
        input.setSelectionRange(1, 2);
        paste(input, "a,b");
        if (change === "draft") input.value = "new";
        if (change === "edit") input.dispatchEvent(new Event("input"));
        if (change === "dispose") handle.dispose();
        if (change === "readonly") input.readOnly = true;
        if (change === "mode") handle.set(false);
        await settled();
        assert.equal(input.value, change === "draft" ? "new" : "xyz", change);
    }
});

test("TagInputDiv does not clear a replacement draft with the same trimmed value", async () => {
    const input = field("one");
    tagInputDiv.attach(input, answering(true));
    press(input, "Enter");
    input.value = " one ";
    await settled();
    assert.equal(input.value, " one ");
});

test("TagInputDiv follows Parse changes without attaching duplicate handlers", async () => {
    const input = field("x");
    const dotnet = answering("");
    const handle = tagInputDiv.attach(input, dotnet);
    handle.set(true);
    handle.set(true);
    assert.equal(paste(input, "a,b").defaultPrevented, true);
    await settled();
    handle.set(false);
    assert.equal(paste(input, "c,d").defaultPrevented, false);
    press(input, "Enter");
    assert.deepEqual(dotnet.calls, [
        ["OnTagsPaste", "a,b"],
        ["OnTagAdd", "x"],
    ]);
});

test("TagInputDiv never sends a delayed paste to the document's newly focused field", async () => {
    const input = document.body.appendChild(field("xy"));
    const other = document.body.appendChild(field(""));
    const commands = [];
    document.execCommand = (...args) => (commands.push(args), true);
    try {
        input.focus();
        input.setSelectionRange(1, 1);
        tagInputDiv.attach(input, answering("b"), true);
        paste(input, "a,b");
        other.focus();
        await settled();
        assert.deepEqual(commands, []);
        assert.equal(input.value, "xby");
        assert.equal(document.activeElement, other);
    } finally {
        delete document.execCommand;
        input.remove();
        other.remove();
    }
});

test("a rejected Enter retry wins over an older answer for the same draft", async () => {
    const input = field("a,b");
    const replies = [];
    tagInputDiv.attach(
        input,
        {
            invokeMethodAsync: () => new Promise((resolve) => replies.push(resolve)),
        },
        true,
    );
    press(input, "Enter");
    press(input, "Enter");
    replies[1]("a,b");
    await settled();
    replies[0]("");
    await settled();
    assert.equal(input.value, "a,b");
});

for (const action of ["Enter", "paste"]) {
    test(
        "reset invalidates an outstanding " + action + " even when the draft is identical",
        async (t) => {
            const form = document.body.appendChild(document.createElement("form"));
            const input = form.appendChild(field("a,b"));
            input.defaultValue = "a,b";
            const handle = tagInputDiv.attach(input, answering("b"), true);
            t.after(() => {
                handle.dispose();
                form.remove();
            });
            input.setSelectionRange(1, 1);
            if (action === "Enter") press(input, "Enter");
            else paste(input, "a,b");
            form.reset();
            await settled();
            assert.equal(input.value, "a,b");
        },
    );
}

test("reset reaches the bound value before the next Enter and never replays", async (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    const input = form.appendChild(field("Discarded"));
    const events = [];
    form.addEventListener("input", () => events.push(["input", input.value]));
    const handle = tagInputDiv.attach(
        input,
        {
            invokeMethodAsync: (...args) => {
                events.push(args);
                return Promise.resolve(true);
            },
        },
        false,
        "Original",
    );
    t.after(() => {
        handle.dispose();
        form.remove();
    });
    form.reset();
    press(input, "Enter");
    await settled();
    assert.deepEqual(events, [
        ["input", "Original"],
        ["OnTagAdd", "Original"],
    ]);
    assert.equal(input.value, "");
});

test("cancelled reset does not interrupt an answer and a fresh edit wins over a reset", async (t) => {
    const form = document.body.appendChild(document.createElement("form"));
    const input = form.appendChild(field("Keep"));
    const edits = [];
    form.addEventListener("input", () => edits.push(input.value));
    const handle = tagInputDiv.attach(input, answering(true), false, "Original");
    t.after(() => {
        handle.dispose();
        form.remove();
    });
    press(input, "Enter");
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    await settled();
    assert.equal(input.value, "");
    form.reset();
    input.value = "New";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await settled();
    assert.deepEqual(edits, ["New"]);
    form.reset();
    await settled();
    assert.deepEqual(edits, ["New", "Original"]);
    form.reset();
    handle.dispose();
    await settled();
    assert.deepEqual(edits, ["New", "Original"]);
});
