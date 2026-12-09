// lightbox-dialog.test.js
// LightboxDialog component test (vitest + jsdom + Alpine)
import { describe, it, expect, vi } from "vitest";
import { mount, tick } from "../test/mount.js";

const el = () => document.querySelector("dialog.lightbox-dialog");

describe("LightboxDialog", () => {
    it("renders the element with its base class", async () => {
        await mount("lightbox-dialog");
        expect(el()).not.toBeNull();
        expect(el().classList.contains("lightbox-dialog")).toBe(true);
    });

    it("next counts a step and dispatches next; close closes", async () => {
        await mount("lightbox-dialog");
        await tick();
        const next = vi.fn();
        el().addEventListener("next", next);
        el().querySelector(".lightbox-dialog-next").click();
        await tick();
        expect(next).toHaveBeenCalledTimes(1);
        expect(window.Alpine.$data(el()).step).toBe("next");
        el().dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
        );
        await tick();
        expect(window.Alpine.$data(el()).step).toBe("previous");
        el().querySelector(".lightbox-dialog-close").click();
        await tick();
        expect(el().hasAttribute("open")).toBe(false);
    });
});
