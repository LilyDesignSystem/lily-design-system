// Dialog from the Roadmaps integration (tasks.md P85-T20, the Alpine port of P85-T19): a mandatory dialog, a late
// close event after a quick reopen ignored, and focus kept in a dialog on top.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mount, tick } from "../test/mount.js";

// jsdom has no showModal. close() here does not fire `close` itself: a browser queues it, and the tests send it late.
const proto = HTMLDialogElement.prototype;
beforeEach(() => {
    proto.showModal = function () {
        this.setAttribute("open", "");
    };
    proto.close = function () {
        this.removeAttribute("open");
    };
});
afterEach(() => {
    delete proto.showModal;
    delete proto.close;
});

const escape = () =>
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });

describe("lilyDialog (P85-T20)", () => {
    it("dismissible false: Escape and the native cancel request leave it open", async () => {
        await mount(
            "dialog",
            `<div x-data="lilyDialog(true, false)"><dialog class="dialog" aria-label="Session expired" x-bind="dialog"><a href="/sign-in">Sign in</a></dialog></div>`,
        );
        await tick();
        const dialog = document.querySelector("dialog");
        expect(dialog.open).toBe(true);
        const key = escape();
        dialog.dispatchEvent(key);
        const cancel = new Event("cancel", { cancelable: true });
        dialog.dispatchEvent(cancel);
        await tick();
        expect(key.defaultPrevented).toBe(true);
        expect(cancel.defaultPrevented).toBe(true);
        expect(dialog.open).toBe(true);
    });

    it("by default Escape closes it", async () => {
        await mount(
            "dialog",
            `<div x-data="lilyDialog(true)"><dialog class="dialog" aria-label="Member" x-bind="dialog"></dialog></div>`,
        );
        await tick();
        const dialog = document.querySelector("dialog");
        dialog.dispatchEvent(escape());
        await tick();
        expect(dialog.open).toBe(false);
    });

    it("a late close event, arriving after it was opened again, leaves it open", async () => {
        await mount(
            "dialog",
            `<div x-data="lilyDialog(true)"><dialog class="dialog" aria-label="Member" x-bind="dialog"></dialog></div>`,
        );
        await tick();
        const dialog = document.querySelector("dialog");
        dialog.dispatchEvent(new Event("close"));
        await tick();
        expect(dialog.open).toBe(true);
        dialog.removeAttribute("open");
        dialog.dispatchEvent(new Event("close"));
        await tick();
        expect(window.Alpine.$data(dialog).open).toBe(false);
    });
});

describe("lilyModalSurface (P85-T20)", () => {
    const surface = (id, label) =>
        `<div x-data="lilyModalSurface(true)" id="${id}"><dialog class="drawer" aria-label="${label}" x-bind="surface"><button>${label}</button></dialog></div>`;

    it("a late close event, arriving after it was opened again, leaves it open", async () => {
        await mount("drawer", surface("one", "Filters"));
        await tick();
        const dialog = document.querySelector("dialog");
        dialog.dispatchEvent(new Event("close"));
        await tick();
        expect(dialog.open).toBe(true);
    });

    it("closing a surface beneath leaves focus in the dialog on top (focus going back alone: drawer.test.js)", async () => {
        await mount("drawer", `<button id="opener">Open</button>`);
        const opener = document.querySelector("#opener");
        opener.focus();
        document.body.insertAdjacentHTML("beforeend", surface("lower", "Form"));
        await tick();
        await tick();
        document.body.insertAdjacentHTML("beforeend", surface("top", "Recovery"));
        await tick();
        await tick();
        const retry = document.querySelector("#top button");
        retry.focus();
        window.Alpine.$data(document.querySelector("#lower")).open = false;
        await tick();
        expect(document.activeElement).toBe(retry);
    });
});
