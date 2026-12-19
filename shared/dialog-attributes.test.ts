// @vitest-environment jsdom
import { beforeEach, describe, expect, test, vi } from "vitest";

import { attachDialogAttributes } from "./dialog-attributes";

let dialog: HTMLDialogElement;
let close: ReturnType<typeof vi.fn<() => void>>;
let stop: () => void;

beforeEach(() => {
    document.body.innerHTML = `<button id="opener">Open</button><button id="other">Other</button><dialog open></dialog>`;
    dialog = document.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    close = vi.fn<() => void>();
    stop = attachDialogAttributes(dialog, close);
    document.getElementById("opener")!.focus();
});

const clickBackdrop = () => {
    for (const type of ["pointerdown", "click"])
        dialog.dispatchEvent(new MouseEvent(type, { clientX: 5, clientY: 50 }));
};
const closed = () => {
    dialog.removeAttribute("open");
    dialog.dispatchEvent(new Event("close"));
};

describe("data-close-on-backdrop", () => {
    test("off without it, on with it, and never when data-dismissible is false", () => {
        clickBackdrop();
        expect(close).not.toHaveBeenCalled();
        dialog.setAttribute("data-close-on-backdrop", "");
        clickBackdrop();
        expect(close).toHaveBeenCalledOnce();
        dialog.setAttribute("data-dismissible", "false");
        clickBackdrop();
        expect(close).toHaveBeenCalledOnce();
    });
});

describe("data-return-focus", () => {
    test("names the element focused on closing; without it, or with one gone, focus is left alone", () => {
        closed();
        expect(document.activeElement!.id).toBe("opener");
        dialog.setAttribute("data-return-focus", "gone");
        closed();
        expect(document.activeElement!.id).toBe("opener");
        dialog.setAttribute("data-return-focus", "other");
        closed();
        expect(document.activeElement!.id).toBe("other");
    });

    test("a late close event leaves a dialog opened again alone", () => {
        dialog.setAttribute("data-return-focus", "other");
        dialog.dispatchEvent(new Event("close"));
        expect(document.activeElement!.id).toBe("opener");
    });
});

test("stops when told", () => {
    dialog.setAttribute("data-close-on-backdrop", "");
    dialog.setAttribute("data-return-focus", "other");
    stop();
    clickBackdrop();
    closed();
    expect(close).not.toHaveBeenCalled();
    expect(document.activeElement!.id).toBe("opener");
});
