// DropdownMenu's first focus, menu name and part attributes, as Svelte's (tasks.md P85-T8, P87-T16).
import { afterEach, expect, test, vi } from "vitest";

import { DropdownMenu } from "./dropdown-menu.js";

if (!customElements.get("lily-dropdown-menu"))
    customElements.define("lily-dropdown-menu", DropdownMenu);

afterEach(() => {
    document.body.innerHTML = "";
});

type Options = {
    label?: string;
    menuLabel?: string;
    initialFocus?: string;
    triggerAttributes?: DropdownMenu["triggerAttributes"];
    popupAttributes?: DropdownMenu["popupAttributes"];
};
function setup({ label = "More", menuLabel, initialFocus, ...parts }: Options = {}) {
    const host = document.createElement("lily-dropdown-menu") as DropdownMenu;
    host.setAttribute("label", label);
    if (menuLabel) host.setAttribute("menu-label", menuLabel);
    if (initialFocus) host.setAttribute("initial-focus", initialFocus);
    host.innerHTML =
        '<div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div>';
    // Set before it is connected, as a framework does, and kept for when the parts exist.
    Object.assign(host, parts);
    document.body.append(host);
    return {
        host,
        button: host.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!,
        menu: host.querySelector<HTMLElement>(".dropdown-menu-popup")!,
    };
}
const fireKey = (button: HTMLElement) =>
    button.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));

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
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.dataset.side).toBe("below");
    expect(menu.getAttribute("role")).toBe("menu");
});

test("a disabled trigger does not open the menu", () => {
    const { button } = setup({ triggerAttributes: { disabled: true } });
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("new part attributes replace the ones before", () => {
    const { host, button } = setup({ triggerAttributes: { "data-size": "small" } });
    host.triggerAttributes = { title: "More" };
    expect(host.triggerAttributes).toEqual({ title: "More" });
    expect(host.popupAttributes).toBeUndefined();
    expect(button.hasAttribute("data-size")).toBe(false);
    expect(button.title).toBe("More");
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
