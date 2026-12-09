import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, test, vi } from "vitest";

import LightboxDialog from "./LightboxDialog.svelte";

function textSnippet(tag: string, text: string) {
    return (($$anchor: Comment) => {
        const el = document.createElement(tag);
        el.textContent = text;
        $$anchor.before(el);
    }) as any;
}

const base = {
    label: "Harbour, photo 2 of 3",
    closeLabel: "Close",
    open: true,
    children: textSnippet("p", "PICTURE"),
};

describe("LightboxDialog", () => {
    test("renders nothing while closed", () => {
        const { container } = render(LightboxDialog, { props: { ...base, open: false } });
        expect(container.querySelector("dialog")).toBeNull();
    });

    test("is a modal dialog named by its label, with the close button first and focused", () => {
        const { container } = render(LightboxDialog, {
            props: { ...base, class: "extra", id: "box", caption: textSnippet("span", "At dawn") },
        });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.className).toBe("lightbox-dialog extra");
        expect(dialog.id).toBe("box");
        expect(dialog.getAttribute("aria-label")).toBe("Harbour, photo 2 of 3");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const close = dialog.firstElementChild as HTMLButtonElement;
        expect(close.className).toBe("lightbox-dialog-close");
        expect(close.textContent).toBe("Close");
        expect(document.activeElement).toBe(close);
        expect(dialog.querySelector("figure.lightbox-dialog-figure p")!.textContent).toBe(
            "PICTURE",
        );
        expect(dialog.querySelector("figcaption.lightbox-dialog-caption")!.textContent).toBe(
            "At dawn",
        );
        expect(dialog.querySelector(".lightbox-dialog-previous")).toBeNull();
        expect(dialog.querySelector(".lightbox-dialog-next")).toBeNull();
    });

    test("the close button and Escape close it", async () => {
        const { container } = render(LightboxDialog, { props: base });
        await fireEvent.click(screen.getByRole("button", { name: "Close" }));
        expect(container.querySelector("dialog")).toBeNull();
        const second = render(LightboxDialog, { props: base });
        await fireEvent.keyDown(second.container.querySelector("dialog")!, { key: "Escape" });
        expect(second.container.querySelector("dialog")).toBeNull();
    });

    test("previous and next buttons, and the arrows, call their callbacks", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, previousLabel: "Previous", nextLabel: "Next", onPrevious, onNext },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Previous" }));
        await fireEvent.click(screen.getByRole("button", { name: "Next" }));
        expect(onPrevious).toHaveBeenCalledTimes(1);
        expect(onNext).toHaveBeenCalledTimes(1);
        const dialog = container.querySelector("dialog")!;
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        await fireEvent.keyDown(dialog, { key: "ArrowRight" });
        expect(onPrevious).toHaveBeenCalledTimes(2);
        expect(onNext).toHaveBeenCalledTimes(2);
        await fireEvent.keyDown(dialog, { key: "ArrowRight", altKey: true });
        await fireEvent.keyDown(dialog, { key: "ArrowLeft", metaKey: true });
        await fireEvent.keyDown(dialog, { key: "ArrowUp" });
        expect(onPrevious).toHaveBeenCalledTimes(2);
        expect(onNext).toHaveBeenCalledTimes(2);
    });

    test("right-to-left swaps the arrows", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, previousLabel: "Previous", nextLabel: "Next", onPrevious, onNext },
        });
        const dialog = container.querySelector("dialog")!;
        dialog.style.direction = "rtl";
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onPrevious).not.toHaveBeenCalled();
    });

    test("an arrow without its button does nothing", async () => {
        const onPrevious = vi.fn();
        const { container } = render(LightboxDialog, {
            props: { ...base, nextLabel: "Next", onPrevious },
        });
        const dialog = container.querySelector("dialog")!;
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onPrevious).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).not.toBeNull();
    });
});
