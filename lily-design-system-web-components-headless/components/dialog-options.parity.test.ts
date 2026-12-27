// The dialogs' focus targets, heading level and backdrop, as Svelte's (tasks.md P85-T16, P85-T26). jsdom has no layout, so
// the box is given here.
import { afterEach, describe, expect, test, vi } from "vitest";

import type { FocusTarget } from "../lib/dialog-options.js";
import { AlertDialog } from "./alert-dialog.js";
import { Dialog } from "./dialog.js";
import { Drawer } from "./drawer.js";

const ELEMENTS = {
    "lily-dialog": Dialog,
    "lily-alert-dialog": AlertDialog,
    "lily-drawer": Drawer,
};
for (const [name, element] of Object.entries(ELEMENTS))
    if (!customElements.get(name)) customElements.define(name, element);

const inside = [50, 50];
const outside = [5, 50];

afterEach(() => {
    document.body.innerHTML = "";
});

const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;

type Host = HTMLElement & { initialFocus?: FocusTarget; returnFocus?: FocusTarget };

function show(tag: string, attributes = "", focus: Partial<Host> = {}) {
    document.body.innerHTML = `<button>Open</button><button>Other</button><${tag} title="Delete?" label="Filters" ${attributes}><button>Delete</button><button>Cancel</button></${tag}>`;
    const host = document.querySelector<Host>(tag)!;
    Object.assign(host, focus);
    button("Open").focus();
    host.setAttribute("open", "");
    const dialog = host.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    const closed = vi.fn();
    host.addEventListener("lily-close", closed);
    const click = ([x, y]: number[], [toX, toY]: number[]) => {
        dialog.dispatchEvent(new MouseEvent("pointerdown", { clientX: x, clientY: y }));
        dialog.dispatchEvent(new MouseEvent("click", { clientX: toX, clientY: toY }));
    };
    return { host, dialog, click, closed };
}

describe.each(["lily-dialog", "lily-alert-dialog"])("%s focus targets", (tag) => {
    test("initialFocus takes focus on opening, and one outside the dialog is ignored", () => {
        show(tag, "", { initialFocus: () => button("Cancel") });
        expect(document.activeElement).toBe(button("Cancel"));
        show(tag, "", { initialFocus: () => button("Other") });
        expect(document.activeElement).toBe(button("Delete"));
    });

    test("returnFocus takes focus on closing; once it is gone, the opener does", () => {
        const { host } = show(tag, "", { returnFocus: () => button("Other") });
        host.removeAttribute("open");
        expect(document.activeElement).toBe(button("Other"));
        const gone = show(tag, "", { returnFocus: document.createElement("button") });
        gone.host.removeAttribute("open");
        expect(document.activeElement).toBe(button("Open"));
    });
});

test("alert dialog: the title is a paragraph, or a heading of the level asked for, and names it either way", () => {
    const { host, dialog } = show("lily-alert-dialog", 'description="This cannot be undone."');
    const title = () => dialog.querySelector(".alert-dialog-content > .alert-dialog-title")!;
    expect(title().localName).toBe("p");
    expect(dialog.querySelector(".alert-dialog-content > .alert-dialog-description")!.id).toBe(
        dialog.getAttribute("aria-describedby"),
    );
    for (const [level, tag] of [
        ["2", "h2"],
        ["6", "h6"],
        ["7", "p"],
    ]) {
        host.setAttribute("heading-level", level);
        expect(title().localName).toBe(tag);
        expect(title().textContent).toBe("Delete?");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title().id);
        expect(dialog.querySelectorAll(".alert-dialog-title")).toHaveLength(1);
    }
});

describe.each(["lily-dialog", "lily-drawer"])("%s close-on-backdrop", (tag) => {
    test("a click on the backdrop closes it, a drag out of it does not", () => {
        const { host, click, closed } = show(tag, "close-on-backdrop");
        click(inside, outside);
        expect(host.hasAttribute("open")).toBe(true);
        click(outside, outside);
        expect(host.hasAttribute("open")).toBe(false);
        expect(closed).toHaveBeenCalledOnce();
    });

    test("it is off by default", () => {
        const { host, click } = show(tag);
        click(outside, outside);
        expect(host.hasAttribute("open")).toBe(true);
    });
});

test("a dialog never closes by its backdrop when dismissible is false", () => {
    const { host, click } = show("lily-dialog", 'close-on-backdrop dismissible="false"');
    click(outside, outside);
    expect(host.hasAttribute("open")).toBe(true);
});

// Safari does not focus a button it is clicked on (tasks.md P85-T38). jsdom's click() does not either, so a dialog opened
// while the click is being dispatched finds no focused opener.
test.each(["lily-dialog", "lily-alert-dialog", "lily-drawer"])(
    "%s gives focus back to a button that was clicked but not focused",
    (tag) => {
        document.body.innerHTML = `<button>Open</button><${tag} title="Delete?" label="Filters"><button>Cancel</button></${tag}>`;
        const host = document.querySelector(tag)!;
        const opener = button("Open");
        opener.addEventListener("click", () => host.setAttribute("open", ""));
        opener.click();
        expect(host.querySelector("dialog")!.contains(document.activeElement)).toBe(true);
        host.removeAttribute("open");
        expect(document.activeElement).toBe(opener);
    },
);
