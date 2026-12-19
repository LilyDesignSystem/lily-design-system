// DropdownMenu's first focus, menu name and part attributes, as Svelte's (tasks.md P85-T8, P87-T16).
import { fireEvent, render } from "@solidjs/testing-library";
import { flush } from "solid-js";
import { expect, test, vi } from "vitest";

import DropdownMenu, { type DropdownMenuProps } from "./DropdownMenu";

function setup(props: Partial<DropdownMenuProps> = {}) {
    render(() => (
        <DropdownMenu
            label="More"
            {...props}
        >
            <div
                role="menuitem"
                tabindex={-1}
            >
                Rename
            </div>
            <div
                role="menuitemradio"
                aria-checked="true"
                tabindex={-1}
            >
                Public
            </div>
        </DropdownMenu>
    ));
    flush();
    return {
        button: document.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!,
        menu: document.querySelector<HTMLElement>(".dropdown-menu-popup")!,
    };
}
const fireKey = (button: HTMLElement) => {
    fireEvent.keyDown(button, { key: "ArrowDown" });
    flush();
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
    const onClick = vi.fn();
    const onKeydown = vi.fn();
    const { button, menu } = setup({
        triggerAttributes: {
            class: "compact",
            "data-size": "small",
            "aria-expanded": "true",
            onClick,
            onKeyDown: onKeydown,
        },
        popupAttributes: { class: "below", "data-side": "below", role: "list" },
    });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.dataset.side).toBe("below");
    expect(menu.getAttribute("role")).toBe("menu");
    fireEvent.click(button, { detail: 1 });
    flush();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(button, { key: "a" });
    expect(onKeydown).toHaveBeenCalledTimes(1);
});

test("a disabled trigger does not open the menu", () => {
    const { button } = setup({ triggerAttributes: { disabled: true } });
    button.click();
    flush();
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
