// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { expect, test } from "vitest";
import { DropdownMenu } from "./DropdownMenu";

@Component({
    standalone: true,
    imports: [DropdownMenu],
    template: `<lily-dropdown-menu label="Language"><div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div></lily-dropdown-menu>`,
})
class Radios {}

@Component({
    standalone: true,
    imports: [DropdownMenu],
    template: `<lily-dropdown-menu label="Language"><span trigger lang="cy">Cymraeg</span><div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div></lily-dropdown-menu>`,
})
class Plain {}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

async function setup(host: typeof Radios | typeof Plain = Radios) {
    const fixture = TestBed.createComponent(host);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const settle = async () => {
        fixture.detectChanges();
        await fixture.whenStable();
        await tick();
    };
    return {
        root,
        button: root.querySelector("button")!,
        menu: root.querySelector<HTMLElement>('[role="menu"]')!,
        settle,
    };
}

const key = (el: Element, k: string) =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("ArrowDown opens on the checked item", async () => {
    const { button, settle } = await setup();
    key(button, "ArrowDown");
    await settle();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("ArrowUp opens on the last item", async () => {
    const { button, settle } = await setup();
    key(button, "ArrowUp");
    await settle();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("Enter opens on the first item when none is checked", async () => {
    const { button, settle } = await setup(Plain);
    key(button, "Enter");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    await settle();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("a pointer opening focuses the menu", async () => {
    const { button, menu, settle } = await setup(Plain);
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    await settle();
    expect(document.activeElement).toBe(menu);
    key(menu, "ArrowDown");
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("the projected trigger replaces the button's text, and label still names it", async () => {
    const { button, menu } = await setup(Plain);
    expect(button.getAttribute("aria-label")).toBe("Language");
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(menu.classList.contains("dropdown-menu-popup")).toBe(true);
});
