// Behaviour tests for wwwroot/grid-dom.js (tasks.md P108-T1), against a DOM. The kanban board, the calendar and the Gantt chart use it too.
// Run: bin/test-blazor-modules lily-design-system-blazor-data-grid
import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";

import { openPage } from "../../../shared/blazor-module-page.mjs";

const module = await import("../../wwwroot/grid-dom.js");

const byId = (id) => document.getElementById(id);
const focused = () => document.activeElement.id;

beforeEach(() =>
    openPage(
        undefined,
        `<div id="region"><table>
            <tr data-task-id="design"><td></td><td data-in-range data-x="10"></td><td data-in-range data-x="30"></td></tr>
            <tr data-task-id="outside"><td></td></tr>
        </table></div>
        <button id="one">1</button><button id="two">2</button>
        <input id="text" value="Ann"><input id="date" type="date" value="2027-01-01">
        <select id="choice"><option>a</option><option>b</option></select>
        <input id="all" type="checkbox">
        <div id="cell"><input type="radio" id="r1" disabled><input type="radio" id="r2"><input type="radio" id="r3"></div>`,
    ),
);

test("moves focus to an element, without scrolling the page", () => {
    const focus = mock.method(byId("one"), "focus");
    module.focusOn("one");
    assert.equal(focused(), "one");
    assert.deepEqual(focus.mock.calls[0].arguments, [{ preventScroll: true }]);
    module.focusOn("absent");
    assert.equal(focused(), "one");
});

test("gives focus back only when it is nowhere", () => {
    module.focusIfLost("one");
    assert.equal(focused(), "one");
    module.focusIfLost("two");
    assert.equal(focused(), "one");
});

test("gives focus back only when the window is not in use", () => {
    document.hasFocus = () => true;
    module.focusIfAway("one");
    assert.equal(focused(), "");
    document.hasFocus = () => false;
    module.focusIfAway("one");
    assert.equal(focused(), "one");
});

test("moves focus to the chosen radio, or to the first that is enabled", () => {
    module.focusRadio("cell");
    assert.equal(focused(), "r2");
    byId("r3").checked = true;
    module.focusRadio("cell");
    assert.equal(focused(), "r3");
    module.focusRadio("absent");
    assert.equal(focused(), "r3");
});

test("opens an editor with its text selected, or with the caret at the end", () => {
    const text = byId("text");
    module.focusEditor("text");
    assert.deepEqual([focused(), text.selectionStart, text.selectionEnd], ["text", 0, 3]);
    module.focusEditor("text", true);
    assert.deepEqual([text.selectionStart, text.selectionEnd], [3, 3]);
    module.focusEditor("date");
    assert.equal(focused(), "date");
    module.focusEditor("choice");
    assert.equal(focused(), "choice");
    module.focusEditor("absent");
    assert.equal(focused(), "choice");
});

test("keeps the person in the editor when a render dropped the focus, and says where they are", () => {
    assert.equal(module.keepEditor("text"), true);
    assert.equal(focused(), "text");
    byId("one").focus();
    assert.equal(module.keepEditor("text"), false);
    assert.equal(focused(), "one");
    assert.equal(module.keepEditor("absent"), false);
});

test("puts a select back, and marks a checkbox as mixed", () => {
    module.setValue("choice", "b");
    assert.equal(byId("choice").value, "b");
    module.setIndeterminate("all", true);
    assert.equal(byId("all").indeterminate, true);
    module.setIndeterminate("all", false);
    assert.equal(byId("all").indeterminate, false);
    module.setValue("absent", "b");
    module.setIndeterminate("absent", true);
});

test("reads and sets how far a region is scrolled", () => {
    module.setScroll("region", 120);
    assert.equal(module.readScroll("region"), 120);
    module.setScroll("absent", 120);
    assert.equal(module.readScroll("absent"), 0);
});

test("keeps a view, and does without where storage is off", () => {
    assert.equal(module.readStorage("view"), null);
    module.writeStorage("view", '{"version":1}');
    assert.equal(module.readStorage("view"), '{"version":1}');
    Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() {
            throw new Error("denied");
        },
    });
    module.writeStorage("view", "x");
    assert.equal(module.readStorage("view"), null);
});

test("offers a file under its name, and lets its address go", async () => {
    const files = [];
    mock.method(URL, "createObjectURL", (blob) => {
        files.push(blob);
        return "blob:one";
    });
    const revoke = mock.method(URL, "revokeObjectURL", () => {});
    const clicked = [];
    document.addEventListener("click", (event) => {
        event.preventDefault();
        clicked.push([event.target.download, event.target.href]);
    });
    module.saveFile("rows.csv", "text/csv", new Uint8Array([97, 44, 98]));
    assert.deepEqual(clicked, [["rows.csv", "blob:one"]]);
    assert.deepEqual([files[0].type, await files[0].text()], ["text/csv", "a,b"]);
    assert.equal(document.querySelector("a"), null);
    await new Promise((resolve) => setTimeout(resolve, 5));
    assert.deepEqual(revoke.mock.calls[0].arguments, ["blob:one"]);
});

test("measures each bar in the region's own coordinates", () => {
    const region = byId("region");
    region.getBoundingClientRect = () => ({ left: 5, top: 7 });
    region.scrollLeft = 100;
    region.scrollTop = 40;
    for (const cell of region.querySelectorAll("[data-in-range]")) {
        const left = Number(cell.dataset.x);
        cell.getBoundingClientRect = () => ({ left, right: left + 20, top: 10, bottom: 30 });
    }
    assert.deepEqual(JSON.parse(module.measureBars("region")), {
        w: 0,
        h: 0,
        b: { design: [105, 145, 43, 63] },
    });
    assert.equal(module.measureBars("absent"), null);
});

test("tells a half-filled box from an empty one", () => {
    assert.equal(module.isHalfFilled("date"), false);
    assert.equal(module.isHalfFilled("absent"), false);
    Object.defineProperty(byId("date"), "validity", {
        configurable: true,
        value: { badInput: true },
    });
    assert.equal(module.isHalfFilled("date"), true);
});
