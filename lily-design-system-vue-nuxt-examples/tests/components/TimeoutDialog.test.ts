import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/vue";
import { nextTick } from "vue";
import TimeoutDialog from "../../components/TimeoutDialog.vue";

describe("TimeoutDialog", () => {
    it("renders with class", () => {
        const { container } = render(TimeoutDialog, {
            props: { label: "Test" },
            slots: { default: "content" },
        });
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

    function session(props: Record<string, unknown> = {}) {
        const changes: boolean[] = [];
        const view = render(TimeoutDialog, {
            props: {
                label: "Session",
                open: true,
                "onUpdate:open": (value: boolean) => {
                    changes.push(value);
                    void view.rerender({ open: value });
                },
                ...props,
            },
            slots: { default: "Soon" },
        });
        return { ...view, changes, dialog: view.container.querySelector("dialog")! };
    }

    it("reports a native close once, and the next warning opens it again", async () => {
        const { dialog, changes, rerender } = session();
        expect(dialog.open).toBe(true);
        nativeClose(dialog);
        await nextTick();
        expect(changes).toEqual([false]);
        await rerender({ open: true });
        expect(dialog.open).toBe(true);
    });

    it("a late close event leaves a warning that is shown again", async () => {
        const { dialog, changes } = session();
        dialog.dispatchEvent(new Event("close"));
        await nextTick();
        expect(changes).toEqual([]);
        expect(dialog.open).toBe(true);
    });

    it("says nothing when the app closes it", async () => {
        const { dialog, changes, rerender } = session();
        await rerender({ open: false });
        expect(dialog.open).toBe(false);
        dialog.dispatchEvent(new Event("close"));
        expect(changes).toEqual([]);
    });

    it("dismissible false refuses Escape's cancel request, and the app's own cancel listener is still called", () => {
        for (const dismissible of [true, false]) {
            const onCancel = vi.fn();
            const { dialog, unmount } = session({ label: "", dismissible, onCancel });
            const cancel = new Event("cancel", { cancelable: true });
            dialog.dispatchEvent(cancel);
            expect(cancel.defaultPrevented).toBe(!dismissible);
            expect(onCancel).toHaveBeenCalledTimes(1);
            expect(dialog.hasAttribute("aria-label")).toBe(false);
            unmount();
        }
    });
});
