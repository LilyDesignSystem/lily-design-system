import { cleanup, fireEvent, render, screen } from "@testing-library/vue";
import { afterEach, describe, expect, test, vi } from "vitest";

import Subject from "./LightboxDialog.vue";

afterEach(cleanup);

describe("LightboxDialog", () => {
    test("renders nothing while closed", () => {
        const { container } = render(Subject, {
            props: { label: "Harbour, photo 2 of 3", closeLabel: "Close", open: true, open: false },
            slots: { default: "<p>PICTURE</p>" },
        });
        expect(container.querySelector("dialog")).toBeNull();
    });

    test("is a modal dialog named by its label, with the close button first and focus inside", async () => {
        const props = { label: "Harbour, photo 2 of 3", closeLabel: "Close" };
        // Opened after mounting, as a person would (the dialog moves focus as it opens).
        const { container, rerender } = render(Subject, {
            props: { ...props, open: false },
            attrs: { class: "extra" },
            slots: { default: "<p>PICTURE</p>", caption: "<span>At dawn</span>" },
        });
        await rerender({ ...props, open: true });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.className).toContain("lightbox-dialog");
        expect(dialog.className).toContain("extra");
        expect(dialog.getAttribute("aria-label")).toBe("Harbour, photo 2 of 3");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const close = dialog.firstElementChild as HTMLButtonElement;
        expect(close.className).toBe("lightbox-dialog-close");
        expect(close.textContent!.trim()).toBe("Close");
        await vi.waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
        expect(dialog.querySelector("figure.lightbox-dialog-figure p")!.textContent).toBe(
            "PICTURE",
        );
        expect(
            dialog.querySelector("figcaption.lightbox-dialog-caption")!.textContent!.trim(),
        ).toBe("At dawn");
        expect(dialog.querySelector(".lightbox-dialog-previous")).toBeNull();
        expect(dialog.querySelector(".lightbox-dialog-next")).toBeNull();
    });

    test("the close button closes it", async () => {
        const { container } = render(Subject, {
            props: { label: "Harbour, photo 2 of 3", closeLabel: "Close", open: true },
            slots: { default: "<p>PICTURE</p>" },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Close" }));
        await vi.waitFor(() => expect(container.querySelector("dialog")).toBeNull());
    });

    test("Escape closes it", async () => {
        const { container } = render(Subject, {
            props: { label: "Harbour, photo 2 of 3", closeLabel: "Close", open: true },
            slots: { default: "<p>PICTURE</p>" },
        });
        await fireEvent.keyDown(container.querySelector("dialog")!, { key: "Escape" });
        await vi.waitFor(() => expect(container.querySelector("dialog")).toBeNull());
    });

    test("previous and next buttons, and the arrows, call their callbacks", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(Subject, {
            props: {
                label: "Harbour, photo 2 of 3",
                closeLabel: "Close",
                open: true,
                previousLabel: "Previous",
                nextLabel: "Next",
                onPrevious,
                onNext,
            },
            slots: { default: "<p>PICTURE</p>" },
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
        await fireEvent.keyDown(dialog, { key: "ArrowLeft", ctrlKey: true });
        await fireEvent.keyDown(dialog, { key: "ArrowUp" });
        expect(onPrevious).toHaveBeenCalledTimes(2);
        expect(onNext).toHaveBeenCalledTimes(2);
    });

    test("right-to-left swaps the arrows", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(Subject, {
            props: {
                label: "Harbour, photo 2 of 3",
                closeLabel: "Close",
                open: true,
                previousLabel: "Previous",
                nextLabel: "Next",
                onPrevious,
                onNext,
            },
            slots: { default: "<p>PICTURE</p>" },
        });
        const dialog = container.querySelector("dialog")!;
        dialog.style.direction = "rtl";
        await fireEvent.keyDown(dialog, { key: "ArrowLeft" });
        expect(onNext).toHaveBeenCalledTimes(1);
        expect(onPrevious).not.toHaveBeenCalled();
    });

    test("an arrow without its button does nothing", async () => {
        const onPrevious = vi.fn();
        const onNext = vi.fn();
        const { container } = render(Subject, {
            props: {
                label: "Harbour, photo 2 of 3",
                closeLabel: "Close",
                open: true,
                nextLabel: "Next",
                onPrevious,
                onNext,
            },
            slots: { default: "<p>PICTURE</p>" },
        });
        await fireEvent.keyDown(container.querySelector("dialog")!, { key: "ArrowLeft" });
        expect(onPrevious).not.toHaveBeenCalled();
        expect(container.querySelector("dialog")).not.toBeNull();
    });
});
