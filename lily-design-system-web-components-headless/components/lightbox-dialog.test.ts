import { afterEach, describe, expect, test, vi } from "vitest";

import { LightboxDialog } from "./lightbox-dialog.js";

if (!customElements.get("lily-lightbox-dialog")) {
    customElements.define("lily-lightbox-dialog", LightboxDialog);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function make(attrs = "", caption = true) {
    document.body.innerHTML = `<lily-lightbox-dialog class="extra" label="Harbour, photo 2 of 3" close-label="Close" data-x="1" ${attrs}><p>PICTURE</p>${caption ? "<span caption>At dawn</span>" : ""}</lily-lightbox-dialog>`;
    const host = document.querySelector<LightboxDialog>("lily-lightbox-dialog")!;
    const dialog = host.querySelector("dialog")!;
    const key = (init: KeyboardEventInit) =>
        dialog.dispatchEvent(
            new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }),
        );
    const part = (name: string) => dialog.querySelector<HTMLElement>(`.lightbox-dialog-${name}`)!;
    return { host, dialog, key, part };
}

describe("LightboxDialog", () => {
    test("is closed without open", () => {
        const { dialog } = make();
        expect(dialog.open).toBe(false);
    });

    test("is a modal dialog named by its label, with the close button first and focus inside", () => {
        const { dialog, part } = make("open");
        expect(dialog.open).toBe(true);
        expect(dialog.className).toBe("lightbox-dialog extra");
        expect(dialog.getAttribute("aria-label")).toBe("Harbour, photo 2 of 3");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        expect(dialog.getAttribute("data-x")).toBe("1");
        expect(dialog.firstElementChild).toBe(part("close"));
        expect(part("close").textContent).toBe("Close");
        expect(dialog.contains(document.activeElement)).toBe(true);
        expect(part("figure").querySelector("p")!.textContent).toBe("PICTURE");
        expect(part("caption").textContent).toBe("At dawn");
        expect(part("caption").hidden).toBe(false);
        expect(part("previous").hidden).toBe(true);
        expect(part("next").hidden).toBe(true);
    });

    test("without a caption child the caption is hidden", () => {
        const { part } = make("open", false);
        expect(part("caption").hidden).toBe(true);
    });

    test("the close button and Escape close it, dispatching lily-close", () => {
        const { host, part, key } = make("open");
        const closed = vi.fn();
        host.addEventListener("lily-close", closed);
        part("close").click();
        expect(host.hasAttribute("open")).toBe(false);
        host.setAttribute("open", "");
        key({ key: "Escape" });
        expect(host.hasAttribute("open")).toBe(false);
        expect(closed).toHaveBeenCalledTimes(2);
        part("close").click();
        expect(closed).toHaveBeenCalledTimes(2);
    });

    test("the native cancel and close events keep open in step", () => {
        const { host, dialog } = make("open");
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(host.hasAttribute("open")).toBe(false);
        host.setAttribute("open", "");
        dialog.removeAttribute("open");
        dialog.dispatchEvent(new Event("close"));
        expect(host.hasAttribute("open")).toBe(false);
    });

    test("previous and next buttons, and the arrows, report; modifier arrows do not", () => {
        const { host, part, key } = make('open previous-label="Previous" next-label="Next"');
        const log: string[] = [];
        host.onPrevious = () => log.push("onPrevious");
        host.onNext = () => log.push("onNext");
        host.addEventListener("previous", () => log.push("previous"));
        host.addEventListener("next", () => log.push("next"));
        expect(part("previous").textContent).toBe("Previous");
        part("previous").click();
        part("next").click();
        key({ key: "ArrowLeft" });
        key({ key: "ArrowRight" });
        key({ key: "ArrowRight", ctrlKey: true });
        key({ key: "ArrowUp" });
        expect(log).toEqual([
            "onPrevious",
            "previous",
            "onNext",
            "next",
            "onPrevious",
            "previous",
            "onNext",
            "next",
        ]);
    });

    test("right-to-left swaps the arrows; an arrow without its button does nothing", () => {
        const { host, dialog, key } = make('open next-label="Next"');
        const log: string[] = [];
        host.addEventListener("previous", () => log.push("previous"));
        host.addEventListener("next", () => log.push("next"));
        key({ key: "ArrowLeft" });
        expect(log).toEqual([]);
        dialog.style.direction = "rtl";
        key({ key: "ArrowLeft" });
        expect(log).toEqual(["next"]);
    });

    test("reconnecting keeps one dialog; disconnecting closes it", () => {
        const { host } = make("open");
        document.body.append(host);
        expect(host.querySelectorAll("dialog")).toHaveLength(1);
        host.remove();
        expect(host.querySelector("dialog")!.open).toBe(false);
    });
});
