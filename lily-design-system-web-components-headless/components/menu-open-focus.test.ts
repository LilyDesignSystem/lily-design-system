// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { beforeAll, beforeEach, expect, test } from "vitest";
import { DropdownMenu } from "./dropdown-menu";

beforeAll(() => {
    if (!customElements.get("lily-dropdown-menu"))
        customElements.define("lily-dropdown-menu", DropdownMenu);
});
beforeEach(() => {
    document.body.innerHTML = "";
});

const radios = `<div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div>`;
const plain = `<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div>`;
const settle = () => Promise.resolve();

function setup(items = radios, extra = "") {
    document.body.innerHTML = `<lily-dropdown-menu label="Language">${extra}${items}</lily-dropdown-menu>`;
    const root = document.querySelector("lily-dropdown-menu")!;
    return {
        button: root.querySelector("button")!,
        menu: root.querySelector<HTMLElement>('[role="menu"]')!,
    };
}
const key = (el: Element, k: string) =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

test("ArrowDown opens on the checked item", async () => {
    const { button } = setup();
    key(button, "ArrowDown");
    await settle();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("ArrowUp opens on the last item", async () => {
    const { button } = setup();
    key(button, "ArrowUp");
    await settle();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("Enter opens on the first item when none is checked", async () => {
    const { button } = setup(plain);
    key(button, "Enter");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    await settle();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    const { button, menu } = setup(plain);
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    await settle();
    expect(document.activeElement).toBe(menu);
    key(menu, "ArrowDown");
    expect(document.activeElement?.textContent).toBe("Edit");
});

test('a slot="trigger" child becomes the button\'s content, and label still names it', () => {
    const { button, menu } = setup(plain, '<span slot="trigger" lang="cy">Cymraeg</span>');
    expect(button.getAttribute("aria-label")).toBe("Language");
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(menu.querySelector('[lang="cy"]')).toBeNull();
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(menu.classList.contains("dropdown-menu-popup")).toBe(true);
});
