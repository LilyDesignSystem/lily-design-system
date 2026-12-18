// A changed `open` prop is applied in the render that changes it (tasks.md P96-T53, P96-T60): when that render commits the
// panel is in the page, so the next key press is the panel's, never the page's behind it.
import { render } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it } from "vitest";
import AlertDialog from "./AlertDialog";
import Dialog from "./Dialog";
import Drawer from "./Drawer";
import FileDialog from "./FileDialog";
import LightboxDialog from "./LightboxDialog";
import Sheet from "./Sheet";
import SlideOutDrawer from "./SlideOutDrawer";

const modals: [string, (open: boolean) => React.ReactNode][] = [
    [
        "Dialog",
        (open) => (
            <Dialog
                label="Panel"
                open={open}
            >
                Text
            </Dialog>
        ),
    ],
    [
        "AlertDialog",
        (open) => (
            <AlertDialog
                title="Panel"
                open={open}
            >
                Text
            </AlertDialog>
        ),
    ],
    [
        "FileDialog",
        (open) => (
            <FileDialog
                label="Panel"
                open={open}
            >
                Text
            </FileDialog>
        ),
    ],
    [
        "Drawer",
        (open) => (
            <Drawer
                label="Panel"
                open={open}
            >
                Text
            </Drawer>
        ),
    ],
    [
        "Sheet",
        (open) => (
            <Sheet
                label="Panel"
                open={open}
            >
                Text
            </Sheet>
        ),
    ],
    [
        "SlideOutDrawer",
        (open) => (
            <SlideOutDrawer
                label="Panel"
                open={open}
            >
                Text
            </SlideOutDrawer>
        ),
    ],
    [
        "LightboxDialog",
        (open) => (
            <LightboxDialog
                label="Panel"
                closeLabel="Close"
                open={open}
            >
                Text
            </LightboxDialog>
        ),
    ],
];

describe.each(modals)("%s", (_name, modal) => {
    it("is shown, then gone, in the same commit as the open prop", () => {
        const seen: boolean[] = [];
        function Page({ open }: { open: boolean }) {
            useLayoutEffect(() => {
                seen.push(document.querySelector("dialog")?.open ?? false);
            }, [open]);
            return modal(open);
        }
        const { rerender } = render(<Page open={false} />);
        rerender(<Page open />);
        rerender(<Page open={false} />);
        expect(seen).toEqual([false, true, false]);
    });
});
