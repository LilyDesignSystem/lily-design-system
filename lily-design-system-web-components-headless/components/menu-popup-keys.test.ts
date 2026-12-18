// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { expect, test, vi } from "vitest";
import { ContextMenu } from "./context-menu.js";
import { DropdownMenu } from "./dropdown-menu.js";

const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement?.textContent;

for (const [tag, type] of [
    ["lily-dropdown-menu", DropdownMenu],
    ["lily-context-menu", ContextMenu],
] as const) {
    if (!customElements.get(tag)) customElements.define(tag, type);
    test(`${tag} skips and never runs a disabled item, finds one by letter, and closes on Tab`, () => {
        document.body.innerHTML = `<${tag} label="Actions"><div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Share</div></${tag}>`;
        const host = document.body.firstElementChild as HTMLElement;
        const closed = vi.fn();
        host.addEventListener("lily-close", closed);
        host.setAttribute("open", "");
        expect(focused()).toBe("Edit");
        press("ArrowDown");
        expect(focused()).toBe("Share");
        press("e");
        expect(focused()).toBe("Edit");

        const act = vi.fn();
        const disabled = host.querySelector<HTMLElement>("[aria-disabled]")!;
        disabled.addEventListener("click", act);
        disabled.focus();
        for (const key of ["Enter", " "]) expect(press(key).defaultPrevented).toBe(true);
        expect(act).not.toHaveBeenCalled();
        expect(host.hasAttribute("open")).toBe(true);

        expect(press("Tab").defaultPrevented).toBe(false);
        expect(host.hasAttribute("open")).toBe(false);
        expect(closed).toHaveBeenCalledTimes(1);
    });
}
