// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it (the items are role="menuitem"
// elements, not buttons, so the key did nothing before) and closes the menu; a click on an item closes it too.
import { describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { ContextMenu } from "./ContextMenu";
import { DropdownMenu } from "./DropdownMenu";

function setup(Subject: typeof DropdownMenu | typeof ContextMenu) {
    const fixture = TestBed.createComponent(Subject as never);
    fixture.componentRef.setInput("label", "Actions");
    fixture.componentRef.setInput("open", true);
    fixture.detectChanges();
    const menu = fixture.nativeElement.querySelector("[role=menu]") as HTMLElement;
    const spies = { Print: vi.fn(), Export: vi.fn() };
    for (const [name, spy] of Object.entries(spies)) {
        const item = document.createElement("div");
        item.setAttribute("role", "menuitem");
        item.tabIndex = -1;
        item.textContent = name;
        item.addEventListener("click", spy);
        menu.append(item);
    }
    const item = (name: string) =>
        [...menu.querySelectorAll<HTMLElement>("[role=menuitem]")].find(
            (i) => i.textContent === name,
        )!;
    const isOpen = () => (fixture.componentInstance as { open: () => boolean }).open();
    return { fixture, menu, spies, item, isOpen };
}

for (const [name, Subject] of [
    ["DropdownMenu", DropdownMenu],
    ["ContextMenu", ContextMenu],
] as const) {
    describe(`${name}: choosing an item`, () => {
        for (const key of ["Enter", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item and closes the menu`, () => {
                const { fixture, spies, item, isOpen } = setup(Subject);
                item("Print").focus();
                item("Print").dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
                fixture.detectChanges();
                expect(spies.Print).toHaveBeenCalledTimes(1);
                expect(spies.Export).not.toHaveBeenCalled();
                expect(isOpen()).toBe(false);
            });
        }

        test("a click on an item closes the menu", () => {
            const { fixture, spies, item, isOpen } = setup(Subject);
            item("Print").click();
            fixture.detectChanges();
            expect(spies.Print).toHaveBeenCalledTimes(1);
            expect(isOpen()).toBe(false);
        });
    });
}
