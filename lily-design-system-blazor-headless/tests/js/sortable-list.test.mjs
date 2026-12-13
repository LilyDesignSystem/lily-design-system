// Behaviour tests for src/LilyBlazorHeadless/Components/SortableList.razor.js (tasks.md P77-T1): focus put back on the
// pressed move button when a render moves the list, and a Space press whose click a mid-press render dropped.
// Run: JSDOM_PATH=/path/to/jsdom node --test tests/js/sortable-list.test.mjs
// Needs the `jsdom` package (resolved normally, or via the JSDOM_PATH env var).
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
for (const k of [
    "window",
    "document",
    "HTMLElement",
    "HTMLButtonElement",
    "Node",
    "KeyboardEvent",
    "MutationObserver",
]) {
    globalThis[k] = k === "window" ? dom.window : (dom.window[k] ?? globalThis[k]);
}
const { attach } = await import("../../src/LilyBlazorHeadless/Components/SortableList.razor.js");

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

function mount() {
    document.body.innerHTML = `<button type="button" id="outside">Outside</button><ol class="sortable-list" aria-label="Priorities">${[
        "Milk",
        "Eggs",
        "Bread",
    ]
        .map(
            (t) =>
                `<li class="sortable-list-item">${t}<button type="button" class="sortable-list-item-up" aria-label="Move ${t} up">Move ${t} up</button><button type="button" class="sortable-list-item-down" aria-label="Move ${t} down">Move ${t} down</button></li>`,
        )
        .join("")}</ol>`;
    const list = document.querySelector("ol");
    return {
        list,
        handle: attach(list),
        button: (name) => list.querySelector(`[aria-label="${name}"]`),
    };
}

// What Blazor does with @key when the pressed item moves down one place: its <li> is taken out and put back, and the
// browser drops focus to <body>.
function renderMove(list, li) {
    const next = li.nextElementSibling;
    li.remove();
    list.insertBefore(li, next.nextElementSibling);
}

test("a render that moves the pressed item puts focus back on its button", async () => {
    const { list, handle, button } = mount();
    const down = button("Move Milk down");
    down.focus();
    down.click();
    renderMove(list, down.parentElement);
    assert.equal(
        document.activeElement,
        document.body,
        "jsdom, like WebKit, drops focus with the moved element",
    );
    await tick();
    assert.equal(document.activeElement, down);
    handle.dispose();
});

test("focus that went elsewhere is left there", async () => {
    const { list, handle, button } = mount();
    const down = button("Move Milk down");
    down.focus();
    down.click();
    document.getElementById("outside").focus();
    renderMove(list, down.parentElement);
    await tick();
    assert.equal(document.activeElement.id, "outside");
    handle.dispose();
});

test("a Space press whose click was dropped is clicked once", async () => {
    const { handle, button } = mount();
    const down = button("Move Milk down");
    let clicks = 0;
    down.addEventListener("click", () => (clicks += 1));
    down.focus();
    down.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    down.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    await tick();
    assert.equal(clicks, 1);
    handle.dispose();
});

test("a Space press that clicked as usual is not clicked again", async () => {
    const { handle, button } = mount();
    const down = button("Move Milk down");
    let clicks = 0;
    down.addEventListener("click", () => (clicks += 1));
    down.focus();
    down.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true }));
    down.dispatchEvent(new KeyboardEvent("keyup", { key: " ", bubbles: true }));
    down.click();
    await tick();
    assert.equal(clicks, 1);
    handle.dispose();
});

test("after dispose nothing is restored", async () => {
    const { list, handle, button } = mount();
    handle.dispose();
    const down = button("Move Milk down");
    down.focus();
    down.click();
    renderMove(list, down.parentElement);
    await tick();
    assert.equal(document.activeElement, document.body);
});
