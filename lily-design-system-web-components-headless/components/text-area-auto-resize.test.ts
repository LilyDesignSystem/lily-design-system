// TextAreaInput's autoResize, as Svelte's (tasks.md P87-T16); the measuring itself is tested in shared/auto-resize.test.ts.
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { TextAreaInput } from "./text-area-input.js";

if (!customElements.get("lily-text-area-input"))
    customElements.define("lily-text-area-input", TextAreaInput);

let text = 72;
beforeEach(() => {
    text = 72;
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(() => text);
    // jsdom's CSS.supports says yes to field-sizing, so make it say no to take the script path.
    vi.stubGlobal("CSS", { supports: () => false });
});

afterEach(() => {
    document.body.innerHTML = "";
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function show(attributes = "") {
    document.body.innerHTML = `<lily-text-area-input label="Notes" value="a" ${attributes}></lily-text-area-input>`;
    const host = document.querySelector<TextAreaInput>("lily-text-area-input")!;
    return { host, field: host.querySelector("textarea")! };
}

test("off by default: no attribute, no inline height", () => {
    const { field } = show();
    expect(field.hasAttribute("data-auto-resize")).toBe(false);
    expect(field.style.height).toBe("");
});

test("on: fits the text, refits on typing and on a new value, and stops when turned off", () => {
    const { host, field } = show("auto-resize");
    expect(field.hasAttribute("data-auto-resize")).toBe(true);
    expect(field.hasAttribute("auto-resize")).toBe(false);
    expect(field.style.height).toBe("72px");
    text = 24;
    field.dispatchEvent(new Event("input", { bubbles: true }));
    expect(field.style.height).toBe("24px");
    text = 48;
    host.value = "b";
    expect(field.style.height).toBe("48px");
    host.removeAttribute("auto-resize");
    expect(field.style.height).toBe("");
});

test("stops while out of the page, and fits again when put back", () => {
    const { host, field } = show("auto-resize");
    host.remove();
    expect(field.style.height).toBe("");
    document.body.append(host);
    expect(field.style.height).toBe("72px");
});
