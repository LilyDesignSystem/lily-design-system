import { describe, it, expect, vi } from "vitest";
import { createSignal, flush } from "solid-js";
import { render } from "@solidjs/testing-library";
import TimeoutDialog from "./TimeoutDialog";

describe("TimeoutDialog", () => {
    it("renders with class", () => {
        const { container } = render(() => <TimeoutDialog label="Test">content</TimeoutDialog>);
        const el = container.querySelector(".timeout-dialog");
        expect(el).toBeTruthy();
    });
});

// tasks.md P86-T3: Escape closed the dialog and the app was not told, so the next session warning never opened.
describe("TimeoutDialog keeps open in step with the dialog", () => {
    // jsdom has no close(): what a browser does on Escape is the attribute gone, then a close event.
    function nativeClose(dialog: HTMLDialogElement) {
        dialog.removeAttribute("open");
        dialog.dispatchEvent(new Event("close"));
    }

    function session() {
        const [open, setOpen] = createSignal(true);
        const onChange = vi.fn((value: boolean) => void setOpen(value));
        const { container } = render(() => (
            <TimeoutDialog
                label="Session"
                open={open()}
                onChange={onChange}
            >
                Soon
            </TimeoutDialog>
        ));
        flush();
        return { dialog: container.querySelector("dialog")!, onChange, setOpen };
    }

    it("reports a native close once, and the next warning opens it again", () => {
        const { dialog, onChange, setOpen } = session();
        expect(dialog.open).toBe(true);
        nativeClose(dialog);
        flush();
        expect(onChange.mock.calls).toEqual([[false]]);
        setOpen(true);
        flush();
        expect(dialog.open).toBe(true);
    });

    it("a late close event leaves a warning that is shown again", () => {
        const { dialog, onChange } = session();
        dialog.dispatchEvent(new Event("close"));
        flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(dialog.open).toBe(true);
    });

    it("says nothing when the app closes it", () => {
        const { dialog, onChange, setOpen } = session();
        setOpen(false);
        flush();
        dialog.dispatchEvent(new Event("close"));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("dismissible false refuses Escape's cancel request, and the app's own onCancel is still called", () => {
        for (const dismissible of [true, false]) {
            const onCancel = vi.fn();
            const { container, unmount } = render(() => (
                <TimeoutDialog
                    label=""
                    open
                    dismissible={dismissible}
                    onCancel={onCancel}
                >
                    x
                </TimeoutDialog>
            ));
            flush();
            const cancel = new Event("cancel", { cancelable: true });
            container.querySelector("dialog")!.dispatchEvent(cancel);
            expect(cancel.defaultPrevented).toBe(!dismissible);
            expect(onCancel).toHaveBeenCalledTimes(1);
            expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
            unmount();
        }
    });
});
