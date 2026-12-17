// The page behind a modal opened without showModal() (tasks.md P96-T31, ported from the Svelte catalog's
// Dialog/modal-focus.test.ts): every element beside the path from <body> to an open lilyDialog is inert and
// aria-hidden="true"; each element's own values come back only after the last fallback modal closes, in any order.
// jsdom has no showModal, so lilyDialog takes the fallback here.
import { describe, it, expect } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

const page =
    '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>';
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
const state = () =>
    [...document.body.children]
        .slice(0, 3)
        .map((el) => [el.hasAttribute("inert"), el.getAttribute("aria-hidden")]);

async function two() {
    await mount("dialog", page + snippet("dialog") + snippet("dialog"));
    const triggers = [...document.querySelectorAll(".dialog-trigger")];
    const closers = [...document.querySelectorAll(".dialog-close")];
    const dialogs = [...document.querySelectorAll("dialog.dialog")];
    const hosts = dialogs.map((d) => d.parentElement);
    return { triggers, closers, dialogs, hosts };
}

describe("the page behind a fallback modal (P96-T31)", () => {
    it("is inert and aria-hidden while the modal is open, and gets its own values back", async () => {
        const { triggers, closers, dialogs, hosts } = await two();
        triggers[0].click();
        await tick();
        expect(state()).toEqual(hidden);
        expect(hosts[1].getAttribute("aria-hidden")).toBe("true");
        expect(hosts[0].hasAttribute("aria-hidden")).toBe(false);
        // Inside its own host, the dialog's trigger is beside it, so it is hidden too.
        expect(triggers[0].getAttribute("aria-hidden")).toBe("true");
        expect(dialogs[0].hasAttribute("inert")).toBe(false);
        closers[0].click();
        await tick();
        expect(state()).toEqual(own);
        expect(hosts[1].hasAttribute("aria-hidden")).toBe(false);
        expect(triggers[0].hasAttribute("aria-hidden")).toBe(false);
    });

    it("out of order: the lower closed first is hidden behind the upper; the last close restores it", async () => {
        const { triggers, closers, dialogs, hosts } = await two();
        triggers[0].click();
        await tick();
        // A script opens the second (its trigger is behind the first, inert, but a script's click() still runs).
        triggers[1].click();
        await tick();
        expect(state()).toEqual(hidden);
        // The stack's own inert guards the lower modal.
        expect(dialogs[0].hasAttribute("inert")).toBe(true);
        closers[0].click();
        await tick();
        expect(state()).toEqual(hidden);
        expect(dialogs[1].hasAttribute("inert")).toBe(false);
        expect(hosts[0].getAttribute("aria-hidden")).toBe("true");
        closers[1].click();
        await tick();
        expect(state()).toEqual(own);
        expect(hosts[0].hasAttribute("aria-hidden")).toBe(false);
        expect(dialogs[0].hasAttribute("inert")).toBe(false);
    });

    it("in order: closing the upper keeps the page hidden behind the lower", async () => {
        const { triggers, closers } = await two();
        triggers[0].click();
        await tick();
        triggers[1].click();
        await tick();
        closers[1].click();
        await tick();
        expect(state()).toEqual(hidden);
        closers[0].click();
        await tick();
        expect(state()).toEqual(own);
    });
});
