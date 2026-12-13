// tasks.md P75-T2b: the APG menu button. A chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item, a submenu's parent and a click beside the items leave it open.
import { describe, expect, test, vi } from "vitest";
import { TestBed } from "@angular/core/testing";

import { SplitButton } from "./SplitButton";

function setup(attrs: Record<string, Record<string, string>> = {}) {
    const fixture = TestBed.createComponent(SplitButton);
    fixture.componentRef.setInput("label", "Save options");
    fixture.componentRef.setInput("primaryLabel", "Save");
    fixture.componentRef.setInput("menuLabel", "More save options");
    fixture.componentRef.setInput("menuOpen", true);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const menu = root.querySelector(".split-button-menu") as HTMLElement;
    const list = document.createElement("div");
    list.setAttribute("role", "menu");
    const print = vi.fn();
    for (const name of ["Print", "Export"]) {
        const item = document.createElement("div");
        item.setAttribute("role", "menuitem");
        item.tabIndex = -1;
        item.textContent = name;
        for (const [k, v] of Object.entries(attrs[name] ?? {})) item.setAttribute(k, v);
        if (name === "Print") item.addEventListener("click", print);
        list.append(item);
    }
    menu.append(list);
    document.body.append(root);
    const item = (name: string) =>
        [...list.querySelectorAll<HTMLElement>("[role=menuitem]")].find(
            (i) => i.textContent === name,
        )!;
    const trigger = root.querySelector(".split-button-menu-trigger") as HTMLElement;
    const primary = root.querySelector(".split-button-primary") as HTMLElement;
    const isOpen = () => fixture.componentInstance.menuOpen();
    return { fixture, list, item, print, trigger, primary, isOpen };
}

describe("SplitButton: choosing an item", () => {
    test("an item chosen with focus in the menu closes it and returns focus to the trigger", () => {
        const { item, print, trigger, isOpen } = setup();
        item("Print").focus();
        item("Print").click();
        expect(print).toHaveBeenCalledTimes(1);
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(trigger);
    });

    test("an item chosen with focus elsewhere leaves focus where it was", () => {
        const { item, primary, isOpen } = setup();
        primary.focus();
        item("Print").click();
        expect(isOpen()).toBe(false);
        expect(document.activeElement).toBe(primary);
    });

    test("a disabled item, a submenu's parent and the menu itself leave it open", () => {
        const { item, list, isOpen } = setup({
            Print: { "aria-disabled": "true" },
            Export: { "aria-controls": "more" },
        });
        item("Print").click();
        item("Export").click();
        list.click();
        expect(isOpen()).toBe(true);
    });
});
