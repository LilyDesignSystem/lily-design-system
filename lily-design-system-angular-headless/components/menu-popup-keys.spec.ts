// DropdownMenu and ContextMenu share one key handler, popupMenuKeydown in menu-keys (tasks.md P87-T16): a disabled item's
// action never runs, arrows skip it, a letter finds an item, and Tab closes the menu without being prevented.
import { TestBed } from "@angular/core/testing";
import { expect, test, vi } from "vitest";
import { ContextMenu } from "./ContextMenu";
import { DropdownMenu } from "./DropdownMenu";

const press = (key: string) => {
    const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
    document.activeElement!.dispatchEvent(event);
    return event;
};
const focused = () => document.activeElement?.textContent;

for (const [name, type] of [
    ["DropdownMenu", DropdownMenu],
    ["ContextMenu", ContextMenu],
] as const) {
    test(`${name} skips and never runs a disabled item, finds one by letter, and closes on Tab`, () => {
        const fixture = TestBed.createComponent<DropdownMenu | ContextMenu>(type);
        fixture.componentRef.setInput("label", "Actions");
        fixture.detectChanges();
        document.body.append(fixture.nativeElement);
        const menu = fixture.nativeElement.querySelector("[role='menu']") as HTMLElement;
        menu.innerHTML = `<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1" aria-disabled="true">Delete</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Share</div>`;
        fixture.componentRef.setInput("open", true);
        fixture.detectChanges();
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
        expect(fixture.componentInstance.open()).toBe(true);

        expect(press("Tab").defaultPrevented).toBe(false);
        expect(fixture.componentInstance.open()).toBe(false);
    });
}
