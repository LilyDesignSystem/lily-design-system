// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { createSlideConfirmation } from "./slide-confirmation";
import { slidePosition, slideRtl } from "./slide-keys";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

function setup() {
    const button = document.createElement("button");
    document.body.append(button);
    // jsdom 31.3 throws, as a browser does, for a pointer that is not down; these ids are made up.
    button.setPointerCapture = () => {};
    const rect = vi
        .spyOn(button, "getBoundingClientRect")
        .mockReturnValue(new DOMRect(20, 10, 100, 20));
    const render = vi.fn();
    const slide = createSlideConfirmation(render);
    const point = (x: number, pointerId = 7) => ({
        currentTarget: button,
        clientX: 20 + x,
        clientY: 20,
        button: 0,
        pointerId,
        isPrimary: true,
        defaultPrevented: false,
    });
    const key = (key: string, init: KeyboardEventInit = {}) => ({
        currentTarget: button,
        key,
        repeat: false,
        altKey: false,
        ctrlKey: false,
        metaKey: false,
        defaultPrevented: false,
        preventDefault: vi.fn(),
        ...init,
    });
    return { button, rect, slide, render, point, key };
}

test("the first and last tenths include both boundaries and mirror in RTL", () => {
    const { button, slide, render, point } = setup();
    for (const rtl of [false, true]) {
        button.style.direction = rtl ? "rtl" : "ltr";
        const at = (x: number) => point(rtl ? 100 - x : x);
        slide.begin(at(10));
        for (const [x, value] of [
            [0, 0],
            [10.01, 1],
            [50, 50],
            [89.99, 99],
            [90, 100],
            [100, 100],
            [101, 0],
        ]) {
            slide.move(at(x));
            expect(render).toHaveBeenLastCalledWith(value);
        }
        expect(slide.release(at(90))).toBe(true);
        expect(slide.release(at(90))).toBe(false);
        expect(render).toHaveBeenLastCalledWith(0);
    }
});

test("invalid starts and collapsed tracks cannot confirm", () => {
    const { button, rect, slide, render, point } = setup();
    for (const start of [
        point(-1),
        point(11),
        { ...point(0), clientY: 9 },
        { ...point(0), isPrimary: false },
        { ...point(0), button: 2 },
        { ...point(0), defaultPrevented: true },
    ]) {
        slide.begin(start);
        expect(slide.release(point(95))).toBe(false);
    }
    button.disabled = true;
    slide.begin(point(0));
    button.disabled = false;
    for (const bounds of [new DOMRect(20, 10, 0, 20), new DOMRect(20, 10, 100, 0)]) {
        rect.mockReturnValue(bounds);
        slide.begin(point(0));
    }
    expect(render).not.toHaveBeenCalled();
});

test("a second pointer cannot steal or cancel capture, and Escape releases it once", () => {
    const { slide, button, render, key, point } = setup();
    const releasePointerCapture = vi.fn();
    const setPointerCapture = vi.fn();
    Object.assign(button, {
        setPointerCapture,
        hasPointerCapture: () => true,
        releasePointerCapture,
    });
    slide.begin(point(5));
    slide.begin(point(5, 9));
    slide.cancel(9);
    slide.move(point(100, 9));
    expect(slide.release(point(100, 9))).toBe(false);
    expect(setPointerCapture.mock.calls).toEqual([[7]]);
    slide.move(point(50));
    expect(slide.keyDown(key("Enter"), 10)).toBe(false);
    expect(render).toHaveBeenLastCalledWith(50);
    const escape = key("Escape");
    expect(slide.keyDown(escape, 10)).toBe(false);
    expect(escape.preventDefault).toHaveBeenCalledOnce();
    expect(render).toHaveBeenLastCalledWith(0);
    slide.cancel(7);
    expect(releasePointerCapture.mock.calls).toEqual([[7]]);
    expect(slide.release(point(100))).toBe(false);
});

