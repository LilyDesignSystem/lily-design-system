// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { tileMapKeydown } from "./tile-map-keys";

afterEach(() => document.body.replaceChildren());

function mount() {
    const root = document.body.appendChild(document.createElement("div"));
    root.className = "tile-map";
    root.tabIndex = 0;
    root.addEventListener("keydown", (event) => tileMapKeydown(root, event));
    function tile(left: number, top: number) {
        const el = root.appendChild(document.createElement("button"));
        el.dataset.tile = "";
        el.getBoundingClientRect = vi.fn(() => new DOMRect(left, top, 10, 10));
        return el;
    }
    function press(target: Element, key: string, init: KeyboardEventInit = {}) {
        const event = new KeyboardEvent("keydown", {
            bubbles: true,
            cancelable: true,
            key,
            ...init,
        });
        target.dispatchEvent(event);
        return event.defaultPrevented;
    }
    return { root, tile, press };
}

test("the adjacent row wins before centre distance, and ties keep DOM order", () => {
    const { root, tile, press } = mount();
    expect(press(root, "ArrowRight")).toBe(false);
    const start = tile(20, 0);
    const far = tile(20, 40);
    const left = tile(0, 20);
    const near = tile(19, 20);
    const tied = tile(21, 20);
    const last = tile(30, 60);
    expect(press(root, "ArrowDown")).toBe(false);
    expect(press(root, "ArrowRight")).toBe(true);
    expect(document.activeElement).toBe(start);
    press(start, "ArrowDown");
    expect(document.activeElement).toBe(near);
    for (const el of [start, far, left, near, tied, last])
        expect(el.getBoundingClientRect).toHaveBeenCalledTimes(1);
    press(near, "ArrowUp");
    expect(document.activeElement).toBe(start);
    press(start, "ArrowUp");
    press(start, "ArrowLeft");
    expect(document.activeElement).toBe(start);
    last.focus();
    press(last, "ArrowRight");
    expect(document.activeElement).toBe(last);
    press(last, "ArrowLeft");
    expect(document.activeElement).toBe(tied);
});

test("skip unavailable places and leave nested maps, filters and native key combinations alone", () => {
    const { root, tile, press } = mount();
    const first = tile(0, 0);
    const disabled = tile(1, 0);
    disabled.setAttribute("aria-disabled", "true");
    tile(2, 0).disabled = true;
    tile(3, 0).hidden = true;
    root.insertAdjacentHTML(
        "beforeend",
        '<div class="tile-map"><button data-tile></button></div><input>',
    );
    const next = tile(4, 0);
    expect(press(root.querySelector("input")!, "ArrowRight")).toBe(false);
    expect(press(root.querySelector(".tile-map button")!, "ArrowRight")).toBe(false);
    expect(press(disabled, " ")).toBe(true);
    expect(press(disabled, "Enter")).toBe(true);
    expect(press(disabled, "ArrowRight")).toBe(false);
    expect(press(root, "ArrowLeft")).toBe(true);
    for (const init of [
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ])
        expect(press(first, "ArrowRight", init)).toBe(false);
    first.addEventListener("keydown", (e) => e.preventDefault(), { once: true });
    press(first, "ArrowRight");
    expect(press(first, "Tab")).toBe(false);
    expect(document.activeElement).toBe(first);
    press(first, "ArrowRight");
    expect(document.activeElement).toBe(next);
    const activation = vi.fn();
    root.addEventListener("tile-activate", activation);
    press(next, "Enter");
    press(next, " ");
    press(next, " ", { repeat: true });
    expect(activation).toHaveBeenCalledTimes(2);
    press(next, "Escape");
    expect(document.activeElement).toBe(document.body);
});
