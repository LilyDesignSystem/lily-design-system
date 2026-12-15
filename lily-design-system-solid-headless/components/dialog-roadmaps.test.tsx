// Dialog from the Roadmaps integration (tasks.md P85-T20, the Solid port of P85-T19): a mandatory dialog, a heading as
// its name, focus kept in a dialog on top, and a late close event from a removed dialog ignored.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { createSignal, flush, type Component } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";
import Drawer from "./Drawer";
import FileDialog from "./FileDialog";
import LightboxDialog from "./LightboxDialog";
import Sheet from "./Sheet";
import SlideOutDrawer from "./SlideOutDrawer";

describe("Dialog (P85-T20)", () => {
    test("dismissible false: Escape and the native cancel request leave it open", () => {
        const onChange = vi.fn();
        const { container } = render(() => (
            <Dialog
                label="Session expired"
                open
                dismissible={false}
                onChange={onChange}
            >
                <a href="/sign-in">Sign in</a>
            </Dialog>
        ));
        const dialog = container.querySelector("dialog")!;
        fireEvent.keyDown(dialog, { key: "Escape" });
        const cancel = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        flush();
        expect(cancel.defaultPrevented).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).toBe(dialog);
    });

    test("a visible heading names it through aria-labelledby, with no empty aria-label", () => {
        const { container } = render(() => (
            <Dialog
                open
                aria-labelledby="member-heading"
            >
                <h2 id="member-heading">Ychwanegu aelod</h2>
            </Dialog>
        ));
        expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
        expect(screen.getByRole("dialog", { name: "Ychwanegu aelod" })).toBeTruthy();
    });

    test("closing a dialog beneath leaves focus in the dialog on top; alone, it returns focus to the opener", () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const [lowerOpen, setLowerOpen] = createSignal(true);
        render(() => (
            <Dialog
                label="Form"
                open={lowerOpen()}
            >
                Form
            </Dialog>
        ));
        flush();
        const top = render(() => (
            <Dialog
                label="Recovery"
                open
            >
                <button>Retry</button>
            </Dialog>
        ));
        flush();
        const retry = screen.getByRole("button", { name: "Retry" });
        retry.focus();
        setLowerOpen(false);
        flush();
        expect(document.activeElement).toBe(retry);
        top.unmount();
        opener.focus();
        const [againOpen, setAgainOpen] = createSignal(true);
        render(() => (
            <Dialog
                label="Again"
                open={againOpen()}
            >
                <button>Save</button>
            </Dialog>
        ));
        flush();
        screen.getByRole("button", { name: "Save" }).focus();
        setAgainOpen(false);
        flush();
        expect(document.activeElement).toBe(opener);
        opener.remove();
    });
});

type Overlay = Component<Record<string, unknown>>;
const overlays: [string, Overlay, Record<string, unknown>, string?][] = [
    ["Dialog", Dialog as unknown as Overlay, { label: "Member" }],
    ["AlertDialog", AlertDialog as unknown as Overlay, { title: "Confirm", label: "Confirm" }],
    ["Drawer", Drawer as unknown as Overlay, { label: "Filters" }],
    ["FileDialog", FileDialog as unknown as Overlay, { label: "Files" }],
    ["LightboxDialog", LightboxDialog as unknown as Overlay, { label: "Photo" }],
    ["Sheet", Sheet as unknown as Overlay, { label: "Actions" }],
    ["SlideOutDrawer", SlideOutDrawer as unknown as Overlay, { label: "Menu" }],
];

describe("late close events (P85-T20)", () => {
    for (const [name, Overlay, base] of overlays) {
        test(`${name} ignores a close event from a dialog taken out of the page, and closes on a live one`, () => {
            const onChange = vi.fn();
            const [open, setOpen] = createSignal(true);
            const { container } = render(() => (
                <Overlay
                    {...base}
                    open={open()}
                    onChange={onChange}
                    onOpenChange={onChange}
                >
                    <p>Body</p>
                </Overlay>
            ));
            flush();
            const old = container.querySelector("dialog")!;
            setOpen(false);
            flush();
            setOpen(true);
            flush();
            const current = container.querySelector("dialog")!;
            expect(current).not.toBe(old);
            onChange.mockClear();
            old.dispatchEvent(new Event("close"));
            flush();
            expect(onChange).not.toHaveBeenCalled();
            current.dispatchEvent(new Event("close"));
            flush();
            expect(onChange).toHaveBeenCalledWith(false);
        });
    }
});
