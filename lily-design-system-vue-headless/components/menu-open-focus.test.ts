// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { fireEvent, render, screen } from "@testing-library/vue";
import { nextTick } from "vue";
import { expect, test } from "vitest";
import DropdownMenu from "./DropdownMenu.vue";

const radios = `<div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div>`;
const plain = `<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div>`;

function setup(items = radios) {
    render(DropdownMenu, { props: { label: "Language" }, slots: { default: items } });
    return screen.getByRole("button", { name: "Language" });
}

test("ArrowDown opens on the checked item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await nextTick();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("Enter opens on the first item when none is checked", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "Enter" });
    await fireEvent.click(button, { detail: 0 });
    await nextTick();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("ArrowUp opens on the last item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    await nextTick();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    const button = setup(plain);
    await fireEvent.click(button, { detail: 1 });
    await nextTick();
    const menu = screen.getByRole("menu", { hidden: true });
    expect(document.activeElement).toBe(menu);
    await fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("the trigger slot replaces the button's text, and label still names it", () => {
    render(DropdownMenu, {
        props: { label: "Language" },
        slots: { trigger: '<span lang="cy">Cymraeg</span>', default: plain },
    });
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(
        screen.getByRole("menu", { hidden: true }).classList.contains("dropdown-menu-popup"),
    ).toBe(true);
});
