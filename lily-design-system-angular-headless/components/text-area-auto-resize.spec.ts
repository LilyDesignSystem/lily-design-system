// TextAreaInput's autoResize, as Svelte's (tasks.md P87-T16); the measuring itself is tested in shared/auto-resize.test.ts.
import { TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { TextAreaInput } from "./TextAreaInput";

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

function show(inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(TextAreaInput);
    const set = (values: Record<string, unknown>) => {
        for (const [name, value] of Object.entries(values))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        TestBed.tick();
    };
    set({ label: "Notes", value: "a", ...inputs });
    return { set, field: fixture.nativeElement.querySelector("textarea") as HTMLTextAreaElement };
}

test("off by default: no attribute, no inline height", () => {
    const { field } = show({});
    expect(field.hasAttribute("data-auto-resize")).toBe(false);
    expect(field.style.height).toBe("");
});

test("on: fits the text, refits when it changes, and stops when turned off", () => {
    const { field, set } = show({ autoResize: true });
    expect(field.hasAttribute("data-auto-resize")).toBe(true);
    expect(field.style.height).toBe("72px");
    text = 24;
    set({ value: "" });
    expect(field.style.height).toBe("24px");
    set({ autoResize: false });
    expect(field.style.height).toBe("");
});
