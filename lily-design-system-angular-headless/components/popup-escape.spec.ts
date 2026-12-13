// tasks.md P76-T4a: a popover="auto" popup open inside a modal takes the first Escape (the browser closes it); the
// modal stays open and closes on the next Escape. jsdom has no Popover API, so ":popover-open" is stubbed.
import { afterEach, describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { Dialog, popupTakesEscape } from "./Dialog";
import { Drawer } from "./Drawer";
import { Sheet } from "./Sheet";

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

// Angular's FileDialog and SlideOutDrawer have no Escape keydown handler: they close on the native cancel event, which
// the browser does not fire for an Escape that closes a popover.
const modals = [
    ["Dialog", Dialog, "dialog.dialog"],
    ["Drawer", Drawer, "dialog.drawer"],
    ["Sheet", Sheet, "dialog.sheet"],
] as const;

for (const [name, Subject, selector] of modals) {
    describe(`${name} with a popup inside`, () => {
        for (const popupOpen of [true, false]) {
            test(`Escape with the popup ${popupOpen ? "open leaves it open" : "closed closes it"}`, () => {
                stubPopoverOpen();
                const fixture = TestBed.createComponent(Subject as never);
                fixture.componentRef.setInput("label", "M");
                fixture.componentRef.setInput("open", true);
                fixture.detectChanges();
                const el = fixture.nativeElement.querySelector(selector) as HTMLElement;
                addPopup(el, popupOpen);
                el.dispatchEvent(
                    new KeyboardEvent("keydown", {
                        key: "Escape",
                        bubbles: true,
                        cancelable: true,
                    }),
                );
                fixture.detectChanges();
                expect((fixture.componentInstance as { open: () => boolean }).open()).toBe(
                    popupOpen,
                );
            });
        }
    });
}
