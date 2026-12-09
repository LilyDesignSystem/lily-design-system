// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "./lightbox-dialog.js";

afterEach(() => {
    document.body.innerHTML = "";
});

const params = {
    label: "Harbour, photo 1 of 3",
    closeLabel: "Close",
    html: "<p>PICTURE</p>",
};

describe("lightboxDialog", () => {
    it("renders a named modal dialog with the close button first", () => {
        const { document } = render("lightbox-dialog", {
            ...params,
            id: "photo",
            classes: "extra",
        });
        const dialog = document.querySelector("dialog.lightbox-dialog.extra");
        expect(dialog.id).toBe("photo");
        expect(dialog.getAttribute("aria-label")).toBe("Harbour, photo 1 of 3");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        expect(dialog.hasAttribute("open")).toBe(false);
        expect(dialog.firstElementChild.className).toBe("lightbox-dialog-close");
        expect(dialog.querySelector("figure p").textContent).toBe("PICTURE");
        expect(dialog.querySelector("figcaption")).toBeNull();
        expect(dialog.querySelector(".lightbox-dialog-previous")).toBeNull();
    });

    it("renders a caption and the previous and next buttons", () => {
        const { document } = render("lightbox-dialog", {
            ...params,
            captionHtml: "At dawn",
            previousLabel: "Previous",
            nextLabel: "Next",
        });
        expect(document.querySelector("figcaption.lightbox-dialog-caption").textContent).toBe(
            "At dawn",
        );
        expect(document.querySelector(".lightbox-dialog-previous").textContent).toBe("Previous");
        expect(document.querySelector(".lightbox-dialog-next").textContent).toBe("Next");
    });

    it("contains no <style> or <script> tags", () => {
        const { html } = render("lightbox-dialog", params);
        expect(html).not.toContain("<style");
        expect(html).not.toContain("<script");
    });
});

describe("lightbox-dialog.js", () => {
    it("next dispatches next; the close button closes", () => {
        document.body.innerHTML = render("lightbox-dialog", { ...params, nextLabel: "Next" }).html;
        const dialog = document.querySelector("dialog");
        dialog.setAttribute("open", "");
        autoInit();
        const next = vi.fn();
        dialog.addEventListener("next", next);
        document.querySelector(".lightbox-dialog-next").click();
        expect(next).toHaveBeenCalledTimes(1);
        dialog.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
        );
        expect(next).toHaveBeenCalledTimes(2);
        document.querySelector(".lightbox-dialog-close").click();
        expect(dialog.hasAttribute("open")).toBe(false);
    });
});
