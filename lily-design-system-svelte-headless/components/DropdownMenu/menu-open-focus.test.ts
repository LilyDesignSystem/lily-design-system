// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { createRawSnippet } from "svelte";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { afterEach, expect, test, vi } from "vitest";
import DropdownMenu from "./DropdownMenu.svelte";

const items = createRawSnippet(() => ({
    render: () =>
        `<div><div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div></div>`,
}));
const plain = createRawSnippet(() => ({
    render: () =>
        `<div><div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div></div>`,
}));

function setup(children = items) {
    render(DropdownMenu, { props: { label: "Language", children } });
    return screen.getByRole("button", { name: "Language" });
}

test("ArrowDown opens on the checked item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("Enter opens on the first item when none is checked", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "Enter" });
    await fireEvent.click(button, { detail: 0 });
    await tick();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("ArrowUp opens on the last item", async () => {
    const button = setup();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    const button = setup(plain);
    await fireEvent.click(button, { detail: 1 });
    await tick();
    const menu = screen.getByRole("menu", { hidden: true });
    expect(document.activeElement).toBe(menu);
    await fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("the trigger snippet replaces the button's text, and label still names it", () => {
    const trigger = createRawSnippet(() => ({ render: () => `<span lang="cy">Cymraeg</span>` }));
    render(DropdownMenu, { props: { label: "Language", trigger, children: plain } });
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(
        screen.getByRole("menu", { hidden: true }).classList.contains("dropdown-menu-popup"),
    ).toBe(true);
});

test("a modified arrow and other keys on the trigger leave the menu shut", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown", altKey: true });
    await fireEvent.keyDown(button, { key: "Tab" });
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("an arrow on the trigger of an open menu leaves it open", async () => {
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("true");
});

// With the Popover API an arrow opens the menu through showPopover; the toggle event then writes `open` back.
type Proto = { showPopover?: () => void; hidePopover?: () => void };
const proto = HTMLElement.prototype as unknown as Proto;
afterEach(() => {
    delete proto.showPopover;
    delete proto.hidePopover;
});

test("with the Popover API an arrow on the trigger calls showPopover", async () => {
    const showPopover = vi.fn();
    proto.showPopover = showPopover as unknown as () => void;
    proto.hidePopover = vi.fn() as unknown as () => void;
    const button = setup(plain);
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(showPopover).toHaveBeenCalledTimes(1);
    // The trigger is the popup's implicit anchor, as for a click (tasks.md P85-T8).
    expect(showPopover).toHaveBeenCalledWith({ source: button });
});

test('initialFocus "first" opens on the first action though a later radio is checked (Roadmaps "more" menu)', async () => {
    const mixed = createRawSnippet(() => ({
        render: () =>
            `<div><div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div></div>`,
    }));
    render(DropdownMenu, { props: { label: "More", initialFocus: "first", children: mixed } });
    const button = screen.getByRole("button", { name: "More" });
    await fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Rename");
});

test("triggerAttributes and popupAttributes reach their elements; the component keeps its own ARIA", async () => {
    const onclick = vi.fn();
    render(DropdownMenu, {
        props: {
            label: "Language",
            children: plain,
            triggerAttributes: {
                class: "compact",
                style: "anchor-name: --language",
                "data-size": "small",
                "aria-expanded": true,
                onclick,
            },
            popupAttributes: { class: "below", style: "position-anchor: --language", role: "list" },
        },
    });
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.getAttribute("style")).toContain("anchor-name: --language");
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const menu = screen.getByRole("menu", { hidden: true });
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.getAttribute("style")).toContain("position-anchor: --language");
    await fireEvent.click(button, { detail: 1 });
    expect(onclick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
});

test("a disabled trigger does not open the menu", async () => {
    render(DropdownMenu, {
        props: { label: "Language", children: plain, triggerAttributes: { disabled: true } },
    });
    const button = screen.getByRole("button", { name: "Language" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    // click(), as a browser does, sends nothing from a disabled button; fireEvent would dispatch anyway.
    button.click();
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});
