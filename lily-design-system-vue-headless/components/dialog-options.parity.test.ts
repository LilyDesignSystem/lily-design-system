// The dialogs' focus targets, heading level, dismissible and backdrop, as Svelte's (tasks.md P85-T16, P85-T26). jsdom has no
// layout, so the box is given here.
import { fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import type { Component } from "vue";

import AlertDialog from "./AlertDialog.vue";
import Dialog from "./Dialog.vue";
import Drawer from "./Drawer.vue";

const inside = [50, 50];
const outside = [5, 50];

afterEach(() => {
    document.body.innerHTML = "";
});

// By text, not role: the page behind an open modal is out of the accessibility tree.
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;
const BUTTONS = "<button>Delete</button><button>Cancel</button>";

// Opened after rendering: Testing Library moves what it rendered once, which would take focus out of an open dialog.
async function show(subject: Component, props: Record<string, unknown> = {}) {
    const opener = document.body.appendChild(document.createElement("button"));
    opener.textContent = "Open";
    const other = document.body.appendChild(document.createElement("button"));
    other.textContent = "Other";
    opener.focus();
    const names = subject === AlertDialog ? { title: "Delete?" } : { label: "Filters" };
    const view = render(subject, {
        props: { ...names, open: false, ...props },
        slots: { default: BUTTONS },
    });
    await view.rerender({ open: true });
    const dialog = document.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    const click = async ([x, y]: number[], [toX, toY]: number[]) => {
        await fireEvent(dialog, new MouseEvent("pointerdown", { clientX: x, clientY: y }));
        await fireEvent(dialog, new MouseEvent("click", { clientX: toX, clientY: toY }));
    };
    return { ...view, dialog, opener, other, click, updates: () => view.emitted()["update:open"] };
}

describe.each([
    ["Dialog", Dialog],
    ["AlertDialog", AlertDialog],
])("%s focus targets", (_name, subject) => {
    test("initialFocus takes focus on opening, and one outside the dialog is ignored", async () => {
        const first = await show(subject, { initialFocus: () => button("Cancel") });
        expect(document.activeElement).toBe(button("Cancel"));
        first.unmount();
        document.body.innerHTML = "";
        await show(subject, { initialFocus: () => button("Other") });
        expect(document.activeElement).toBe(button("Delete"));
    });

    test("returnFocus takes focus on closing; once it is gone, the opener does", async () => {
        const first = await show(subject, { returnFocus: () => button("Other") });
        await first.rerender({ open: false });
        expect(document.activeElement).toBe(first.other);
        first.unmount();
        document.body.innerHTML = "";
        const gone = document.createElement("button");
        const second = await show(subject, { returnFocus: gone });
        await second.rerender({ open: false });
        expect(document.activeElement).toBe(second.opener);
    });
});

// A browser's close() gives focus back to what had it before showModal(); jsdom has neither, so they are stood in here.
// The component then saw focus outside its dialog and left it on the opener, ignoring returnFocus (tasks.md P85-T16).
describe("with a browser that restores focus on close()", () => {
    const proto = HTMLDialogElement.prototype;
    const before = new WeakMap<HTMLDialogElement, HTMLElement>();
    beforeEach(() => {
        proto.showModal = function () {
            before.set(this, document.activeElement as HTMLElement);
            this.setAttribute("open", "");
        };
        proto.close = function () {
            this.removeAttribute("open");
            before.get(this)?.focus();
        };
    });
    afterEach(() => {
        delete (proto as Partial<HTMLDialogElement>).showModal;
        delete (proto as Partial<HTMLDialogElement>).close;
    });

    test.each([
        ["Dialog", Dialog],
        ["AlertDialog", AlertDialog],
    ])("%s returnFocus wins over the restored opener", async (_name, subject) => {
        const view = await show(subject, { returnFocus: () => button("Other") });
        await view.rerender({ open: false });
        expect(document.activeElement).toBe(view.other);
    });

    test("without returnFocus the opener has it", async () => {
        const view = await show(Dialog);
        await view.rerender({ open: false });
        expect(document.activeElement).toBe(view.opener);
    });
});

describe("AlertDialog", () => {
    test("the title is a paragraph, or a heading of the level asked for, and names the dialog either way", async () => {
        const { dialog, rerender } = await show(AlertDialog, {
            description: "This cannot be undone.",
        });
        const title = () => dialog.querySelector(".alert-dialog-content > .alert-dialog-title")!;
        expect(title().localName).toBe("p");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title().id);
        const description = dialog.querySelector(
            ".alert-dialog-content > .alert-dialog-description",
        )!;
        expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
        await rerender({ headingLevel: 2 });
        expect(screen.getByRole("heading", { level: 2, name: "Delete?" })).toBe(title());
        expect(dialog.getAttribute("aria-labelledby")).toBe(title().id);
    });

    test("Escape closes it once, and never when dismissible is false", async () => {
        const open = await show(AlertDialog);
        await fireEvent.keyDown(open.dialog, { key: "Escape" });
        expect(open.updates()).toEqual([[false]]);
        open.unmount();
        const fixed = await show(AlertDialog, { dismissible: false });
        await fireEvent.keyDown(fixed.dialog, { key: "Escape" });
        const cancel = new Event("cancel", { cancelable: true });
        await fireEvent(fixed.dialog, cancel);
        expect(cancel.defaultPrevented).toBe(true);
        expect(fixed.updates()).toBeUndefined();
    });
});

describe.each([
    ["Dialog", Dialog],
    ["Drawer", Drawer],
])("%s closeOnBackdrop", (_name, subject) => {
    test("a click on the backdrop closes it, a drag out of it does not", async () => {
        const { click, updates } = await show(subject, { closeOnBackdrop: true });
        await click(inside, outside);
        expect(updates()).toBeUndefined();
        await click(outside, outside);
        expect(updates()).toEqual([[false]]);
    });

    test("it is off by default", async () => {
        const { click, updates } = await show(subject);
        await click(outside, outside);
        expect(updates()).toBeUndefined();
    });
});

test("Dialog never closes by its backdrop when dismissible is false", async () => {
    const { click, updates } = await show(Dialog, { closeOnBackdrop: true, dismissible: false });
    await click(outside, outside);
    expect(updates()).toBeUndefined();
});
