// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { attachSplitView, attachSplitter, splitterValue } from "./widget-keys";

afterEach(() => document.body.replaceChildren());
function divider() {
    const node = document.createElement("div");
    node.setAttribute("role", "separator");
    node.setAttribute("aria-valuenow", "55");
    node.tabIndex = 0;
    document.body.append(node);
    return node;
}
function key(el: Element, key: string, init: KeyboardEventInit = {}) {
    return !el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
}
function start(el: Element) {
    const e = new MouseEvent("pointerdown", { bubbles: true, cancelable: true });
    Object.defineProperty(e, "pointerId", { value: 7 });
    el.dispatchEvent(e);
}

test("invalid increments do not replace a working divider binding", () => {
    const el = divider();
    const stop = attachSplitter(el, { step: 5 });
    for (const step of [0, -1, Infinity, NaN])
        expect(() => attachSplitter(el, { step })).toThrow(RangeError);
    key(el, "ArrowRight");
    expect(el.getAttribute("aria-valuenow")).toBe("60");
    stop();
});

test("a missing numeric position falls back to the midpoint within the supplied bounds", () => {
    expect(splitterValue(NaN)).toBe(50);
    expect(splitterValue(Infinity, 60, 80)).toBe(60);
});

test("an Enter press toggles once and leaves nested controls and composition alone", () => {
    const el = divider();
    const button = document.createElement("button");
    el.append(button);
    const onCommit = vi.fn();
    const stop = attachSplitter(el, { onCommit });
    expect(key(button, "Enter")).toBe(false);
    expect(key(el, "Enter", { isComposing: true })).toBe(false);
    expect(key(el, "Enter")).toBe(true);
    expect(key(el, "Enter", { repeat: true })).toBe(true);
    expect(onCommit.mock.calls).toEqual([[0]]);
    key(el, "Enter");
    expect(onCommit.mock.calls).toEqual([[0], [55]]);
    stop();
});

test("a synchronous unmount on focus never captures the pointer", () => {
    const el = divider();
    el.setPointerCapture = vi.fn();
    const stop = attachSplitter(el);
    el.addEventListener("focus", stop);
    start(el);
    expect(el.setPointerCapture).not.toHaveBeenCalled();
});

test("replacing the binding releases capture once and older cleanup leaves its successor active", () => {
    const el = divider();
    el.hasPointerCapture = () => true;
    el.setPointerCapture = vi.fn();
    el.releasePointerCapture = vi.fn();
    const first = attachSplitter(el);
    start(el);
    const second = attachSplitter(el, { step: 4 });
    first();
    expect(el.releasePointerCapture).toHaveBeenCalledExactlyOnceWith(7);
    key(el, "ArrowRight");
    expect(el.getAttribute("aria-valuenow")).toBe("59");
    second();
});

test("a split view follows a wrapped divider, ignores panel separators and drops old listeners", () => {
    const root = document.createElement("div");
    root.innerHTML =
        '<section class="split-view-primary"><div role="separator"></div></section><div></div><aside><div role="separator" aria-valuenow="25"><span></span></div></aside><section class="split-view-secondary"><div role="separator"></div></section>';
    document.body.append(root);
    const slot = root.querySelector("aside")!;
    const el = slot.firstElementChild as HTMLElement;
    const onChange = vi.fn(),
        onCommit = vi.fn();
    const view = attachSplitView(root, { onChange, onCommit });
    expect(root.dataset.splitPercent).toBe("25");
    for (const type of ["splitter-change", "splitter-commit"])
        el.firstElementChild!.dispatchEvent(
            new CustomEvent(type, { bubbles: true, detail: { value: 70 } }),
        );
    expect(root.dataset.splitPercent).toBe("25");
    key(el, "ArrowRight");
    expect(onChange.mock.calls).toEqual([[26]]);
    expect(onCommit.mock.calls).toEqual([[26]]);
    slot.remove();
    view.refresh();
    expect(key(el, "ArrowRight")).toBe(false);
    const next = divider();
    root.append(next);
    view.refresh();
    expect(root.dataset.splitPercent).toBe("55");
    view();
});

test("a custom divider owns its units, step and keyboard bindings before and after view cleanup", () => {
    const root = document.createElement("div");
    const el = divider();
    root.append(el);
    const stop = attachSplitter(el, { unitSize: 2, step: 3 });
    const view = attachSplitView(root);
    el.setAttribute("aria-valuenow", "23");
    view.refresh();
    expect(root.dataset.splitPercent).toBe("23");
    expect(el.style.getPropertyValue("--splitter-position")).toBe("46px");
    key(el, "ArrowRight");
    expect(root.dataset.splitPercent).toBe("26");
    view();
    key(el, "ArrowRight");
    expect(el.getAttribute("aria-valuenow")).toBe("29");
    expect(root.dataset.splitPercent).toBe("26");
    stop();
});
