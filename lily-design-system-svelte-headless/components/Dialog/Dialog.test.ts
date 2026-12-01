import { render, screen } from "@testing-library/svelte";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Dialog.svelte";
import { modalDialog } from "./modal";

function textSnippet(text: string) {
    return (($$anchor: Comment) => {
        const node = document.createTextNode(text);
        $$anchor.before(node);
    }) as any;
}

describe("Dialog", () => {
    test("hidden when open is false", () => {
        render(Subject, {
            props: { label: "Confirm", open: false, children: textSnippet("Content") },
        });
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("visible when open is true", () => {
        render(Subject, {
            props: { label: "Confirm", open: true, children: textSnippet("Content") },
        });
        expect(screen.getByRole("dialog", { name: "Confirm" })).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Settings", open: true, children: textSnippet("C") } });
        expect(screen.getByRole("dialog").getAttribute("aria-label")).toBe("Settings");
    });

    test("has aria-modal when modal", () => {
        render(Subject, {
            props: { label: "D", open: true, modal: true, children: textSnippet("C") },
        });
        expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBe("true");
    });

    test("no aria-modal when non-modal", () => {
        render(Subject, {
            props: { label: "D", open: true, modal: false, children: textSnippet("C") },
        });
        expect(screen.getByRole("dialog").getAttribute("aria-modal")).toBeNull();
    });

    test("renders children", () => {
        render(Subject, {
            props: { label: "D", open: true, children: textSnippet("Hello dialog") },
        });
        expect(screen.getByRole("dialog").textContent).toContain("Hello dialog");
    });

    test("Escape key closes the dialog", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "D", open: true, children: textSnippet("C") } });
        const dialog = screen.getByRole("dialog");
        dialog.focus();
        await user.keyboard("{Escape}");
        expect(screen.queryByRole("dialog")).toBeNull();
    });

    test("passes through attributes", () => {
        render(Subject, {
            props: { label: "D", open: true, "data-testid": "dlg", children: textSnippet("C") },
        });
        expect(screen.getByTestId("dlg")).toBeTruthy();
    });
});

describe("modalDialog action", () => {
    test("update with the same modality is a no-op, and destroy when already closed is safe", () => {
        const dialog = document.createElement("dialog");
        document.body.appendChild(dialog);
        const action = modalDialog(dialog, false);
        expect(dialog.open).toBe(true);
        action.update(false);
        expect(dialog.open).toBe(true);
        dialog.removeAttribute("open");
        action.destroy();
        expect(dialog.open).toBe(false);
        dialog.remove();
    });

    test("handles environments where document is undefined", () => {
        const fake = {
            open: false,
            setAttribute() {
                fake.open = true;
            },
            removeAttribute() {
                fake.open = false;
            },
        };
        const dialog = fake as unknown as HTMLDialogElement;
        vi.stubGlobal("document", undefined);
        try {
            const action = modalDialog(dialog, false);
            expect(dialog.open).toBe(true);
            action.destroy();
            expect(dialog.open).toBe(false);
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
