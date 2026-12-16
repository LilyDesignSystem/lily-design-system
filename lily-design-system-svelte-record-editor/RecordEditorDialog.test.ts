import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet, flushSync } from "svelte";
import RecordEditorDialog from "./RecordEditorDialog.svelte";

const body = createRawSnippet(() => ({
    render: () => `<div><label for="t">Title</label><input id="t"></div>`,
}));

function setup(props: Record<string, unknown> = {}) {
    const onrequestclose = vi.fn();
    const result = render(RecordEditorDialog, {
        props: {
            heading: "Edit roadmap",
            closeLabel: "Close",
            children: body,
            onrequestclose,
            ...props,
        },
    });
    return { onrequestclose, ...result };
}

describe("RecordEditorDialog", () => {
    test("renders nothing while closed (the Roadmaps audit, 2026-12-16)", () => {
        const { container } = setup({ placement: "side" });
        expect(container.querySelector("dialog")).toBeNull();
        expect(container.querySelector("input")).toBeNull();
    });

    test("open: a modal dialog named by its heading, with data-placement", () => {
        const { container } = setup({ placement: "side", open: true });
        const dialog = container.querySelector("dialog")!;
        expect(dialog.className).toContain("record-editor-dialog");
        expect(dialog.open).toBe(true);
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
        const { container, onrequestclose } = setup({ open: true });
        await user.click(screen.getByRole("button", { name: "Close", hidden: true }));
        expect(onrequestclose).toHaveBeenLastCalledWith("close");
        const dialog = container.querySelector("dialog")!;
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(onrequestclose).toHaveBeenLastCalledWith("escape");
        expect(dialog.open).toBe(true);
    });

    test("busy refuses both requests", async () => {
        const user = userEvent.setup();
        const { container, onrequestclose } = setup({ open: true, busy: true });
        const close = screen.getByRole("button", { name: "Close", hidden: true });
        expect(close.getAttribute("aria-disabled")).toBe("true");
        await user.click(close);
        container.querySelector("dialog")!.dispatchEvent(new Event("cancel", { cancelable: true }));
        expect(onrequestclose).not.toHaveBeenCalled();
    });

    test("closing returns focus to the opener, or to the fallback when the opener is gone", async () => {
        const opener = document.createElement("button");
        const fallback = document.createElement("h1");
        fallback.tabIndex = -1;
        document.body.append(opener, fallback);
        opener.focus();
        const { rerender } = setup({ open: true, returnFocus: () => fallback });
        await rerender({ open: false });
        expect(document.activeElement).toBe(opener);

        await rerender({ open: true });
        opener.remove();
        await rerender({ open: false });
        expect(document.activeElement).toBe(fallback);
        fallback.remove();
    });

    test("headingLevel picks the heading element", () => {
        const { container } = setup({ headingLevel: 3, open: true });
        expect(container.querySelector("h3")!.textContent).toBe("Edit roadmap");
        flushSync();
    });

    test("a late close event from a dialog already taken out of the page does not reopen anything", async () => {
        const { container, rerender } = setup({ open: true });
        const old = container.querySelector("dialog")!;
        await rerender({ open: false });
        expect(container.querySelector("dialog")).toBeNull();
        await rerender({ open: true });
        expect(container.querySelector("dialog")).not.toBe(old);
        const showModal = vi.spyOn(old, "showModal");
        old.dispatchEvent(new Event("close"));
        expect(showModal).not.toHaveBeenCalled();
    });
});
