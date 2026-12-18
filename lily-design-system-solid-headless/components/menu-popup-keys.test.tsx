// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { render } from "@solidjs/testing-library";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";
import ContextMenu from "./ContextMenu";
import DropdownMenu from "./DropdownMenu";

const items = () => (
    <>
        <div
            role="menuitem"
            tabindex={-1}
        >
            Edit
        </div>
        <div
            role="menuitem"
            tabindex={-1}
            aria-disabled="true"
        >
            Delete
        </div>
        <div
            role="menuitemradio"
            aria-checked="false"
            tabindex={-1}
        >
            Share
        </div>
    </>
);
const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement?.textContent;

describe("menu popup keys", () => {
    test("DropdownMenu", () => {
        render(() => <DropdownMenu label="More">{items()}</DropdownMenu>);
        const button = document.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
        const menu = document.querySelector<HTMLElement>(".dropdown-menu-popup")!;
        button.focus();
        press("ArrowDown");
        flush();
        expect(focused()).toBe("Edit");
        press("ArrowDown");
        expect(focused()).toBe("Share");
        press("e");
        expect(focused()).toBe("Edit");

        const act = vi.fn();
        const disabled = menu.querySelector<HTMLElement>("[aria-disabled]")!;
        disabled.addEventListener("click", act);
        disabled.focus();
        for (const key of ["Enter", " "]) expect(press(key).defaultPrevented).toBe(true);
        expect(act).not.toHaveBeenCalled();
        expect(!menu.hidden).toBe(true);

        expect(press("Tab").defaultPrevented).toBe(false);
        expect(document.activeElement).toBe(button);
        flush();
        expect(!menu.hidden).toBe(false);
    });

    test("ContextMenu", () => {
        const [open, setOpen] = createSignal(true);
        render(() => (
            <ContextMenu
                label="Actions"
                open={open()}
                onChange={setOpen}
            >
                {items()}
            </ContextMenu>
        ));
        const menu = document.querySelector<HTMLElement>(".context-menu")!;
        flush();
        expect(focused()).toBe("Edit");
        press("ArrowDown");
        expect(focused()).toBe("Share");
        press("e");
        expect(focused()).toBe("Edit");

        const act = vi.fn();
        const disabled = menu.querySelector<HTMLElement>("[aria-disabled]")!;
        disabled.addEventListener("click", act);
        disabled.focus();
        for (const key of ["Enter", " "]) expect(press(key).defaultPrevented).toBe(true);
        expect(act).not.toHaveBeenCalled();
        expect(!menu.hidden).toBe(true);

        expect(press("Tab").defaultPrevented).toBe(false);
        flush();
        expect(!menu.hidden).toBe(false);
    });
});
