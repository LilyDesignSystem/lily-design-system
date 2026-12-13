// tasks.md P76-T4a: a popover="auto" popup open inside a modal takes the first Escape (the browser closes it); the
// modal stays open and closes on the next Escape. jsdom has no Popover API, so ":popover-open" is stubbed.
import { afterEach, describe, expect, test, vi } from "vitest";

import { popupTakesEscape } from "../lib/modal-dialog.js";
import { Dialog } from "./dialog.js";
import { Drawer } from "./drawer.js";
import { FileDialog } from "./file-dialog.js";
import { Sheet } from "./sheet.js";
import { SlideOutDrawer } from "./slide-out-drawer.js";

const elements = {
    "lily-dialog": Dialog,
    "lily-drawer": Drawer,
    "lily-sheet": Sheet,
    "lily-file-dialog": FileDialog,
    "lily-slide-out-drawer": SlideOutDrawer,
} as const;
for (const [tag, ctor] of Object.entries(elements)) {
    if (!customElements.get(tag)) customElements.define(tag, ctor);
}

const real = Element.prototype.matches;
function stubPopoverOpen() {
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (
        this: Element,
        sel: string,
    ) {
        if (sel === ":popover-open") return (this as HTMLElement).dataset["testOpen"] === "true";
        return real.call(this, sel);
    });
}
afterEach(() => vi.restoreAllMocks());

function addPopup(dialog: Element, open: boolean): void {
    const p = document.createElement("div");
    p.setAttribute("popover", "auto");
    p.dataset["testOpen"] = String(open);
    dialog.append(p);
}

describe("popupTakesEscape", () => {
    test("true only while a popover inside is open", () => {
        stubPopoverOpen();
        const host = document.createElement("dialog");
        expect(popupTakesEscape(host)).toBe(false);
        const p = document.createElement("div");
        p.setAttribute("popover", "auto");
        p.dataset["testOpen"] = "false";
        host.append(p);
        expect(popupTakesEscape(host)).toBe(false);
        p.dataset["testOpen"] = "true";
        expect(popupTakesEscape(host)).toBe(true);
    });

    test("false where :popover-open does not parse", () => {
        const host = document.createElement("dialog");
        const p = document.createElement("div");
        p.setAttribute("popover", "auto");
        host.append(p);
        vi.spyOn(Element.prototype, "matches").mockImplementation(() => {
            throw new SyntaxError("unknown pseudo-class");
        });
        expect(popupTakesEscape(host)).toBe(false);
    });
});

for (const tag of Object.keys(elements)) {
    describe(`${tag} with a popup inside`, () => {
        afterEach(() => document.body.replaceChildren());
        for (const popupOpen of [true, false]) {
            test(`Escape with the popup ${popupOpen ? "open leaves it open" : "closed closes it"}`, () => {
                stubPopoverOpen();
                document.body.innerHTML = `<${tag} label="M" open></${tag}>`;
                const host = document.body.firstElementChild as HTMLElement;
                const dialog = host.querySelector("dialog") as HTMLDialogElement;
                addPopup(dialog, popupOpen);
                dialog.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "Escape",
                        bubbles: true,
                        cancelable: true,
                    }),
                );
                expect(host.hasAttribute("open")).toBe(popupOpen);
            });
        }
    });
}
