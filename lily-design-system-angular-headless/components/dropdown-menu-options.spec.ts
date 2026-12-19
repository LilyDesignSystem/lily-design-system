// DropdownMenu's first focus, menu name and part attributes, as Svelte's (tasks.md P85-T8, P87-T16).
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { expect, test, vi } from "vitest";

import { DropdownMenu } from "./DropdownMenu";
import type { PartAttributes } from "./part-attributes";

@Component({
    imports: [DropdownMenu],
    template: `<lily-dropdown-menu
        [label]="label"
        [menuLabel]="menuLabel"
        [initialFocus]="initialFocus"
        [triggerAttributes]="triggerAttributes"
        [popupAttributes]="popupAttributes"
        ><div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div></lily-dropdown-menu
    >`,
})
class Host {
    label = "More";
    menuLabel: string | undefined;
    initialFocus: "checked" | "first" = "checked";
    triggerAttributes: PartAttributes | undefined;
    popupAttributes: PartAttributes | undefined;
}

let settle = () => {};
function setup(values: Partial<Host> = {}) {
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    Object.assign(fixture.componentInstance, values);
    settle = () => {
        fixture.detectChanges();
        TestBed.tick();
        fixture.detectChanges();
    };
    settle();
    const root: HTMLElement = fixture.nativeElement;
    return {
        button: root.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!,
        menu: root.querySelector<HTMLElement>(".dropdown-menu-popup")!,
    };
}
const fireKey = (button: HTMLElement) => {
    button.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    settle();
};

test('initialFocus "first" opens on the first action though a later radio is checked', () => {
    const { button } = setup({ initialFocus: "first" });
    fireKey(button);
    expect(document.activeElement?.textContent).toBe("Rename");
});

test("without it, opens on the checked item", () => {
    const { button } = setup();
    fireKey(button);
    expect(document.activeElement?.textContent).toBe("Public");
});

test("menuLabel names the menu apart from the button", () => {
    const { button, menu } = setup({ label: "Language: English", menuLabel: "Language" });
    expect(button.getAttribute("aria-label")).toBe("Language: English");
    expect(menu.getAttribute("aria-label")).toBe("Language");
});

test("triggerAttributes and popupAttributes reach their elements; the component keeps its own ARIA", () => {
    const { button, menu } = setup({
        triggerAttributes: { class: "compact", "data-size": "small", "aria-expanded": "true" },
        popupAttributes: { class: "below", "data-side": "below", role: "list" },
    });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.getAttribute("data-size")).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.getAttribute("data-side")).toBe("below");
    expect(menu.getAttribute("role")).toBe("menu");
});

test("a disabled trigger does not open the menu", () => {
    const { button } = setup({ triggerAttributes: { disabled: true } });
    button.click();
    settle();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("an ArrowDown opening gives the popover its trigger as the source, for anchor positioning", () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const showPopover = vi.fn();
    Object.assign(proto, { showPopover, hidePopover: vi.fn(), togglePopover: vi.fn() });
    try {
        const { button } = setup();
        fireKey(button);
        expect(showPopover).toHaveBeenCalledWith({ source: button });
    } finally {
        for (const name of ["showPopover", "hidePopover", "togglePopover"]) delete proto[name];
    }
});
