import { fireEvent, render } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";
import Drawer from "./Drawer";
import Sheet from "./Sheet";
import SlideOutDrawer from "./SlideOutDrawer";
import FileDialog from "./FileDialog";
import LightboxDialog from "./LightboxDialog";
import TimeoutDialog from "./TimeoutDialog";

type DialogProps = import("./Dialog").DialogEvents & { open: boolean; children: React.ReactNode };
type Change = (open: boolean) => void;
const examples = {
    Dialog: (props: DialogProps, change: Change) => (
        <Dialog
            {...props}
            label="Review"
            onChange={change}
        />
    ),
    Drawer: (props: DialogProps, change: Change) => (
        <Drawer
            {...props}
            label="Review"
            onChange={change}
        />
    ),
    Sheet: (props: DialogProps, change: Change) => (
        <Sheet
            {...props}
            label="Review"
            onChange={change}
        />
    ),
    FileDialog: (props: DialogProps, change: Change) => (
        <FileDialog
            {...props}
            label="Review"
            onChange={change}
        />
    ),
    AlertDialog: (props: DialogProps, change: Change) => (
        <AlertDialog
            {...props}
            title="Review"
            onChange={change}
        />
    ),
    LightboxDialog: (props: DialogProps, change: Change) => (
        <LightboxDialog
            {...props}
            label="Review"
            closeLabel="Close"
            onChange={change}
        />
    ),
    SlideOutDrawer: (props: DialogProps, change: Change) => (
        <SlideOutDrawer
            {...props}
            label="Review"
            onOpenChange={change}
        />
    ),
};
for (const [name, example] of Object.entries(examples)) {
    function setup() {
        const change = vi.fn();
        const onCancel = vi.fn();
        const onKeyDown = vi.fn();
        const onClose = vi.fn();
        const props = {
            open: true,
            onCancel,
            onKeyDown,
            onClose,
            children: <button>Review</button>,
        };
        const { container } = render(example(props, change));
        return { dialog: container.querySelector("dialog")!, change, onKeyDown, onCancel, onClose };
    }
    test(name + " runs the caller's key handler and respects cancellation and composition", () => {
        const { dialog, change, onKeyDown } = setup();
        fireEvent.keyDown(dialog, { key: "Escape", isComposing: true });
        fireEvent.keyDown(dialog, { key: "Escape", keyCode: 229 });
        onKeyDown.mockImplementationOnce((event) => event.preventDefault());
        fireEvent.keyDown(dialog, { key: "Escape" });
        expect(change).not.toHaveBeenCalled();
        fireEvent.keyDown(dialog, { key: "Escape" });
        expect(onKeyDown).toHaveBeenCalledTimes(4);
        expect(change).toHaveBeenCalledExactlyOnceWith(false);
    });
    test(name + " honors a vetoed cancel and handles the next native request", () => {
        const { dialog, change, onCancel } = setup();
        const cancel = () => fireEvent(dialog, new Event("cancel", { cancelable: true }));
        onCancel.mockImplementationOnce((event) => event.preventDefault());
        cancel();
        expect(change).not.toHaveBeenCalled();
        expect(cancel()).toBe(false);
        expect(onCancel).toHaveBeenCalledTimes(2);
        expect(change).toHaveBeenCalledExactlyOnceWith(false);
    });
    test(name + " reports its own native close once even with an onClose listener", () => {
        const { dialog, change, onClose } = setup();
        dialog.removeAttribute("open");
        fireEvent(dialog, new Event("close"));
        expect(onClose).toHaveBeenCalledTimes(1);
        expect(change).toHaveBeenCalledExactlyOnceWith(false);
    });
}
test("closing a nested dialog leaves a timeout warning active", () => {
    const onCancel = vi.fn();
    const onClose = vi.fn();
    const { container } = render(
        <TimeoutDialog
            label="Session"
            open
            onCancel={onCancel}
            onClose={onClose}
        >
            <dialog open>Details</dialog>
        </TimeoutDialog>,
    );
    const inner = container.querySelector("dialog dialog")!;
    fireEvent(inner, new Event("cancel", { cancelable: true }));
    fireEvent(inner, new Event("close"));
    expect(onCancel).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    expect(container.querySelector("dialog")!.open).toBe(true);
});
test("lightbox navigation leaves arrow keys to editable controls", () => {
    const onNext = vi.fn();
    const { getByRole } = render(
        <LightboxDialog
            label="Photos"
            open
            closeLabel="Close"
            nextLabel="Next"
            onNext={onNext}
        >
            <input aria-label="Caption" />
        </LightboxDialog>,
    );
    fireEvent.keyDown(getByRole("textbox"), { key: "ArrowRight" });
    expect(onNext).not.toHaveBeenCalled();
    fireEvent.keyDown(getByRole("dialog"), { key: "ArrowRight" });
    expect(onNext).toHaveBeenCalledTimes(1);
});
