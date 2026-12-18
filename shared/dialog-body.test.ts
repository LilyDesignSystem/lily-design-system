// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { firstField, watchScrollingBody } from "./dialog-body.js";

const dialog = (html: string) => {
    document.body.innerHTML = `<dialog><button id="close">Close</button>
        <div class="record-editor-dialog-body">${html}</div></dialog>`;
    return document.querySelector("dialog")!;
};
const first = (html: string) => firstField(dialog(html))?.id;

describe("firstField", () => {
    test("the body's first control, not the close button, a hidden input or a disabled one", () => {
        expect(first('<input type="hidden" id="h"><input disabled id="d"><input id="n">')).toBe(
            "n",
        );
        expect(first("<p>Nothing to fill in</p>")).toBeUndefined();
    });

    test("an element with autofocus wins", () => {
        expect(first('<input id="n"><input id="a" autofocus>')).toBe("a");
    });

    test("a radio group is entered at its checked radio, or its first", () => {
        const radio = (id: string, more = "") =>
            `<input type="radio" name="sex" id="${id}" ${more}>`;
        expect(first(radio("f") + radio("m", "checked"))).toBe("m");
        expect(first(radio("f") + radio("m"))).toBe("f");
        expect(first(radio("f") + radio("m", "checked disabled"))).toBe("f");
        expect(first('<input type="radio" id="alone"><input id="n">')).toBe("alone");
    });

    test("a closed section is entered at its summary", () => {
        expect(
            first('<details><summary id="s">A</summary><input id="n"></details><input id="after">'),
        ).toBe("s");
        expect(first('<details><input id="n"></details><input id="after">')).toBe("after");
    });
});

describe("watchScrollingBody", () => {
    const observers = new Set<() => void>();
    beforeEach(() =>
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(private readonly callback: () => void) {}
                observe() {
                    observers.add(this.callback);
                }
                disconnect() {
                    observers.delete(this.callback);
                }
            },
        ),
    );
    afterEach(() => vi.unstubAllGlobals());
    const names = ["tabindex", "role", "aria-labelledby", "data-scrollable"];
    const given = (body: HTMLElement) => names.map((name) => body.getAttribute(name));
    const size = (body: HTMLElement, sizes: Record<string, number>) => {
        for (const [name, value] of Object.entries(sizes))
            Object.defineProperty(body, name, { configurable: true, value });
        for (const run of observers) run();
    };

    test("a body is a named tab stop only while it overflows, either way, and watched until stopped", () => {
        const body = dialog("<p>Long</p>").querySelector("div")!;
        const stop = watchScrollingBody(body, "heading");
        expect(given(body)).toEqual([null, null, null, null]);
        size(body, { scrollHeight: 900, clientHeight: 300 });
        expect(given(body)).toEqual(["0", "region", "heading", ""]);
        size(body, { scrollHeight: 300 });
        expect(given(body)).toEqual([null, null, null, null]);
        size(body, { scrollWidth: 900, clientWidth: 300 });
        expect(given(body)).toEqual(["0", "region", "heading", ""]);
        stop();
        expect(observers.size).toBe(0);
    });

    test("with no ResizeObserver it is checked once", () => {
        vi.stubGlobal("ResizeObserver", undefined);
        const body = dialog("<p>Long</p>").querySelector("div")!;
        size(body, { scrollHeight: 900, clientHeight: 300 });
        watchScrollingBody(body, "heading")();
        expect(given(body)).toEqual(["0", "region", "heading", ""]);
    });
});
