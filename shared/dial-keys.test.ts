// @vitest-environment jsdom
import { expect, test } from "vitest";
import { dialKey, dialPercent, dialValue } from "./dial-keys";

function press(
    key: string,
    value: number,
    step: number,
    options: KeyboardEventInit = {},
    rtl = false,
    mode: "dial" | "slider" = "dial",
) {
    const dial = document.createElement("div");
    if (rtl) dial.style.direction = "rtl";
    const event = new KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
        ...options,
    });
    document.body.append(dial);
    try {
        dial.dispatchEvent(event);
        return {
            next: dialKey(event, dial, value, 0, 10, step, mode),
            consumed: event.defaultPrevented,
        };
    } finally {
        dial.remove();
    }
}

test("fractional steps preserve extra starting precision and scientific notation", () => {
    expect(press("ArrowUp", 0.15, 0.1).next).toBe(0.25);
    expect(press("ArrowUp", 2e-7, 1e-7, { shiftKey: true }).next).toBe(1.2e-6);
    expect(press("ArrowDown", 2, NaN).next).toBe(1);
});

test("a handled arrow at the limit consumes the key without emitting a change", () => {
    expect(press("ArrowUp", 10, 1)).toEqual({ next: undefined, consumed: true });
    expect(press("ArrowUp", 9.5, 1).next).toBe(10);
    expect(dialValue(NaN, 1, 10)).toBe(1);
});

test("only horizontal direction changes in right-to-left text", () => {
    expect(press("ArrowRight", 5, 1, {}, true).next).toBe(4);
    expect(press("ArrowUp", 5, 1, {}, true).next).toBe(6);
});

test("composition and modified shortcuts stay available to the browser", () => {
    for (const options of [
        { isComposing: true },
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
    ]) {
        expect(press("ArrowLeft", 4, 1, options)).toEqual({ next: undefined, consumed: false });
    }
});

test("Home and End use the bounds and unrelated keys stay available", () => {
    expect(press("Home", 4, 3)).toEqual({ next: 0, consumed: true });
    expect(press("End", 4, 3)).toEqual({ next: 10, consumed: true });
    expect(press("PageUp", 4, 3)).toEqual({ next: undefined, consumed: false });
    expect(dialValue(2.5, 1, 5)).toBe(2.5);
});

test("left steps below the precision supported by toFixed", () => {
    expect(press("ArrowLeft", 2e-110, 1e-110)).toEqual({ next: 1e-110, consumed: true });
});

test("retired, disabled and composing controls let the browser keep its keys", () => {
    const group = document.createElement("div");
    const dial = group.appendChild(document.createElement("div"));
    for (const attribute of ["hidden", "inert", "aria-disabled"]) {
        group.setAttribute(attribute, "true");
        const event = new KeyboardEvent("keydown", { key: "Home", cancelable: true });
        dial.dispatchEvent(event);
        expect(dialKey(event, dial, 3, 0, 10, 1)).toBeUndefined();
        expect(event.defaultPrevented).toBe(false);
        group.removeAttribute(attribute);
    }
    expect(press("ArrowUp", 4, 1, { keyCode: 229 })).toEqual({ next: undefined, consumed: false });
});

test("a slider takes ten steps per page and one per arrow even with Shift", () => {
    const slide = (key: string, shiftKey = false) =>
        press(key, 1.1, 0.1, { shiftKey }, true, "slider");
    expect(slide("PageUp")).toEqual({ next: 2.1, consumed: true });
    expect(slide("PageDown", true)).toEqual({ next: 0.1, consumed: true });
    expect(slide("ArrowLeft", true)).toEqual({ next: 1.2, consumed: true });
    expect(slide("ArrowDown")).toEqual({ next: 1, consumed: true });
    expect(slide("Tab")).toEqual({ next: undefined, consumed: false });
    expect(press("PageDown", 2, 1)).toEqual({ next: undefined, consumed: false });
});

test("dialPercent is the position within the range, to four places, and 0 for a range of one point", () => {
    expect(dialPercent(30, 20, 60)).toBe(25);
    expect(dialPercent(31, 20, 60)).toBe(27.5);
    expect(dialPercent(1, 0, 3)).toBe(33.3333);
    expect(dialPercent(5, 5, 5)).toBe(0);
});
