// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { render } from "@testing-library/vue";
import { describe, expect, test, vi } from "vitest";
import { nextTick } from "vue";
import ContextMenu from "./ContextMenu.vue";
import DropdownMenu from "./DropdownMenu.vue";

const slots = {
    default: `<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Share</div>`,
};
const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement?.textContent;

describe("menu popup keys", () => {
    test("DropdownMenu", async () => {
        render(DropdownMenu, { props: { label: "More" }, slots });
        const button = document.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
        const menu = document.querySelector<HTMLElement>(".dropdown-menu-popup")!;
        button.focus();
        press("ArrowDown");
        await nextTick();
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
        await nextTick();
        expect(!menu.hidden).toBe(false);
    });

    test("ContextMenu", async () => {
        render(ContextMenu, { props: { label: "Actions", open: true }, slots });
        const menu = document.querySelector<HTMLElement>(".context-menu")!;
        await nextTick();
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
        await nextTick();
        expect(!menu.hidden).toBe(false);
    });
});
