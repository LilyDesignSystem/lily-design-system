import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import path from "node:path";

const { JSDOM } = process.env.JSDOM_PATH
    ? await import(pathToFileURL(path.join(process.env.JSDOM_PATH, "lib/api.js")).href).then(
          (m) => m.default ?? m,
      )
    : await import("jsdom");

import { attach } from "../../src/LilyBlazorHeadless/Components/SortableList.razor.js";
import { restoreMoveFocus } from "../../src/LilyBlazorHeadless/Components/SortableListItem.razor.js";

test("after a render only dropped focus returns to the pressed button", () => {
    const { document } = new JSDOM('<button aria-disabled="true">Move</button><input>').window;
    const button = document.querySelector("button");
    const field = document.querySelector("input");
    field.focus();
    restoreMoveFocus(button);
    assert.equal(document.activeElement, field);
    field.blur();
    restoreMoveFocus(button);
    assert.equal(document.activeElement, button);
    button.remove();
    restoreMoveFocus(button);
    restoreMoveFocus(null);
    assert.equal(document.activeElement, document.body);
});

function mount(shadow = false) {
    const { window } = new JSDOM("<div></div>", { pretendToBeVisual: true });
    const host = window.document.querySelector("div");
    const scope = shadow ? host.attachShadow({ mode: "open" }) : window.document;
    const content = shadow ? scope : host;
    content.innerHTML =
        '<ol><li><button class="sortable-list-item-down">Down</button><button>Remove</button></li></ol>';
    const list = scope.querySelector("ol");
    const [down, remove] = scope.querySelectorAll("button");
    const handle = attach(list);
    const clicks = [];
    list.addEventListener("click", (event) => clicks.push(event.target));
    const press = (button, type, key = " ") =>
        button.dispatchEvent(
            new window.KeyboardEvent(type, {
                key,
                bubbles: true,
                cancelable: true,
                composed: true,
            }),
        );
    return { scope, down, remove, handle, clicks, press, list };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("Space on a consumer action, a disabled move or a cancelled key never synthesizes a click", async () => {
    const { down, remove, handle, clicks, press, list } = mount();
    remove.focus();
    press(remove, "keydown");
    press(remove, "keyup");
    await tick();
    down.focus();
    down.setAttribute("aria-disabled", "true");
    press(down, "keydown");
    press(down, "keyup");
    await tick();
    down.removeAttribute("aria-disabled");
    for (const type of ["keydown", "keyup"]) {
        list.addEventListener(type, (event) => event.preventDefault(), { once: true });
        press(down, "keydown");
        press(down, "keyup");
        await tick();
    }
    assert.equal(clicks.length, 0);
    handle.dispose();
});

test("disposal and moving focus away and back invalidate a pending Space", async () => {
    const { down, remove, handle, clicks, press } = mount();
    down.focus();
    press(down, "keydown");
    press(down, "keyup");
    remove.focus();
    down.focus();
    await tick();
    press(down, "keydown");
    press(down, "keyup");
    handle.dispose();
    await tick();
    assert.equal(clicks.length, 0);
});

test("a move in a shadow tree retains focus and recovers a dropped Space only once", async () => {
    const { scope, down, remove, handle, clicks, press, list } = mount(true);
    down.focus();
    down.click();
    const row = down.parentElement;
    row.remove();
    list.append(row);
    await tick();
    assert.equal(scope.activeElement, down);
    press(down, "keydown");
    press(down, "keyup");
    await tick();
    assert.equal(clicks.length, 2);
    press(down, "keydown");
    press(down, "keyup");
    remove.focus();
    down.focus();
    await tick();
    assert.equal(clicks.length, 2);
    press(down, "keydown");
    press(remove, "keyup");
    await tick();
    assert.equal(clicks.length, 2);
    handle.dispose();
});
