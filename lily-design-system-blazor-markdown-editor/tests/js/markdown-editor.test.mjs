// Behaviour tests for MarkdownEditor.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-markdown-editor
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../MarkdownEditor.razor.js");

let field;
beforeEach(() => {
    openPage(
        undefined,
        '<div dir="rtl"><div id="bar"></div><textarea id="field">hello world</textarea></div>',
    );
    field = document.getElementById("field");
});

test("reads the selection, or null when there is no field", () => {
    field.setSelectionRange(1, 4);
    assert.deepEqual(module.readSelection("field"), [1, 4]);
    assert.equal(module.readSelection("absent"), null);
});

test("edits through the browser's own pipeline where it can, so undo keeps working", () => {
    const text = '**say "hi"**\n</script>';
    const commands = [];
    let inputs = 0;
    field.addEventListener("input", () => (inputs += 1));
    document.execCommand = (command, _, value) => {
        assert.equal(
            field.selectionEnd - field.selectionStart,
            field.value.length,
            "the whole text is selected",
        );
        commands.push(command);
        field.value = value;
        return true;
    };
    module.applyEdit("field", text, 2, 5);
    assert.equal(field.value, text);
    assert.deepEqual(commands, ["insertText"]);
    assert.equal(inputs, 0);
    assert.deepEqual(module.readSelection("field"), [2, 5]);
    assert.equal(document.activeElement, field);
});

test("sets the text itself, and says so with an input event, where the browser cannot", () => {
    for (const execCommand of [undefined, () => false]) {
        document.execCommand = execCommand;
        field.value = "before";
        let inputs = 0;
        field.addEventListener("input", () => (inputs += 1), { once: true });
        module.applyEdit("field", "after", 0, 5);
        assert.equal(field.value, "after");
        assert.equal(inputs, 1);
    }
    module.applyEdit("absent", "x", 0, 0);
});

test("reads the toolbar's direction from the page's styles", () => {
    document.getElementById("bar").style.direction = "rtl";
    assert.equal(module.toolbarIsRtl("field"), true);
    document.getElementById("bar").style.direction = "ltr";
    assert.equal(module.toolbarIsRtl("field"), false);
    assert.equal(module.toolbarIsRtl("absent"), false);
});
