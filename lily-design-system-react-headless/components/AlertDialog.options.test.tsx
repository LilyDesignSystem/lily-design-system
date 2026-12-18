// AlertDialog's heading level, class hooks, dismissible and focus targets, as Svelte's (tasks.md P85-T16, P85-T26).
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import AlertDialog, { type AlertDialogProps } from "./AlertDialog";

function setup(props: Partial<AlertDialogProps> = {}) {
    const onChange = vi.fn();
    render(
        <AlertDialog
            open
            title="Delete this record?"
            description="This cannot be undone."
            onChange={onChange}
            {...props}
        >
            <button>Delete</button>
            <button>Cancel</button>
        </AlertDialog>,
    );
    return { onChange, dialog: document.querySelector("dialog")! };
}

describe("AlertDialog options", () => {
    test("the title is a paragraph by default and a heading when asked, with the same class and id", () => {
        const { dialog } = setup();
        const title = dialog.querySelector(".alert-dialog-title")!;
        expect(title.localName).toBe("p");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
        expect(screen.queryByRole("heading")).toBeNull();
    });

    test("headingLevel puts the title in the page's outline and it still names the dialog", () => {
        const { dialog } = setup({ headingLevel: 2 });
        const title = screen.getByRole("heading", { level: 2, name: "Delete this record?" });
        expect(title.className).toBe("alert-dialog-title");
        expect(dialog.getAttribute("aria-labelledby")).toBe(title.id);
    });

    test("the content and description carry class hooks", () => {
        const { dialog } = setup();
        const description = dialog.querySelector(
            ".alert-dialog-content > .alert-dialog-description",
        )!;
        expect(dialog.getAttribute("aria-describedby")).toBe(description.id);
    });

    test("Escape asks to close once", () => {
        const { dialog, onChange } = setup();
        fireEvent.keyDown(dialog, { key: "Escape" });
        expect(onChange.mock.calls).toEqual([[false]]);
    });

    test("dismissible false refuses Escape and the native cancel", () => {
        const { dialog, onChange } = setup({ dismissible: false });
        expect(fireEvent.keyDown(dialog, { key: "Escape" })).toBe(false);
        expect(fireEvent(dialog, new Event("cancel", { cancelable: true }))).toBe(false);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("initialFocus takes focus on opening", () => {
        setup({ initialFocus: () => screen.getByRole("button", { name: "Cancel" }) });
        expect(document.activeElement?.textContent).toBe("Cancel");
    });
});
