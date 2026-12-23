import { render, fireEvent } from "@testing-library/svelte";
import { createRawSnippet, type Component, type Snippet } from "svelte";
import { test, expect, vi } from "vitest";
import Popover from "./Popover/Popover.svelte";
import Popup from "./Popup/Popup.svelte";
import FloatingPanel from "./FloatingPanel/FloatingPanel.svelte";
import HoverCard from "./HoverCard/HoverCard.svelte";
import ContextualHelp from "./ContextualHelp/ContextualHelp.svelte";
import Coachmark from "./Coachmark/Coachmark.svelte";
import PopconfirmDialog from "./PopconfirmDialog/PopconfirmDialog.svelte";
const children = createRawSnippet(() => ({ render: () => "<button>More</button>" }));
type Panel = Component<{
    label: string;
    children: Snippet;
    open: boolean;
    ontoggle: (event: Event) => void;
}>;
test.each(Object.entries<Panel>({ Popover, Popup, FloatingPanel, HoverCard }))(
    "%s keeps the caller's toggle handler and updates open after native dismissal",
    async (_, Subject) => {
        const ontoggle = vi.fn();
        const { container } = render(Subject, {
            props: { open: true, label: "Details", ontoggle, children },
        });
        const panel = container.firstElementChild as HTMLElement;
        expect(panel.hidden).toBe(false);
        const close = Object.assign(new Event("toggle"), { newState: "closed" });
        await fireEvent(panel, close);
        expect(ontoggle).toHaveBeenCalledExactlyOnceWith(close);
        expect(panel.hidden).toBe(true);
        await fireEvent(panel, Object.assign(new Event("toggle"), { newState: "open" }));
        expect(panel.hidden).toBe(false);
    },
);
test("contextual help honors cancelled activation and restores focus after Escape", async () => {
    const { getByRole, rerender } = render(ContextualHelp, {
        props: {
            label: "Help",
            triggerLabel: "More details",
            children,
            onclick: (event: MouseEvent) => event.preventDefault(),
        },
    });
    const trigger = getByRole("button", { name: "Help" });
    await fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await rerender({ onclick: undefined });
    await fireEvent.click(trigger);
    const action = getByRole("button", { name: "More" });
    action.focus();
    await fireEvent.keyDown(action, { key: "Escape" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
});
test("coachmarks retain the caller's hint after the local description is removed", async () => {
    const { container, rerender } = render(Coachmark, {
        props: {
            title: "Tips",
            description: "Select a topic",
            dismissLabel: "Dismiss",
            "aria-describedby": "hint hint",
        },
    });
    const node = container.querySelector("[role=dialog]")!;
    const id = node.querySelector(".coachmark-description")!.id;
    expect(node.getAttribute("aria-describedby")).toBe(id + " hint");
    await rerender({ description: undefined });
    expect(node.getAttribute("aria-describedby")).toBe("hint");
});
test("a confirmation combines the action description and external warning", () => {
    const { container } = render(PopconfirmDialog, {
        props: {
            title: "Remove?",
            confirmLabel: "Yes",
            cancelLabel: "No",
            description: "This removes the note",
            "aria-describedby": "warning",
        },
    });
    const node = container.querySelector("[role=alertdialog]")!;
    const id = node.querySelector(".popconfirm-dialog-description")!.id;
    expect(node.getAttribute("aria-describedby")).toBe(id + " warning");
});