test("stale or interrupted gestures cannot confirm on a later release", () => {
    const { slide, button, render, point } = setup();
    const other = document.createElement("button");
    for (const interrupt of [
        () => slide.cancel(7),
        () => slide.begin(point(50)),
        () => slide.begin({ ...point(0), defaultPrevented: true }),
        () => slide.move({ ...point(50), defaultPrevented: true }),
        () => slide.move({ ...point(50), currentTarget: other }),
        () => {
            button.disabled = true;
            slide.move(point(50));
            button.disabled = false;
        },
    ]) {
        slide.begin(point(0));
        slide.move(point(50));
        interrupt();
        expect(slide.release(point(95))).toBe(false);
        expect(render).toHaveBeenLastCalledWith(0);
    }
    for (const end of [
        point(85),
        { ...point(95), clientY: 31 },
        { ...point(95), button: 2 },
        { ...point(95), isPrimary: false },
        { ...point(95), currentTarget: other },
        { ...point(95), defaultPrevented: true },
    ]) {
        slide.begin(point(0));
        expect(slide.release(end)).toBe(false);
        expect(render).toHaveBeenLastCalledWith(0);
    }
    slide.begin(point(0));
    button.remove();
    expect(slide.release(point(95))).toBe(false);
});

test("capture failures discard ended contacts without swallowing unrelated errors", () => {
    const { slide, button, point, render } = setup();
    for (const error of [
        new DOMException("gone", "NotFoundError"),
        new Error("failure"),
        {},
        null,
        "failure",
    ]) {
        button.setPointerCapture = () => {
            throw error;
        };
        if (error instanceof DOMException) slide.begin(point(0));
        else expect(() => slide.begin(point(0))).toThrow();
        expect(slide.release(point(95))).toBe(false);
    }
    expect(render).not.toHaveBeenCalled();
});

test("keyboard progress requires deliberate fresh presses and respects cancellation", () => {
    const { slide, render, key, button } = setup();
    for (const init of [
        { isComposing: true },
        { keyCode: 229 },
        { metaKey: true },
        { altKey: true },
        { ctrlKey: true },
        { defaultPrevented: true },
    ]) {
        const event = { ...key("Enter"), ...init };
        expect(slide.keyDown(event, 10)).toBe(false);
        expect(event.preventDefault).not.toHaveBeenCalled();
    }
    for (const name of ["Tab", "Escape"]) {
        const event = key(name);
        expect(slide.keyDown(event, 10)).toBe(false);
        expect(event.preventDefault).not.toHaveBeenCalled();
    }
    for (const attr of ["aria-disabled", "inert"]) {
        document.body.setAttribute(attr, "true");
        expect(slide.keyDown(key("Enter"), 10)).toBe(false);
        document.body.removeAttribute(attr);
    }
    expect(render).not.toHaveBeenCalled();
    const held = key("Enter", { repeat: true });
    expect(slide.keyDown(held, 10)).toBe(false);
    expect(held.preventDefault).toHaveBeenCalledOnce();
    slide.keyDown(key("ArrowUp"), NaN);
    slide.keyDown(key("ArrowUp"), -1);
    slide.keyDown(key("ArrowDown"), 5);
    expect(render).toHaveBeenLastCalledWith(15);
    slide.keyDown(key("Escape"), 10);
    slide.keyDown(key("ArrowDown"), 10);
    expect(render).toHaveBeenLastCalledWith(0);
    button.style.direction = "rtl";
    slide.keyDown(key("ArrowLeft"), 50);
    slide.keyDown(key("ArrowRight"), 20);
    expect(render).toHaveBeenLastCalledWith(30);
    slide.keyDown(key("Home"), 1);
    expect(slide.keyDown(key("ArrowUp"), 50)).toBe(false);
    expect(slide.keyDown(key("ArrowUp"), 50)).toBe(true);
    for (const name of ["End", "Enter", " "]) expect(slide.keyDown(key(name), 10)).toBe(true);
    expect(render).toHaveBeenLastCalledWith(0);
});

test("a document without a window falls back to the enclosing direction", () => {
    const doc = document.implementation.createHTMLDocument();
    const button = doc.createElement("button");
    doc.body.dir = "rtl";
    doc.body.append(button);
    expect(slideRtl(button)).toBe(true);
    expect(slidePosition(new KeyboardEvent("keydown", { key: "ArrowLeft" }), button, 0, 10)).toBe(
        10,
    );
});

test("held keys never complete a slide at the final step", () => {
    const { button, key } = setup();
    for (const name of ["ArrowRight", "ArrowUp", "End", "Enter", " "]) {
        const held = key(name, { repeat: true });
        expect(slidePosition(held, button, 99, 1)).toBeUndefined();
        expect(held.preventDefault).toHaveBeenCalledOnce();
        expect(slidePosition(key(name), button, 99, 1)).toBe(100);
    }
});
