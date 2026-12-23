// @vitest-environment jsdom
import { expect, test } from "vitest";
import { autosuggestKey, suggestionIndex } from "./autosuggest-keys";

function press(key: string, count = 3, wanted = true, active = 0, init: KeyboardEventInit = {}) {
    return autosuggestKey(new KeyboardEvent("keydown", { key, ...init }), count, wanted, active);
}

test("an empty value stays identifiable when results are reordered or removed", () => {
    const options = [{ value: "" }, { value: "甲" }];
    expect(suggestionIndex(options, undefined)).toBe(-1);
    expect(suggestionIndex(options, "")).toBe(0);
    expect(suggestionIndex(options.reverse(), "")).toBe(1);
    expect(suggestionIndex(options.slice(0, 1), "")).toBe(-1);
});

test("composition, shortcuts and cancelled keydowns leave the current result alone", () => {
    for (const init of [
        { isComposing: true },
        { keyCode: 229 },
        { ctrlKey: true },
        { metaKey: true },
    ])
        for (const key of ["ArrowDown", "Enter", "Escape"])
            expect(press(key, 3, true, 1, init)).toBeUndefined();
    const cancelled = new KeyboardEvent("keydown", { key: "Enter", cancelable: true });
    cancelled.preventDefault();
    expect(autosuggestKey(cancelled, 3, true, 1)).toBeUndefined();
});

test("only Escape withdraws a pending request", () => {
    expect(press("Escape", 0)).toEqual({ kind: "close" });
    expect(press("Escape", 0, false)).toBeUndefined();
    expect(press("ArrowDown", 0)).toBeUndefined();
    expect(press("Enter", 0)).toBeUndefined();
});

test("Alt opens without a highlight and closes only an open list", () => {
    const alt = { altKey: true };
    expect(press("ArrowDown", 3, false, -1, alt)).toEqual({ kind: "move", index: -1 });
    expect(press("ArrowDown", 0, false, -1, alt)).toBeUndefined();
    expect(press("ArrowDown", 3, true, 0, alt)).toBeUndefined();
    expect(press("ArrowUp", 3, true, 0, alt)).toEqual({ kind: "close" });
    expect(press("ArrowUp", 3, false, -1, alt)).toBeUndefined();
});

test("arrows wrap, while editing and submission require an open list with a valid choice", () => {
    for (const [key, open, active, index] of [
        ["ArrowDown", false, -1, 0],
        ["ArrowDown", true, 2, 0],
        ["ArrowUp", false, -1, 2],
        ["ArrowUp", true, 0, 2],
        ["ArrowUp", true, 2, 1],
        ["Home", true, 2, 0],
        ["End", true, 0, 2],
    ] as const)
        expect(press(key, 3, open, active)).toEqual({ kind: "move", index });
    for (const key of ["Home", "End", "Enter", "Tab"]) expect(press(key, 3, false)).toBeUndefined();
    for (const active of [-1, 3]) expect(press("Enter", 3, true, active)).toBeUndefined();
    expect(press("Enter", 3, true, 0)).toEqual({ kind: "choose" });
});
