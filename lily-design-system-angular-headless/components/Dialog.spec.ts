import { describe, expect, test } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Dialog } from "./Dialog";

describe("Dialog", () => {
    test("renders the dialog root with the base class", () => {
        const fixture = TestBed.createComponent(Dialog);
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("dialog.dialog");
        expect(el).toBeTruthy();
    });

    test("appends the className input to the root class list", () => {
        const fixture = TestBed.createComponent(Dialog);
        fixture.componentRef.setInput("className", "extra");
        fixture.detectChanges();
        const el = fixture.nativeElement.querySelector("dialog.dialog");
        expect(el).toBeTruthy();
        expect(el.classList.contains("extra")).toBe(true);
    });
});

describe("Dialog — keyboard and ARIA contract", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(Dialog);
        for (const [key, value] of Object.entries(inputs))
            fixture.componentRef.setInput(key, value);
        fixture.detectChanges();
        return { fixture, el: fixture.nativeElement.querySelector("dialog") as HTMLDialogElement };
    }

    test("is focusable (tabindex=-1) and labelled", () => {
        const { el } = create({ label: "Settings", open: true });
        expect(el.getAttribute("tabindex")).toBe("-1");
        expect(el.getAttribute("aria-label")).toBe("Settings");
    });

    test("aria-modal is set by default and omitted when modal is false", () => {
        expect(create({ open: true }).el.getAttribute("aria-modal")).toBe("true");
        expect(create({ open: true, modal: false }).el.hasAttribute("aria-modal")).toBe(false);
    });

    test("Escape closes the dialog (open becomes false) and is default-prevented", () => {
        const { fixture, el } = create({ open: true });
        expect(el.open).toBe(true);
        const event = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        el.dispatchEvent(event);
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
        expect(el.open).toBe(false);
        expect(event.defaultPrevented).toBe(true);
    });

    test("dismissible false: Escape and the native cancel request leave it open (P85-T19)", () => {
        const { fixture, el } = create({ open: true, dismissible: false });
        const escape = new KeyboardEvent("keydown", {
            key: "Escape",
            bubbles: true,
            cancelable: true,
        });
        el.dispatchEvent(escape);
        const cancel = new Event("cancel", { cancelable: true });
        el.dispatchEvent(cancel);
        fixture.detectChanges();
        expect(escape.defaultPrevented).toBe(true);
        expect(cancel.defaultPrevented).toBe(true);
        expect(fixture.componentInstance.open()).toBe(true);
        expect(el.open).toBe(true);
    });

    test("other keys leave the dialog open", () => {
        const { fixture, el } = create({ open: true });
        el.dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(true);
    });
});

describe("Dialog — from the Roadmaps integration (P85-T20)", () => {
    function create(inputs: Record<string, unknown> = {}) {
        const fixture = TestBed.createComponent(Dialog);
        for (const [key, value] of Object.entries(inputs))
            fixture.componentRef.setInput(key, value);
        fixture.detectChanges();
        return { fixture, el: fixture.nativeElement.querySelector("dialog") as HTMLDialogElement };
    }

    test("a late close event, arriving after the dialog was opened again, leaves it open", () => {
        const { fixture, el } = create({ label: "Member", open: true });
        el.dispatchEvent(new Event("close"));
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(true);
        el.removeAttribute("open");
        el.dispatchEvent(new Event("close"));
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
    });

    test("closing a dialog beneath leaves focus in the dialog on top; alone, it returns focus to the opener", () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const lower = create({ label: "Form", open: true });
        const top = create({ label: "Recovery", open: true });
        const retry = document.createElement("button");
        top.el.append(retry);
        retry.focus();
        lower.fixture.componentRef.setInput("open", false);
        lower.fixture.detectChanges();
        expect(document.activeElement).toBe(retry);
        opener.focus();
        const again = create({ label: "Again", open: true });
        again.el.focus();
        again.fixture.componentRef.setInput("open", false);
        again.fixture.detectChanges();
        expect(document.activeElement).toBe(opener);
        opener.remove();
    });
});
