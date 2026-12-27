// The dialogs' focus targets, heading level, dismissible and backdrop, as Svelte's (tasks.md P85-T16, P85-T26). jsdom has no
// layout, so the box is given here.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal, flush, type Component } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";
import Drawer from "./Drawer";

const inside = [50, 50];
const outside = [5, 50];

afterEach(() => {
    document.body.innerHTML = "";
});

// By text, not role: the page behind an open modal is out of the accessibility tree.
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;

function show(subject: unknown, props: Record<string, unknown> = {}) {
    const Subject = subject as Component<Record<string, unknown>>;
    const opener = document.body.appendChild(document.createElement("button"));
    opener.textContent = "Open";
    const other = document.body.appendChild(document.createElement("button"));
    other.textContent = "Other";
    opener.focus();
    const names = subject === AlertDialog ? { title: "Delete?" } : { label: "Filters" };
    const onChange = vi.fn();
    const [open, setOpen] = createSignal(true);
    const view = render(() => (
        <Subject
            {...names}
            {...props}
            open={open()}
            onChange={onChange}
        >
            <button>Delete</button>
            <button>Cancel</button>
        </Subject>
    ));
    const dialog = document.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    const click = ([x, y]: number[], [toX, toY]: number[]) => {
        dialog.dispatchEvent(new MouseEvent("pointerdown", { clientX: x, clientY: y }));
        dialog.dispatchEvent(new MouseEvent("click", { clientX: toX, clientY: toY }));
        flush();
    };
    const close = () => {
        setOpen(false);
        flush();
    };
    return { ...view, dialog, opener, other, click, close, onChange };
}

describe.each([
    ["Dialog", Dialog],
    ["AlertDialog", AlertDialog],
])("%s focus targets", (_name, subject) => {
    test("initialFocus takes focus on opening, and one outside the dialog is ignored", () => {
        const first = show(subject, { initialFocus: () => button("Cancel") });
        expect(document.activeElement).toBe(button("Cancel"));
        first.unmount();
        document.body.innerHTML = "";
        show(subject, { initialFocus: () => button("Other") });
        expect(document.activeElement).toBe(button("Delete"));
    });

    test("returnFocus takes focus on closing; once it is gone, the opener does", () => {
        const first = show(subject, { returnFocus: () => button("Other") });
        first.close();
        expect(document.activeElement).toBe(first.other);
        first.unmount();
        document.body.innerHTML = "";
        const second = show(subject, { returnFocus: document.createElement("button") });
        second.close();
        expect(document.activeElement).toBe(second.opener);
    });
});

describe("AlertDialog", () => {
    test("the title is a paragraph by default and names the dialog", () => {
        const { dialog } = show(AlertDialog, { description: "This cannot be undone." });
        const title = dialog.querySelector(".alert-dialog-content > .alert-dialog-title")!;
        expect(title.localName).toBe("p");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
        const description = dialog.querySelector(
            ".alert-dialog-content > .alert-dialog-description",
        )!;
        expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
    });

    test("headingLevel makes the title a heading, with the same class and id", () => {
        const { dialog } = show(AlertDialog, { headingLevel: 2 });
        const title = screen.getByRole("heading", { level: 2, name: "Delete?" });
        expect(title.className).toBe("alert-dialog-title");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    });

    test("Escape closes it once, and never when dismissible is false", () => {
        const open = show(AlertDialog);
        fireEvent.keyDown(open.dialog, { key: "Escape" });
        expect(open.onChange.mock.calls).toEqual([[false]]);
        open.unmount();
        const fixed = show(AlertDialog, { dismissible: false });
        fireEvent.keyDown(fixed.dialog, { key: "Escape" });
        const cancel = new Event("cancel", { cancelable: true });
        fixed.dialog.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
        expect(fixed.onChange).not.toHaveBeenCalled();
    });
});

describe.each([
    ["Dialog", Dialog],
    ["Drawer", Drawer],
])("%s closeOnBackdrop", (_name, subject) => {
    test("a click on the backdrop closes it, a drag out of it does not", () => {
        const { click, onChange } = show(subject, { closeOnBackdrop: true });
        click(inside, outside);
        expect(onChange).not.toHaveBeenCalled();
        click(outside, outside);
        expect(onChange.mock.calls).toEqual([[false]]);
    });

    test("it is off by default", () => {
        const { click, onChange } = show(subject);
        click(outside, outside);
        expect(onChange).not.toHaveBeenCalled();
    });
});

test("Dialog never closes by its backdrop when dismissible is false", () => {
    const { click, onChange } = show(Dialog, { closeOnBackdrop: true, dismissible: false });
    click(outside, outside);
    expect(onChange).not.toHaveBeenCalled();
});

// Safari does not focus a button it is clicked on (tasks.md P85-T38). jsdom's click() does not either, so a dialog opened
// while the click is being dispatched finds no focused opener.
test.each([
    ["Dialog", Dialog],
    ["AlertDialog", AlertDialog],
    ["Drawer", Drawer],
])("%s gives focus back to a button that was clicked but not focused", (_name, subject) => {
    const Subject = subject as Component<Record<string, unknown>>;
    const opener = document.body.appendChild(document.createElement("button"));
    const [open, setOpen] = createSignal(false);
    render(() => (
        <Subject
            label="Filters"
            title="Delete?"
            open={open()}
        >
            <button>Cancel</button>
        </Subject>
    ));
    opener.addEventListener("click", () => {
        setOpen(true);
        flush();
    });
    opener.click();
    expect(document.querySelector("dialog")!.contains(document.activeElement)).toBe(true);
    setOpen(false);
    flush();
    expect(document.activeElement).toBe(opener);
});
