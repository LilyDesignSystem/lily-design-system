// tasks.md P76-T4a: a popover="auto" popup open inside a modal takes the first Escape (the browser closes it); the
// modal stays open and closes on the next Escape. jsdom has no Popover API, so ":popover-open" is stubbed.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, test, vi } from "vitest";

import Dialog, { popupTakesEscape } from "./Dialog";
import Drawer from "./Drawer";
import FileDialog from "./FileDialog";
import Sheet from "./Sheet";
import SlideOutDrawer from "./SlideOutDrawer";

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

const popup = (open: boolean) => (
    <div
        popover="auto"
        data-test-open={String(open)}
    />
);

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

const cases = [
    [
        "Dialog",
        (open: boolean, cb: (o: boolean) => void) => (
            <Dialog
                label="M"
                open
                onChange={cb}
            >
                {popup(open)}
            </Dialog>
        ),
    ],
    [
        "Drawer",
        (open: boolean, cb: (o: boolean) => void) => (
            <Drawer
                label="M"
                open
                onChange={cb}
            >
                {popup(open)}
            </Drawer>
        ),
    ],
    [
        "Sheet",
        (open: boolean, cb: (o: boolean) => void) => (
            <Sheet
                label="M"
                open
                onChange={cb}
            >
                {popup(open)}
            </Sheet>
        ),
    ],
    [
        "FileDialog",
        (open: boolean, cb: (o: boolean) => void) => (
            <FileDialog
                label="M"
                open
                onChange={cb}
            >
                {popup(open)}
            </FileDialog>
        ),
    ],
    [
        "SlideOutDrawer",
        (open: boolean, cb: (o: boolean) => void) => (
            <SlideOutDrawer
                label="M"
                open
                onOpenChange={cb}
            >
                {popup(open)}
            </SlideOutDrawer>
        ),
    ],
] as const;

for (const [name, view] of cases) {
    describe(`${name} with a popup inside`, () => {
        test("Escape with the popup open leaves the modal open", () => {
            stubPopoverOpen();
            const cb = vi.fn();
            render(() => view(true, cb));
            fireEvent.keyDown(screen.getByRole("dialog", { hidden: true }), { key: "Escape" });
            expect(cb).not.toHaveBeenCalledWith(false);
        });

        test("Escape with the popup closed closes the modal", () => {
            stubPopoverOpen();
            const cb = vi.fn();
            render(() => view(false, cb));
            fireEvent.keyDown(screen.getByRole("dialog", { hidden: true }), { key: "Escape" });
            expect(cb).toHaveBeenCalledWith(false);
        });
    });
}
