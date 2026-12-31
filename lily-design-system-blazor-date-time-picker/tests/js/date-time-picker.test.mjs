// Behaviour tests for DateTimePicker.razor.js (tasks.md P108-T1), against a DOM.
// Run: bin/test-blazor-modules lily-design-system-blazor-date-time-picker
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../DateTimePicker.razor.js");

beforeEach(() =>
    openPage(
        undefined,
        `<div id="root"><input id="field"><div id="dialog">
            <button id="a">a</button><button id="off" disabled>off</button><button id="day" tabindex="-1">1</button>
            <select id="b"></select><button id="c">c</button>
        </div></div><button id="outside">out</button>`,
    ),
);

const at = (id) => document.getElementById(id);
const press = (more = {}) => {
    const event = new KeyboardEvent("keydown", {
        key: "Tab",
        bubbles: true,
        cancelable: true,
        ...more,
    });
    document.activeElement.dispatchEvent(event);
    return event.defaultPrevented;
};

test("Tab goes round the dialog's own controls, in both directions, past any that take no focus", () => {
    module.trapFocus("absent");
    module.trapFocus("dialog");
    module.trapFocus("dialog"); // a second listener would move twice
    at("a").focus();
    const stops = (count, more) =>
        Array.from(
            { length: count },
            () => (assert.equal(press(more), true), document.activeElement.id),
        );
    assert.deepEqual(stops(3), ["b", "c", "a"]);
    assert.deepEqual(stops(3, { shiftKey: true }), ["c", "b", "a"]);
    at("b").focus = () => {}; // as a control hidden with CSS
    assert.deepEqual(stops(2), ["c", "a"]);
    at("day").focus();
    assert.deepEqual(stops(1, { shiftKey: true }), ["c"]);
});

test("leaves every other key, and a Tab that is not a plain Tab, alone", () => {
    module.trapFocus("dialog");
    at("a").focus();
    for (const more of [
        { key: "Enter" },
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
    ])
        assert.equal(press(more), false, JSON.stringify(more));
    assert.equal(document.activeElement.id, "a");
});

test("focus has left when it is outside the root once the move is over", async () => {
    at("a").focus();
    const left = module.focusLeft("root");
    at("outside").focus();
    assert.equal(await left, true);
    at("field").focus();
    assert.equal(await module.focusLeft("root"), false);
    assert.equal(await module.focusLeft("absent"), false);
});

test("a message makes the field invalid for its form, and an empty one clears it", () => {
    module.setValidity("absent", "no");
    module.setValidity("field", "Not a date");
    assert.equal(at("field").validationMessage, "Not a date");
    module.setValidity("field", "");
    assert.equal(at("field").validity.valid, true);
});
