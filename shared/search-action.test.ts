// @vitest-environment jsdom
import { expect, it, vi } from "vitest";
import { searchValue } from "./search-action.js";

const enter = (init: KeyboardEventInit = {}) =>
    new KeyboardEvent("keydown", { key: "Enter", cancelable: true, ...init });

it("only an available field handles Enter, including inside disabled fieldsets", () => {
    const group = document.createElement("fieldset");
    const input = group.appendChild(document.createElement("input"));
    const validity = vi.spyOn(input, "reportValidity");
    const key = enter();
    expect(searchValue(null, key)).toBeUndefined();
    group.disabled = true;
    expect(searchValue(input, key)).toBeUndefined();
    expect(key.defaultPrevented).toBe(false);
    group.disabled = false;
    const cancelled = enter();
    cancelled.preventDefault();
    for (const event of [
        cancelled,
        enter({ key: "a" }),
        enter({ isComposing: true }),
        enter({ keyCode: 229 }),
    ]) {
        expect(searchValue(input, event)).toBeUndefined();
    }
    expect(validity).not.toHaveBeenCalled();
    expect(searchValue(input, key)).toBe("");
    expect(key.defaultPrevented).toBe(true);
});

it("Enter consumes an invalid query without submitting the form, click validates too", () => {
    const field = document.createElement("input");
    field.value = "  東京  ";
    field.setCustomValidity("Choose a suggestion");
    const key = enter();
    expect(searchValue(field, key)).toBeUndefined();
    expect(key.defaultPrevented).toBe(true);
    const click = new MouseEvent("click", { cancelable: true });
    expect(searchValue(field, click)).toBeUndefined();
    field.setCustomValidity("");
    expect(searchValue(field, click)).toBe(field.value);
    expect(click.defaultPrevented).toBe(false);
    click.preventDefault();
    expect(searchValue(field, click)).toBeUndefined();
});

it("recognizes composition through a wrapped keyboard event", () => {
    const field = document.createElement("input");
    const event = {
        type: "keydown",
        defaultPrevented: false,
        preventDefault: vi.fn(),
        nativeEvent: enter({ keyCode: 229 }),
    };
    expect(searchValue(field, event)).toBeUndefined();
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(searchValue(field, { ...event, nativeEvent: enter() })).toBe("");
    expect(event.preventDefault).toHaveBeenCalledOnce();
});
