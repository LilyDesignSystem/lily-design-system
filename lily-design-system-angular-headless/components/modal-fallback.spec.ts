// The page behind a modal opened without showModal() (tasks.md P96-T31, ported from the Svelte catalog's
// Dialog/modal-focus.test.ts): every element beside the path from <body> to an open modal is inert and
// aria-hidden="true"; each element's own values come back only after the last fallback modal closes, in any order.
// jsdom has no showModal, so Dialog opens with the fallback here.
import { Component, signal } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { afterEach, describe, expect, test } from "vitest";

import { Dialog } from "./Dialog";

@Component({
    standalone: true,
    imports: [Dialog],
    template: `<lily-dialog label="Lower" [open]="lower()" [modal]="modal()"><button>Lower</button></lily-dialog
        ><lily-dialog label="Upper" [open]="upper()" [modal]="modal()"><button>Upper</button></lily-dialog>`,
})
class Host {
    lower = signal(false);
    upper = signal(false);
    modal = signal(true);
}

// The page: one element with no values of its own, one with aria-hidden="false" and one already inert, and the
// fixture's root after them.
let els: Element[] = [];
function page() {
    document.body.insertAdjacentHTML(
        "afterbegin",
        '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>',
    );
    els = [...document.body.children].slice(0, 3);
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    fixture.detectChanges();
    const set = (lower: boolean, upper: boolean) => {
        fixture.componentInstance.lower.set(lower);
        fixture.componentInstance.upper.set(upper);
        fixture.detectChanges();
    };
    const [lower, upper] = [
        ...fixture.nativeElement.querySelectorAll("dialog"),
    ] as HTMLDialogElement[];
    return { fixture, set, lower, upper, root: fixture.nativeElement as HTMLElement };
}

afterEach(() => {
    for (const el of els) el.remove();
    for (const el of [...document.body.children]) el.remove();
});

const state = () => els.map((el) => [el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);
const own = [
    [false, null],
    [false, "false"],
    [true, null],
];
const hidden = [
    [true, "true"],
    [true, "true"],
    [true, "true"],
];

describe("the page behind a fallback modal (P96-T31)", () => {
    test("is inert and aria-hidden while the modal is open, and gets its own values back", () => {
        const { set, lower, root } = page();
        expect(state()).toEqual(own);
        set(true, false);
        expect(state()).toEqual(hidden);
        expect(lower.hasAttribute("inert")).toBe(false);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        expect(root.hasAttribute("aria-hidden")).toBe(false);
        set(false, false);
        expect(state()).toEqual(own);
    });

    test("out of order with both still in the page: the lower closed first is hidden behind the upper", () => {
        const { set, lower, upper } = page();
        set(true, true);
        expect(state()).toEqual(hidden);
        // The stack's own inert guards the lower modal; the page's aria-hidden is not put on it.
        expect(lower.hasAttribute("inert")).toBe(true);
        expect(lower.hasAttribute("aria-hidden")).toBe(false);
        set(false, true);
        expect(state()).toEqual(hidden);
        expect(upper.hasAttribute("inert")).toBe(false);
        // Closed, the lower dialog is part of the page behind the upper one now: its <lily-dialog>, the sibling of the
        // upper one's, is hidden, and the dialog has its own inert back.
        const lowerHost = lower.parentElement!;
        expect(lower.hasAttribute("inert")).toBe(false);
        expect(lowerHost.hasAttribute("inert")).toBe(true);
        expect(lowerHost.getAttribute("aria-hidden")).toBe("true");
        set(false, false);
        expect(state()).toEqual(own);
        expect(lowerHost.hasAttribute("inert")).toBe(false);
        expect(lowerHost.hasAttribute("aria-hidden")).toBe(false);
    });

    test("in order: closing the upper keeps the page hidden behind the lower", () => {
        const { set, lower } = page();
        set(true, true);
        set(true, false);
        expect(state()).toEqual(hidden);
        expect(lower.hasAttribute("inert")).toBe(false);
        set(false, false);
        expect(state()).toEqual(own);
    });

    test("the open dialog destroyed with its component gives the page back", () => {
        const { fixture, set } = page();
        set(true, false);
        expect(state()).toEqual(hidden);
        fixture.destroy();
        expect(state()).toEqual(own);
    });

    test("a native modal leaves the page to the browser", () => {
        const proto = HTMLDialogElement.prototype as unknown as { showModal?: () => void };
        proto.showModal = function (this: HTMLDialogElement) {
            this.setAttribute("open", "");
        };
        try {
            const { set } = page();
            set(true, false);
            expect(state()).toEqual(own);
            set(false, false);
        } finally {
            delete proto.showModal;
        }
    });

    test("a non-modal dialog leaves the page alone", () => {
        const { fixture, set } = page();
        fixture.componentInstance.modal.set(false);
        set(true, false);
        expect(state()).toEqual(own);
        set(false, false);
        expect(state()).toEqual(own);
    });
});
