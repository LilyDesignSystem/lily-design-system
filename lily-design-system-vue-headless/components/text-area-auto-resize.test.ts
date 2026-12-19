// TextAreaInput's autoResize, as Svelte's (tasks.md P87-T16); the measuring itself is tested in shared/auto-resize.test.ts.
import { render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import TextAreaInput from "./TextAreaInput.vue";

let text = 72;
beforeEach(() => {
    text = 72;
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(() => text);
    // jsdom's CSS.supports says yes to field-sizing, so make it say no to take the script path.
    vi.stubGlobal("CSS", { supports: () => false });
});

afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

const field = () => screen.getByRole("textbox") as HTMLTextAreaElement;

test("off by default: no attribute, no inline height", () => {
    render(TextAreaInput, { props: { label: "Notes", modelValue: "a" } });
    expect(field().hasAttribute("data-auto-resize")).toBe(false);
    expect(field().style.height).toBe("");
});

test("on: fits the text, refits when it changes, and stops when turned off", async () => {
    const { rerender } = render(TextAreaInput, {
        props: { label: "Notes", modelValue: "a", autoResize: true },
    });
    expect(field().hasAttribute("data-auto-resize")).toBe(true);
    expect(field().style.height).toBe("72px");
    text = 24;
    await rerender({ modelValue: "" });
    expect(field().style.height).toBe("24px");
    await rerender({ autoResize: false });
    expect(field().style.height).toBe("");
    await rerender({ autoResize: true });
    expect(field().style.height).toBe("24px");
});
