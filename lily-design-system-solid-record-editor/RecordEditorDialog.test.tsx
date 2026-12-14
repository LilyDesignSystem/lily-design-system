import { describe, expect, test, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { render, screen } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { RecordEditorDialog, type RecordEditorDialogProps } from "./RecordEditorDialog";

const body = () => (
    <div>
        <label for="t">Title</label>
        <input id="t" />
    </div>
);

function setup(props: Partial<RecordEditorDialogProps> = {}) {
    const onRequestClose = vi.fn();
    const [more, setMore] = createSignal<Partial<RecordEditorDialogProps>>({});
    const result = render(() => (
        <RecordEditorDialog
            heading="Edit roadmap"
            closeLabel="Close"
            onRequestClose={onRequestClose}
            {...props}
            {...more()}
        >
            {body()}
        </RecordEditorDialog>
    ));
    return {
        onRequestClose,
        ...result,
        rerender: (next: Partial<RecordEditorDialogProps>) => {
            setMore(next);
            flush();
        },
    };
}

describe("RecordEditorDialog", () => {
    test("a dialog named by its heading, with data-placement, closed until open", () => {
        const { container } = setup({ placement: "side" });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.className).toContain("record-editor-dialog");
        expect(dialog.open).toBe(false);
        expect(dialog.getAttribute("data-placement")).toBe("side");
        expect(dialog.getAttribute("aria-modal")).toBe("true");
        const heading = container.querySelector("h2")!;
        expect(dialog.getAttribute("aria-labelledby")).toBe(heading.id);
        expect(heading.textContent).toBe("Edit roadmap");
    });

    test("open shows it modally and focuses the first field, not the close button", async () => {
        const { container } = setup({ open: true });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.open).toBe(true);
        await vi.waitFor(() => expect(document.activeElement).toBe(container.querySelector("#t")));
    });

    test("the close button and Escape request closing with a reason; the dialog stays open", async () => {
        const user = userEvent.setup();
        const { container, onRequestClose } = setup({ open: true });
        await user.click(screen.getByRole("button", { name: "Close", hidden: true }));
        expect(onRequestClose).toHaveBeenLastCalledWith("close");
        const dialog = container.querySelector("dialog")!;
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(onRequestClose).toHaveBeenLastCalledWith("escape");
        expect(dialog.open).toBe(true);
    });

    test("busy refuses both requests", async () => {
        const user = userEvent.setup();
        const { container, onRequestClose } = setup({ open: true, busy: true });
        const close = screen.getByRole("button", { name: "Close", hidden: true });
        expect(close.getAttribute("aria-disabled")).toBe("true");
        await user.click(close);
        container.querySelector("dialog")!.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(onRequestClose).not.toHaveBeenCalled();
    });

    test("closing returns focus to the opener, or to the fallback when the opener is gone", async () => {
        const opener = document.createElement("button");
        const fallback = document.createElement("h1");
        fallback.tabIndex = -1;
        document.body.append(opener, fallback);
        opener.focus();
        const { rerender } = setup({ open: true, returnFocus: () => fallback });
        rerender({ open: false });
        expect(document.activeElement).toBe(opener);

        rerender({ open: true });
        opener.remove();
        rerender({ open: false });
        expect(document.activeElement).toBe(fallback);
        fallback.remove();
    });

    test("headingLevel picks the heading element", () => {
        const { container } = setup({ headingLevel: 3 });
        expect(container.querySelector("h3")!.textContent).toBe("Edit roadmap");
    });
});
