// DropdownMenu's first focus, menu name and part attributes, as Svelte's (tasks.md P85-T8, P87-T16).
import { fireEvent, render } from "@testing-library/vue";
import { expect, test, vi } from "vitest";
import { nextTick } from "vue";

import DropdownMenu from "./DropdownMenu.vue";

function setup(props: Record<string, unknown> = {}) {
    render(DropdownMenu, {
        props: { label: "More", ...props },
        slots: {
            default:
                '<div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div>',
        },
    });
    return {
        button: document.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!,
        menu: document.querySelector<HTMLElement>(".dropdown-menu-popup")!,
    };
}
const fireKey = (button: HTMLElement) => fireEvent.keyDown(button, { key: "ArrowDown" });

test('initialFocus "first" opens on the first action though a later radio is checked', async () => {
    const { button } = setup({ initialFocus: "first" });
    await fireKey(button);
    expect(document.activeElement?.textContent).toBe("Rename");
});

test("without it, opens on the checked item", async () => {
    const { button } = setup();
    await fireKey(button);
    expect(document.activeElement?.textContent).toBe("Public");
});

test("menuLabel names the menu apart from the button", () => {
    const { button, menu } = setup({ label: "Language: English", menuLabel: "Language" });
    expect(button.getAttribute("aria-label")).toBe("Language: English");
    expect(menu.getAttribute("aria-label")).toBe("Language");
});

test("triggerAttributes and popupAttributes reach their elements; the component keeps its own ARIA", async () => {
    const onClick = vi.fn();
    const onKeydown = vi.fn();
    const { button, menu } = setup({
        triggerAttributes: {
            class: "compact",
            "data-size": "small",
            "aria-expanded": "true",
            onClick,
            onKeydown: onKeydown,
        },
        popupAttributes: { class: "below", "data-side": "below", role: "list" },
    });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.dataset.side).toBe("below");
    expect(menu.getAttribute("role")).toBe("menu");
    await fireEvent.click(button, { detail: 1 });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    await fireEvent.keyDown(button, { key: "a" });
    expect(onKeydown).toHaveBeenCalledTimes(1);
});

test("a disabled trigger does not open the menu", async () => {
    const { button } = setup({ triggerAttributes: { disabled: true } });
    button.click();
    await nextTick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("an ArrowDown opening gives the popover its trigger as the source, for anchor positioning", async () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const showPopover = vi.fn();
    Object.assign(proto, { showPopover, hidePopover: vi.fn(), togglePopover: vi.fn() });
    try {
        const { button } = setup();
        await fireKey(button);
        expect(showPopover).toHaveBeenCalledWith({ source: button });
    } finally {
        for (const name of ["showPopover", "hidePopover", "togglePopover"]) delete proto[name];
    }
});
