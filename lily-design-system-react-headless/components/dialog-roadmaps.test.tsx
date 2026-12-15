// Dialog from the Roadmaps integration (tasks.md P85-T20, the React port of P85-T19): a mandatory dialog, a heading
// as its name, focus kept in a dialog on top, and a late close event from a removed dialog ignored. React needs no guard
// for the last: it detaches a deleted element's handlers, so these tests keep that true.
import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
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
        const { container } = render(
            <Dialog
                label="Session expired"
                open
                dismissible={false}
                onChange={onChange}
            >
                <a href="/sign-in">Sign in</a>
            </Dialog>,
        );
        const dialog = container.querySelector("dialog")!;
        fireEvent.keyDown(dialog, { key: "Escape" });
        const cancel = new Event("cancel", { cancelable: true });
        act(() => {
            dialog.dispatchEvent(cancel);
        });
        expect(cancel.defaultPrevented).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).toBe(dialog);
    });

    test("a visible heading names it through aria-labelledby, with no empty aria-label", () => {
        const { container } = render(
            <Dialog
                open
                aria-labelledby="member-heading"
            >
                <h2 id="member-heading">Ychwanegu aelod</h2>
            </Dialog>,
        );
        expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
        expect(screen.getByRole("dialog", { name: "Ychwanegu aelod" })).toBeTruthy();
    });

    test("closing a dialog beneath leaves focus in the dialog on top; alone, it returns focus to the opener", () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const lower = render(
            <Dialog
                label="Form"
                open
            >
                Form
            </Dialog>,
        );
        const top = render(
            <Dialog
                label="Recovery"
                open
            >
                <button>Retry</button>
            </Dialog>,
        );
        const retry = screen.getByRole("button", { name: "Retry" });
        retry.focus();
        lower.rerender(
            <Dialog
                label="Form"
                open={false}
            >
                Form
            </Dialog>,
        );
        expect(document.activeElement).toBe(retry);
        top.unmount();
        opener.focus();
        const again = render(
            <Dialog
                label="Form"
                open
            >
                <button>Save</button>
            </Dialog>,
        );
        screen.getByRole("button", { name: "Save" }).focus();
        again.rerender(
            <Dialog
                label="Form"
                open={false}
            >
                Form
            </Dialog>,
        );
        expect(document.activeElement).toBe(opener);
        opener.remove();
    });
});

type Overlay = React.ComponentType<Record<string, unknown>>;
const overlays: [string, Overlay, Record<string, unknown>, string?][] = [
    ["Dialog", Dialog as Overlay, { label: "Member" }],
    ["AlertDialog", AlertDialog as Overlay, { title: "Confirm", label: "Confirm" }],
    ["Drawer", Drawer as Overlay, { label: "Filters" }],
    ["FileDialog", FileDialog as Overlay, { label: "Files" }],
    ["LightboxDialog", LightboxDialog as Overlay, { label: "Photo" }],
    ["Sheet", Sheet as Overlay, { label: "Actions" }],
    ["SlideOutDrawer", SlideOutDrawer as Overlay, { label: "Menu" }, "onOpenChange"],
];

describe("late close events (P85-T20)", () => {
    for (const [name, Overlay, base, callback = "onChange"] of overlays) {
        test(`${name} ignores a close event from a dialog taken out of the page, and closes on a live one`, () => {
            const onChange = vi.fn();
            const props = { ...base, [callback]: onChange };
            const { container, rerender } = render(
                <Overlay
                    {...props}
                    open
                    onChange={onChange}
                >
                    <p>Body</p>
                </Overlay>,
            );
            const old = container.querySelector("dialog")!;
            rerender(
                <Overlay
                    {...props}
                    open={false}
                    onChange={onChange}
                >
                    <p>Body</p>
                </Overlay>,
            );
            rerender(
                <Overlay
                    {...props}
                    open
                    onChange={onChange}
                >
                    <p>Body</p>
                </Overlay>,
            );
            const current = container.querySelector("dialog")!;
            expect(current).not.toBe(old);
            onChange.mockClear();
            act(() => {
                old.dispatchEvent(new Event("close"));
            });
            expect(onChange).not.toHaveBeenCalled();
            act(() => {
                current.dispatchEvent(new Event("close"));
            });
            expect(onChange).toHaveBeenCalledWith(false);
        });
    }
});
