import { describe, it, expect, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { useState } from "react";
import TimeoutDialog from "./TimeoutDialog";

describe("TimeoutDialog", () => {
    it("renders with class", () => {
        const { container } = render(<TimeoutDialog label="Test">content</TimeoutDialog>);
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

    function Session({ onChange }: { onChange?: (open: boolean) => void }) {
        const [open, setOpen] = useState(true);
        return (
            <>
                <button onClick={() => setOpen(true)}>warn</button>
                <TimeoutDialog
                    label="Session"
                    open={open}
                    onChange={(v) => {
                        onChange?.(v);
                        setOpen(v);
                    }}
                >
                    Soon
                </TimeoutDialog>
            </>
        );
    }

    it("reports a native close once, and the next warning opens it again", () => {
        const onChange = vi.fn();
        const { container, getByText } = render(<Session onChange={onChange} />);
        const dialog = container.querySelector("dialog")!;
        expect(dialog.open).toBe(true);
        act(() => nativeClose(dialog));
        expect(onChange.mock.calls).toEqual([[false]]);
        act(() => getByText("warn").click());
        expect(dialog.open).toBe(true);
    });

    it("a late close event leaves a warning that is shown again", () => {
        const onChange = vi.fn();
        const { container } = render(<Session onChange={onChange} />);
        const dialog = container.querySelector("dialog")!;
        act(() => void dialog.dispatchEvent(new Event("close")));
        expect(onChange).not.toHaveBeenCalled();
        expect(dialog.open).toBe(true);
    });

    it("says nothing when the app closes it", () => {
        const onChange = vi.fn();
        const { container, rerender } = render(
            <TimeoutDialog
                label="x"
                open
                onChange={onChange}
            >
                x
            </TimeoutDialog>,
        );
        rerender(
            <TimeoutDialog
                label="x"
                open={false}
                onChange={onChange}
            >
                x
            </TimeoutDialog>,
        );
        act(() => void container.querySelector("dialog")!.dispatchEvent(new Event("close")));
        expect(onChange).not.toHaveBeenCalled();
    });

    it("dismissible false refuses Escape's cancel request, and the app's own onCancel is still called", () => {
        for (const dismissible of [true, false]) {
            const onCancel = vi.fn();
            const { container, unmount } = render(
                <TimeoutDialog
                    label=""
                    open
                    dismissible={dismissible}
                    onCancel={onCancel}
                >
                    x
                </TimeoutDialog>,
            );
            const cancel = new Event("cancel", { cancelable: true });
            container.querySelector("dialog")!.dispatchEvent(cancel);
            expect(cancel.defaultPrevented).toBe(!dismissible);
            expect(onCancel).toHaveBeenCalledTimes(1);
            expect(container.querySelector("dialog")!.hasAttribute("aria-label")).toBe(false);
            unmount();
        }
    });
});
