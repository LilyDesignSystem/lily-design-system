// @vitest-environment jsdom
import { afterEach, describe, expect, test } from "vitest";

import { clearOnEscape } from "./search-escape";

afterEach(() => {
    document.body.innerHTML = "";
});

/** A search field holding "ward", with the listener; presses a key and says what the field and event did. */
function field(markup = `<input type="search">`) {
    document.body.innerHTML = markup;
    const input = document.querySelector("input")!;
    input.value = "ward";
    input.addEventListener("keydown", clearOnEscape);
    let inputs = 0;
    let outside = 0;
    input.addEventListener("input", () => (inputs += 1));
    document.body.addEventListener("keydown", () => (outside += 1), { once: true });
    const press = (init: KeyboardEventInit & { keyCode?: number } = {}) => {
        const event = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        input.dispatchEvent(event);
        return { prevented: event.defaultPrevented, value: input.value, inputs, outside };
    };
    return { input, press };
}

describe("clearOnEscape", () => {
    test("clears the text, fires input and stops there", () => {
        expect(field().press()).toEqual({ prevented: true, value: "", inputs: 1, outside: 0 });
    });

    test("passes through on an empty field", () => {
        const { input, press } = field();
        input.value = "";
        expect(press()).toEqual({ prevented: false, value: "", inputs: 0, outside: 1 });
    });

    test.each([
        ["another key", { key: "a" }],
        ["a composing input method", { isComposing: true }],
        ["an input method's key code", { keyCode: 229 }],
        ["a held key", { repeat: true }],
    ])("leaves %s alone", (_name, init) => {
        expect(field().press(init)).toEqual({
            prevented: false,
            value: "ward",
            inputs: 0,
            outside: 1,
        });
    });

    test.each([
        ["a disabled field", `<input type="search" disabled>`],
        ["a field in a disabled fieldset", `<fieldset disabled><input type="search"></fieldset>`],
        ["a read-only field", `<input type="search" readonly>`],
    ])("leaves %s alone", (_name, markup) => {
        expect(field(markup).press()).toEqual({
            prevented: false,
            value: "ward",
            inputs: 0,
            outside: 1,
        });
    });
});
