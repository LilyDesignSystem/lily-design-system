// @vitest-environment jsdom
import { expect, test } from "vitest";
import { pinEntry, pinKey, pinSlots } from "./pin-keys";

test("a resized PIN preserves gaps and drops digits beyond the new end", () => {
    const resized = pinSlots("1x34", 3);
    expect(resized).toEqual(["1", "", "3"]);
    expect(pinSlots(resized, 4)).toEqual(["1", "", "3", ""]);
});

test("autofill fits the remaining boxes without collapsing gaps or changing the old value", () => {
    const current = ["", "2", "3", "4"];
    expect(pinEntry(current, 1, "6789")).toEqual(["", "6", "7", "8"]);
    expect(pinEntry(current, 2, "")).toEqual(["", "2", "", "4"]);
    expect(current).toEqual(["", "2", "3", "4"]);
});

test("only handled keys are cancelled, with physical arrows reversed in RTL", () => {
    const field = document.createElement("input");
    document.body.append(field);
    const key = (key: string, init: KeyboardEventInit = {}, cancelled = false) => {
        const event = new KeyboardEvent("keydown", { key, cancelable: true, ...init });
        if (cancelled) event.preventDefault();
        return [pinKey(event, field, 1, 3), event.defaultPrevented];
    };
    try {
        expect(key("Backspace")).toEqual(["Backspace", true]);
        expect(key("ArrowLeft")).toEqual([0, true]);
        expect(key("ArrowRight")).toEqual([2, true]);
        expect(key("Enter")).toEqual([undefined, false]);
        expect(key("Backspace", {}, true)).toEqual([undefined, true]);
        for (const init of [
            { ctrlKey: true },
            { altKey: true },
            { metaKey: true },
            { shiftKey: true },
            { isComposing: true },
            { keyCode: 229 },
        ])
            expect(key("ArrowLeft", init)).toEqual([undefined, false]);
        field.style.direction = "rtl";
        expect(key("ArrowLeft")).toEqual([2, true]);
        expect(key("ArrowRight")).toEqual([0, true]);
        field.readOnly = true;
        expect(key("Backspace")).toEqual([undefined, false]);
        field.readOnly = false;
        field.disabled = true;
        expect(key("Backspace")).toEqual([undefined, false]);
    } finally {
        field.remove();
    }
});

test("arrows stop at both ends", () => {
    const field = document.createElement("input");
    for (const [key, index] of [
        ["ArrowLeft", 0],
        ["ArrowRight", 2],
    ] as const) {
        const event = new KeyboardEvent("keydown", { key, cancelable: true });
        expect(pinKey(event, field, index, 3)).toBeUndefined();
        expect(event.defaultPrevented).toBe(false);
    }
});
