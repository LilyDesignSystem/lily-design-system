// Dialog from the Roadmaps integration (tasks.md P85-T20, the Vue port of P85-T19): a mandatory dialog, a heading as its
// name, focus kept in a dialog on top, and a late close event from a removed dialog ignored.
import { fireEvent, render, screen } from "@testing-library/vue";
import { nextTick, type Component } from "vue";
import { describe, expect, test } from "vitest";

import AlertDialog from "./AlertDialog.vue";
import Dialog from "./Dialog.vue";
import Drawer from "./Drawer.vue";
import FileDialog from "./FileDialog.vue";
import LightboxDialog from "./LightboxDialog.vue";
import Sheet from "./Sheet.vue";
import SlideOutDrawer from "./SlideOutDrawer.vue";

describe("Dialog (P85-T20)", () => {
    test("dismissible false: Escape and the native cancel request leave it open", async () => {
        const { container, emitted } = render(Dialog, {
            props: { label: "Session expired", open: true, dismissible: false },
            slots: { default: '<a href="/sign-in">Sign in</a>' },
        });
        const dialog = container.querySelector("dialog")!;
        await fireEvent.keyDown(dialog, { key: "Escape" });
        const cancel = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        await nextTick();
        expect(cancel.defaultPrevented).toBe(true);
        expect(emitted()["update:open"]).toBeUndefined();
        expect(container.querySelector("dialog")).toBe(dialog);
    });

    test("a visible heading names it through aria-labelledby, with no empty aria-label", () => {
        const { container } = render(Dialog, {
            props: { open: true },
            attrs: { "aria-labelledby": "member-heading" },
            slots: { default: '<h2 id="member-heading">Ychwanegu aelod</h2>' },
        });
        expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
        expect(screen.getByRole("dialog", { name: "Ychwanegu aelod" })).toBeTruthy();
    });

    test("closing a dialog beneath leaves focus in the dialog on top; alone, it returns focus to the opener", async () => {
        const opener = document.createElement("button");
        document.body.append(opener);
        opener.focus();
        const lower = render(Dialog, {
            props: { label: "Form", open: true },
            slots: { default: "Form" },
        });
        const top = render(Dialog, {
            props: { label: "Recovery", open: true },
            slots: { default: "<button>Retry</button>" },
        });
        const retry = screen.getByRole("button", { name: "Retry" });
        retry.focus();
        await lower.rerender({ open: false });
        expect(document.activeElement).toBe(retry);
        top.unmount();
        opener.focus();
        const again = render(Dialog, {
            props: { label: "Form", open: true },
            slots: { default: "<button>Save</button>" },
        });
        screen.getByRole("button", { name: "Save" }).focus();
        await again.rerender({ open: false });
        expect(document.activeElement).toBe(opener);
        opener.remove();
    });
});

const overlays: [string, Component, Record<string, unknown>][] = [
    ["Dialog", Dialog, { label: "Member" }],
    ["AlertDialog", AlertDialog, { title: "Confirm", label: "Confirm" }],
    ["Drawer", Drawer, { label: "Filters" }],
    ["FileDialog", FileDialog, { label: "Files" }],
    ["LightboxDialog", LightboxDialog, { label: "Photo" }],
    ["Sheet", Sheet, { label: "Actions" }],
    ["SlideOutDrawer", SlideOutDrawer, { label: "Menu" }],
];

describe("late close events (P85-T20)", () => {
    for (const [name, Overlay, props] of overlays) {
        test(`${name} ignores a close event from a dialog taken out of the page, and closes on a live one`, async () => {
            const { container, rerender, emitted } = render(Overlay, {
                props: { ...props, open: true },
                slots: { default: "<p>Body</p>" },
            });
            const old = container.querySelector("dialog")!;
            await rerender({ open: false });
            await rerender({ open: true });
            const current = container.querySelector("dialog")!;
            expect(current).not.toBe(old);
            old.dispatchEvent(new Event("close"));
            await nextTick();
            expect(emitted()["update:open"]).toBeUndefined();
            current.dispatchEvent(new Event("close"));
            await nextTick();
            expect(emitted()["update:open"]).toEqual([[false]]);
        });
    }
});
