// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { fireEvent, render } from "@testing-library/react";
import { useState } from "react";
import { expect, test, vi } from "vitest";
import ContextMenu from "./ContextMenu";

const act = vi.fn();
function Subject() {
    const [open, setOpen] = useState(true);
    return (
        <ContextMenu
            label="Actions"
            open={open}
            onChange={setOpen}
        >
            <div
                role="menuitem"
                tabIndex={-1}
            >
                Edit
            </div>
            <div
                role="menuitem"
                tabIndex={-1}
                aria-disabled="true"
                onClick={act}
            >
                Delete
            </div>
            <div
                role="menuitemradio"
                aria-checked="false"
                tabIndex={-1}
            >
                Share
            </div>
        </ContextMenu>
    );
}
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const focused = () => document.activeElement?.textContent;

test("ContextMenu skips and never runs a disabled item, finds one by letter, and closes on Tab", () => {
    render(<Subject />);
    const menu = document.querySelector<HTMLElement>(".context-menu")!;
    expect(focused()).toBe("Edit");
    press("ArrowDown");
    expect(focused()).toBe("Share");
    press("e");
    expect(focused()).toBe("Edit");

    menu.querySelector<HTMLElement>("[aria-disabled]")!.focus();
    for (const key of ["Enter", " "]) expect(press(key)).toBe(false);
    expect(act).not.toHaveBeenCalled();
    expect(menu.hidden).toBe(false);

    expect(press("Tab")).toBe(true);
    expect(menu.hidden).toBe(true);
});

test("where the browser has the Popover API, Tab hides the popover", () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const hidePopover = vi.fn();
    Object.assign(proto, { showPopover: vi.fn(), hidePopover, togglePopover: vi.fn() });
    try {
        render(<Subject />);
        hidePopover.mockClear();
        // jsdom hides what it takes for a closed popover, so no item can have focus: the key goes to the menu.
        fireEvent.keyDown(document.querySelector(".context-menu")!, { key: "Tab" });
        expect(hidePopover).toHaveBeenCalledTimes(1);
    } finally {
        delete proto.showPopover;
        delete proto.hidePopover;
        delete proto.togglePopover;
    }
});
