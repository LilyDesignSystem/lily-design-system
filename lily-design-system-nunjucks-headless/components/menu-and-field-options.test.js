// @vitest-environment jsdom
// DropdownMenu's initialFocus and TextAreaInput's autoResize, as Svelte's (tasks.md P85-T8, P87-T16).
import { afterEach, expect, test, vi } from "vitest";
import { render } from "../test/render.js";
import { autoInit as menus } from "./menu/menu.js";
import { autoInit as widgets } from "./widget-init.js";

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

const items =
    '<div role="menuitem" tabindex="-1">Rename</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Public</div>';

function openByKey(params) {
    document.body.innerHTML =
        '<button type="button" commandfor="m" popovertarget="m">More</button>' +
        render("dropdown-menu", { id: "m", label: "More", html: items, ...params }).html;
    menus();
    const trigger = document.querySelector("button");
    const menu = document.getElementById("m");
    // jsdom has no Popover API and will not focus inside a closed [popover]; the menu was wired as one above.
    menu.removeAttribute("popover");
    menu.showPopover = vi.fn(() =>
        menu.dispatchEvent(Object.assign(new Event("toggle"), { newState: "open" })),
    );
    trigger.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    return { trigger, menu };
}

test("ArrowDown opens on the checked item, with the trigger as the popover's source", () => {
    const { trigger, menu } = openByKey();
    expect(menu.hasAttribute("data-initial-focus")).toBe(false);
    expect(document.activeElement.textContent).toBe("Public");
    expect(menu.showPopover).toHaveBeenCalledWith({ source: trigger });
});

test('initialFocus "first" opens on the first action though a later radio is checked', () => {
    openByKey({ initialFocus: "first" });
    expect(document.activeElement.textContent).toBe("Rename");
});

test("autoResize marks the field, and widget-init.js fits it as it is typed in, until cleaned up", () => {
    let height = 72;
    vi.spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get").mockImplementation(() => height);
    document.body.innerHTML =
        render("text-area-input", { id: "a", autoResize: true }).html +
        render("text-area-input", { id: "b" }).html;
    const cleanups = widgets();
    const [on, off] = document.querySelectorAll("textarea");
    expect(on.getAttribute("data-auto-resize")).toBe("");
    expect(on.style.height).toBe("72px");
    expect(off.hasAttribute("data-auto-resize")).toBe(false);
    expect(off.style.height).toBe("");
    height = 24;
    on.dispatchEvent(new Event("input", { bubbles: true }));
    expect(on.style.height).toBe("24px");
    cleanups.forEach((cleanup) => cleanup());
    expect(on.style.height).toBe("");
});
