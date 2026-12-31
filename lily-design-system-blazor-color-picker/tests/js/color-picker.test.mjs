// Behaviour tests for ColorPicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-color-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../ColorPicker.razor.js");

beforeEach(() =>
    openPage(
        undefined,
        `<div id="p">
            <div class="color-picker-recent"><input type="radio" id="recent"></div>
            <div class="color-picker-palette"><input type="radio" id="swatch"></div>
            <input class="color-picker-hex" id="hex"><input class="color-picker-name" id="name"><input id="red">
        </div>`,
    ),
);

const prevented = (id, key) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.getElementById(id).dispatchEvent(event);
    return event.defaultPrevented;
};

test("stops only the keys the picker handles itself", () => {
    module.watchKeys("absent");
    module.watchKeys("p");
    module.watchKeys("p");
    const stopped = ["swatch", "recent", "hex", "name", "red"].flatMap((id) =>
        ["ArrowUp", "ArrowDown", "ArrowLeft", "Enter", "a"]
            .filter((key) => prevented(id, key))
            .map((key) => `${id} ${key}`),
    );
    assert.deepEqual(stopped, ["swatch ArrowUp", "swatch ArrowDown", "hex Enter", "name Enter"]);
});
