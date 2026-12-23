import { fireEvent, render } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { expect, test, vi } from "vitest";
import Dialog from "./Dialog/Dialog.svelte";
import Drawer from "./Drawer/Drawer.svelte";
import Sheet from "./Sheet/Sheet.svelte";
import SlideOutDrawer from "./SlideOutDrawer/SlideOutDrawer.svelte";
import AlertDialog from "./AlertDialog/AlertDialog.svelte";
import FileDialog from "./FileDialog/FileDialog.svelte";
import LightboxDialog from "./LightboxDialog/LightboxDialog.svelte";

const children = createRawSnippet(() => ({ render: () => "<p>Review the details.</p>" }));

for (const [name, Subject] of Object.entries({
    Dialog,
    Drawer,
    Sheet,
    SlideOutDrawer,
    AlertDialog,
    FileDialog,
    LightboxDialog,
})) {
    function setup() {
        const oncancel = vi.fn();
        const onkeydown = vi.fn();
        const onclose = vi.fn();
        const props = {
            open: true,
            children,
            onkeydown,
            oncancel,
            onclose,
            ...(Subject === AlertDialog
                ? { title: "Review" }
                : {
                      label: "Review",
                      ...(Subject === LightboxDialog ? { closeLabel: "Close" } : {}),
                  }),
        };
        const { container } = render<typeof Subject>(Subject, { props });
        const dialog = container.querySelector("dialog")!;
        return { dialog, oncancel, onkeydown, onclose };
    }

    test(`${name} leaves Escape to text composition and respects a cancelled keydown`, async () => {
        const { dialog, onkeydown } = setup();
        await fireEvent.keyDown(dialog, { key: "Escape", isComposing: true });
        await fireEvent.keyDown(dialog, { key: "Escape", keyCode: 229 });
        expect(dialog.isConnected).toBe(true);
        onkeydown.mockImplementationOnce((event: KeyboardEvent) => event.preventDefault());
        await fireEvent.keyDown(dialog, { key: "Escape" });
        expect(onkeydown).toHaveBeenCalledTimes(3);
        expect(dialog.isConnected).toBe(true);
        await fireEvent.keyDown(dialog, { key: "Escape" });
        expect(dialog.isConnected).toBe(false);
    });

    test(`${name} lets a consumer veto native cancel and ignores a late close after dismissal`, async () => {
        const { dialog, oncancel, onclose } = setup();
        oncancel.mockImplementationOnce((event: Event) => event.preventDefault());
        await fireEvent(dialog, new Event("cancel", { cancelable: true }));
        expect(oncancel).toHaveBeenCalledTimes(1);
        expect(dialog.isConnected).toBe(true);
        await fireEvent(dialog, new Event("cancel", { cancelable: true }));
        expect(dialog.isConnected).toBe(false);
        await fireEvent(dialog, new Event("close"));
        expect(onclose).not.toHaveBeenCalled();
    });
}
