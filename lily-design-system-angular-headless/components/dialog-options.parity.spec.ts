// The dialogs' focus targets, heading level, dismissible and backdrop, as Svelte's (tasks.md P85-T16, P85-T26). jsdom has no
// layout, so the box is given here.
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test } from "vitest";

import { AlertDialog } from "./AlertDialog";
import { Dialog } from "./Dialog";
import type { FocusTarget } from "./dialog-options";
import { Drawer } from "./Drawer";

const inside = [50, 50];
const outside = [5, 50];

const BUTTONS = "<button>Delete</button><button>Cancel</button>";

@Component({
    imports: [AlertDialog, Dialog, Drawer],
    template: `<button id="opener">Open</button>@if (other()) {<button id="other">Other</button>}
    @switch (kind) {
        @case ("Dialog") {<lily-dialog label="Filters" [(open)]="open" [initialFocus]="initialFocus" [returnFocus]="returnFocus" [closeOnBackdrop]="closeOnBackdrop" [dismissible]="dismissible">${BUTTONS}</lily-dialog>}
        @case ("Drawer") {<lily-drawer label="Filters" [(open)]="open" [closeOnBackdrop]="closeOnBackdrop">${BUTTONS}</lily-drawer>}
        @case ("AlertDialog") {<lily-alert-dialog title="Delete?" description="This cannot be undone." [(open)]="open" [initialFocus]="initialFocus" [returnFocus]="returnFocus" [headingLevel]="level()" [dismissible]="dismissible">${BUTTONS}</lily-alert-dialog>}
    }`,
})
class Page {
    kind = "Dialog";
    readonly open = signal(false);
    readonly other = signal(true);
    readonly level = signal<1 | 2 | 3 | 4 | 5 | 6 | undefined>(undefined);
    initialFocus: FocusTarget = undefined;
    returnFocus: FocusTarget = undefined;
    closeOnBackdrop = false;
    dismissible = true;
}

afterEach(() => {
    document.body.innerHTML = "";
});

const button = (name: string) =>
    [...document.querySelectorAll("button")].find((el) => el.textContent === name)!;

function show(kind: string, options: Partial<Page> = {}) {
    const fixture = TestBed.createComponent(Page);
    document.body.append(fixture.nativeElement);
    Object.assign(fixture.componentInstance, { kind, ...options });
    fixture.detectChanges();
    button("Open").focus();
    const { open } = fixture.componentInstance;
    const set = (value: boolean) => {
        open.set(value);
        fixture.detectChanges();
    };
    set(true);
    const dialog = document.querySelector("dialog")!;
    dialog.getBoundingClientRect = () => new DOMRect(10, 10, 100, 100);
    const click = ([x, y]: number[], [toX, toY]: number[]) => {
        dialog.dispatchEvent(new MouseEvent("pointerdown", { clientX: x, clientY: y }));
        dialog.dispatchEvent(new MouseEvent("click", { clientX: toX, clientY: toY }));
        fixture.detectChanges();
    };
    return { fixture, dialog, click, open, set };
}

const escape = () =>
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });

describe.each(["Dialog", "AlertDialog"])("%s focus targets", (kind) => {
    test("initialFocus takes focus on opening, and one outside the dialog is ignored", () => {
        const { fixture } = show(kind, { initialFocus: () => button("Cancel") });
        expect(document.activeElement).toBe(button("Cancel"));
        fixture.destroy();
        document.body.innerHTML = "";
        show(kind, { initialFocus: () => button("Other") });
        expect(document.activeElement).toBe(button("Delete"));
    });

    test("returnFocus takes focus on closing; once it is gone, the opener does", () => {
        const { fixture, set } = show(kind, {
            returnFocus: () => document.getElementById("other"),
        });
        set(false);
        expect(document.activeElement).toBe(button("Other"));
        button("Open").focus();
        set(true);
        fixture.componentInstance.other.set(false);
        set(false);
        expect(document.activeElement).toBe(button("Open"));
    });
});

describe("AlertDialog", () => {
    test("the title is a paragraph by default, and names the dialog", () => {
        const { dialog } = show("AlertDialog");
        const title = dialog.querySelector(".alert-dialog-content > .alert-dialog-title")!;
        expect(title.localName).toBe("p");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
        const description = dialog.querySelector(
            ".alert-dialog-content > .alert-dialog-description",
        )!;
        expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
    });

    test.each([1, 2, 3, 4, 5, 6] as const)(
        "headingLevel %i makes the title a heading, with the same class and id",
        (level) => {
            const { dialog, fixture } = show("AlertDialog");
            fixture.componentInstance.level.set(level);
            fixture.detectChanges();
            const title = dialog.querySelector(`h${level}.alert-dialog-title`)!;
            expect(title.textContent).toBe("Delete?");
            expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
            expect(dialog.querySelectorAll(".alert-dialog-title")).toHaveLength(1);
        },
    );

    test("Escape closes it, and never when dismissible is false", () => {
        const closing = show("AlertDialog");
        const pressed = escape();
        closing.dialog.dispatchEvent(pressed);
        expect(pressed.defaultPrevented).toBe(true);
        expect(closing.open()).toBe(false);
        closing.fixture.destroy();
        document.body.innerHTML = "";
        const fixed = show("AlertDialog", { dismissible: false });
        fixed.dialog.dispatchEvent(escape());
        const cancel = new Event("cancel", { cancelable: true });
        fixed.dialog.dispatchEvent(cancel);
        expect(cancel.defaultPrevented).toBe(true);
        expect(fixed.open()).toBe(true);
    });
});

describe.each(["Dialog", "Drawer"])("%s closeOnBackdrop", (kind) => {
    test("a click on the backdrop closes it, a drag out of it does not", () => {
        const { click, open } = show(kind, { closeOnBackdrop: true });
        click(inside, outside);
        expect(open()).toBe(true);
        click(outside, outside);
        expect(open()).toBe(false);
    });

    test("it is off by default", () => {
        const { click, open } = show(kind);
        click(outside, outside);
        expect(open()).toBe(true);
    });
});

test("Dialog never closes by its backdrop when dismissible is false", () => {
    const { click, open } = show("Dialog", { closeOnBackdrop: true, dismissible: false });
    click(outside, outside);
    expect(open()).toBe(true);
});

// Safari does not focus a button it is clicked on (tasks.md P85-T38). jsdom's click() does not either, so a dialog opened
// while the click is being dispatched finds no focused opener.
test.each(["Dialog", "AlertDialog", "Drawer"])(
    "%s gives focus back to a button that was clicked but not focused",
    (kind) => {
        const fixture = TestBed.createComponent(Page);
        document.body.append(fixture.nativeElement);
        fixture.componentInstance.kind = kind;
        fixture.detectChanges();
        const opener = button("Open");
        const set = (value: boolean) => {
            fixture.componentInstance.open.set(value);
            fixture.detectChanges();
        };
        // As a zone.js app: change detection runs before the click is over.
        opener.addEventListener("click", () => set(true));
        opener.click();
        expect(document.querySelector("dialog")!.contains(document.activeElement)).toBe(true);
        set(false);
        expect(document.activeElement).toBe(opener);
    },
);
