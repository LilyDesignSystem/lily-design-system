// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";

import { attach, autoInit, closeLightbox } from "./lightbox-dialog";

const markup = (
    buttons = true,
) => `<dialog class="lightbox-dialog" aria-label="Harbour" aria-modal="true" open>
  <button type="button" class="lightbox-dialog-close">Close</button>
  <figure class="lightbox-dialog-figure"><p>PICTURE</p><figcaption class="lightbox-dialog-caption"><a href="#x">Source</a></figcaption></figure>
  ${buttons ? '<button type="button" class="lightbox-dialog-previous">Previous</button><button type="button" class="lightbox-dialog-next">Next</button>' : ""}
  <button type="button" class="other">Other</button>
</dialog>`;

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const key = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init });
    $("dialog").dispatchEvent(event);
    return event;
};

afterEach(() => {
    document.body.innerHTML = "";
});

describe("attach", () => {
    test("the close button closes the dialog", () => {
        document.body.innerHTML = markup();
        attach($("dialog"));
        $(".lightbox-dialog-close").click();
        expect($<HTMLDialogElement>("dialog").hasAttribute("open")).toBe(false);
    });

    test("previous and next, by button and arrow, report then dispatch; other keys and clicks do nothing", () => {
        document.body.innerHTML = markup();
        const log: string[] = [];
        attach($("dialog"), { onStep: (s) => log.push("onStep " + s) });
        document.body.addEventListener("previous", () => log.push("previous"));
        document.body.addEventListener("next", () => log.push("next"));
        $(".lightbox-dialog-previous").click();
        $(".lightbox-dialog-next").click();
        expect(key({ key: "ArrowLeft" }).defaultPrevented).toBe(true);
        key({ key: "ArrowRight" });
        key({ key: "ArrowRight", altKey: true });
        key({ key: "ArrowLeft", ctrlKey: true });
        key({ key: "ArrowRight", metaKey: true });
        key({ key: "ArrowUp" });
        $(".other").click();
        $("a").click();
        $("figure").click();
        expect(log).toEqual([
            "onStep previous",
            "previous",
            "onStep next",
            "next",
            "onStep previous",
            "previous",
            "onStep next",
            "next",
        ]);
    });

    test("right-to-left swaps the arrows; a prevented key is left alone", () => {
        document.body.innerHTML = markup();
        const onStep = vi.fn();
        attach($("dialog"), { onStep });
        $("dialog").style.direction = "rtl";
        key({ key: "ArrowLeft" });
        expect(onStep).toHaveBeenCalledWith("next");
        $("dialog").addEventListener("keydown", (e) => e.preventDefault(), { capture: true });
        key({ key: "ArrowLeft" });
        expect(onStep).toHaveBeenCalledTimes(1);
    });

    test("an arrow without its button, or with it hidden, does nothing; destroy stops it", () => {
        document.body.innerHTML = markup(false);
        const onStep = vi.fn();
        const wired = attach($("dialog"), { onStep });
        expect(key({ key: "ArrowRight" }).defaultPrevented).toBe(false);
        document.body.innerHTML = markup();
        const second = attach($("dialog"), { onStep });
        $(".lightbox-dialog-next").hidden = true;
        key({ key: "ArrowRight" });
        expect(onStep).not.toHaveBeenCalled();
        second.dispose();
        wired.destroy();
        $(".lightbox-dialog-previous").click();
        expect(onStep).not.toHaveBeenCalled();
    });
});

describe("closeLightbox", () => {
    test("uses close() where the browser has it", () => {
        document.body.innerHTML = markup();
        const dialog = $<HTMLDialogElement>("dialog");
        const close = vi.fn();
        (dialog as unknown as { close: () => void }).close = close;
        closeLightbox(dialog);
        expect(close).toHaveBeenCalledTimes(1);
    });
});

describe("autoInit", () => {
    test("wires every lightbox under the root, the document by default", () => {
        document.body.innerHTML = markup() + markup();
        expect(autoInit()).toHaveLength(2);
        expect(autoInit(document.body)).toHaveLength(2);
    });
});
