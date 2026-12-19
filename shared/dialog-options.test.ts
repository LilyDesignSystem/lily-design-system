// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attachBackdropDismiss, focusChosen, returnTarget } from "./dialog-options";

afterEach(() => {
    document.body.innerHTML = "";
});

function page() {
    document.body.innerHTML = `<button id="opener">Open</button><dialog open><button id="in">In</button></dialog>`;
    const $ = (id: string) => document.getElementById(id)!;
    return { dialog: document.querySelector("dialog")!, opener: $("opener"), inside: $("in") };
}

describe("focus", () => {
    test("focusChosen focuses an element inside the dialog, given or found, and refuses any other", () => {
        const { dialog, opener, inside } = page();
        expect(focusChosen(dialog, undefined)).toBe(false);
        expect(focusChosen(dialog, () => null)).toBe(false);
        expect(focusChosen(dialog, opener)).toBe(false);
        expect(document.activeElement).toBe(document.body);
        expect(focusChosen(dialog, () => inside)).toBe(true);
        expect(document.activeElement).toBe(inside);
    });

    test("returnTarget is the chosen element while it is in the page, else the opener", () => {
        const { opener, inside } = page();
        expect(returnTarget(inside, opener)).toBe(inside);
        expect(returnTarget(() => inside, opener)).toBe(inside);
        expect(returnTarget(undefined, opener)).toBe(opener);
        inside.remove();
        expect(returnTarget(inside, opener)).toBe(opener);
        expect(returnTarget(null, null)).toBeNull();
    });
});

describe("attachBackdropDismiss", () => {
    function setup() {
        const { dialog, inside } = page();
        dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
        const close = vi.fn();
        const stop = attachBackdropDismiss(dialog, close);
        const fire = (type: string, [clientX, clientY]: number[], target: Element) =>
            target.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY }));
        const click = (from: number[], to: number[], target: Element = dialog) => {
            fire("pointerdown", from, target);
            fire("click", to, target);
        };
        return { click, close, fire, dialog, inside, stop };
    }
    const middle = [50, 50];

    test.each([[[5, 50]], [[150, 50]], [[50, 5]], [[50, 150]]])(
        "a press and click outside the box close it (%o)",
        (point) => {
            const { click, close } = setup();
            click(point, point);
            expect(close).toHaveBeenCalledOnce();
        },
    );

    test("a click inside, or a drag across the edge either way, does not", () => {
        const { click, close, fire, dialog, inside } = setup();
        click(middle, middle);
        click(middle, [5, 50]);
        click([5, 50], middle);
        // A press counts once, and a child drawn outside the box is not the backdrop.
        fire("click", [5, 50], dialog);
        click([5, 50], [5, 50], inside);
        expect(close).not.toHaveBeenCalled();
    });

    test("stops when told", () => {
        const { click, close, stop } = setup();
        stop();
        click([5, 50], [5, 50]);
        expect(close).not.toHaveBeenCalled();
    });
});
