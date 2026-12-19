// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { attachAutoResize } from "./auto-resize";

let node: HTMLTextAreaElement;
let text = 40;
let width = 200;

beforeEach(() => {
    text = 40;
    width = 200;
    node = document.body.appendChild(document.createElement("textarea"));
    vi.spyOn(node, "scrollHeight", "get").mockImplementation(() => text);
    vi.spyOn(node, "clientWidth", "get").mockImplementation(() => width);
    // jsdom's CSS.supports says yes to field-sizing, so make it say no to take the script path.
    vi.stubGlobal("CSS", { supports: () => false });
});

afterEach(() => {
    vi.unstubAllGlobals();
    node.remove();
});

test("uses field-sizing where the browser has it, and fits nothing by script", () => {
    vi.stubGlobal("CSS", { supports: (property: string) => property === "field-sizing" });
    const { refit, stop } = attachAutoResize(node);
    refit();
    expect(node.style.getPropertyValue("field-sizing")).toBe("content");
    expect(node.style.height).toBe("");
    stop();
    expect(node.style.getPropertyValue("field-sizing")).toBe("");
});

test("without it fits the height to the text, again when asked, and gives the height back when stopped", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { refit, stop } = attachAutoResize(node);
    expect(node.style.height).toBe("40px");
    text = 20;
    refit();
    expect(node.style.height).toBe("20px");
    stop();
    expect(node.style.height).toBe("");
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
