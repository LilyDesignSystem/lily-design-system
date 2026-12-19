// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { attachAutoResize, attachFieldAutoResize } from "./auto-resize";

let node: HTMLTextAreaElement;
let text = 40;
let width = 200;

beforeEach(() => {
    text = 40;
    width = 200;
    node = document.body.appendChild(document.createElement("textarea"));
    vi.spyOn(node, "scrollHeight", "get").mockImplementation(() => text);
    vi.spyOn(node, "clientWidth", "get").mockImplementation(() => width);
});

afterEach(() => {
    vi.unstubAllGlobals();
    node.remove();
});

test("fits the height to the text, again when asked, and gives the height back when stopped", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { refit, stop } = attachAutoResize(node);
    expect(node.style.height).toBe("40px");
    text = 20;
    refit();
    expect(node.style.height).toBe("20px");
    stop();
    expect(node.style.height).toBe("");
});

test("leaves the padding of a content-box field out, which scrollHeight counts", () => {
    node.style.cssText = "box-sizing: content-box; padding: 5px; border: 3px solid";
    attachAutoResize(node).stop();
    const { refit, stop } = attachAutoResize(node);
    refit();
    expect(node.style.height).toBe("30px");
    stop();
});

test("counts the borders of a border-box field, and refits when the width changes, not the height", () => {
    let notify = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
        "ResizeObserver",
        class {
            constructor(callback: () => void) {
                notify = callback;
            }
            observe() {}
            disconnect = disconnect;
        },
    );
    node.style.cssText = "box-sizing: border-box; border: 3px solid";
    const { stop } = attachAutoResize(node);
    expect(node.style.height).toBe("46px");
    text = 80;
    notify();
    expect(node.style.height).toBe("46px");
    width = 120;
    notify();
    expect(node.style.height).toBe("86px");
    stop();
    expect(disconnect).toHaveBeenCalledOnce();
});

test("a field refits on typing, and after its form is reset, until stopped", () => {
    vi.useFakeTimers();
    vi.stubGlobal("ResizeObserver", undefined);
    const form = document.body.appendChild(document.createElement("form"));
    form.append(node);
    const { stop } = attachFieldAutoResize(node);
    text = 60;
    node.dispatchEvent(new Event("input"));
    expect(node.style.height).toBe("60px");
    text = 20;
    form.reset();
    expect(node.style.height).toBe("60px");
    vi.runAllTimers();
    expect(node.style.height).toBe("20px");
    form.reset();
    stop();
    vi.runAllTimers();
    node.dispatchEvent(new Event("input"));
    form.reset();
    vi.runAllTimers();
    expect(node.style.height).toBe("");
    form.remove();
    vi.useRealTimers();
});

test("a field outside a form refits on typing", () => {
    const { refit, stop } = attachFieldAutoResize(node);
    text = 60;
    refit();
    expect(node.style.height).toBe("60px");
    stop();
    expect(node.style.height).toBe("");
});
