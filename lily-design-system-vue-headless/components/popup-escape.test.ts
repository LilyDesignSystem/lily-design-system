// tasks.md P76-T4a: a popover="auto" popup open inside a modal takes the first Escape (the browser closes it); the
// modal stays open and closes on the next Escape. jsdom has no Popover API, so ":popover-open" is stubbed.
import { fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import { popupTakesEscape } from "./dialog";
import Drawer from "./Drawer.vue";
import FileDialog from "./FileDialog.vue";
import Sheet from "./Sheet.vue";
import SlideOutDrawer from "./SlideOutDrawer.vue";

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

// Vue's Dialog has no Escape keydown handler of its own: it closes on the native cancel event, which the browser does
// not fire for an Escape that closes a popover.
const modals = { Drawer, Sheet, FileDialog, SlideOutDrawer } as const;

for (const [name, Subject] of Object.entries(modals)) {
    describe(`${name} with a popup inside`, () => {
        for (const popupOpen of [true, false]) {
            test(`Escape with the popup ${popupOpen ? "open leaves the modal open" : "closed closes the modal"}`, async () => {
                stubPopoverOpen();
                const { emitted } = render(Subject as never, {
                    props: { label: "M", open: true },
                    slots: { default: `<div popover="auto" data-test-open="${popupOpen}"></div>` },
                });
                await fireEvent.keyDown(screen.getByRole("dialog", { hidden: true }), {
                    key: "Escape",
                });
                const closed = (emitted()["update:open"] ?? []).some(
                    (args) => (args as unknown[])[0] === false,
                );
                expect(closed).toBe(!popupOpen);
            });
        }
    });
}
