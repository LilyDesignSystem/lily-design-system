// @vitest-environment jsdom
// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { beforeEach, expect, test } from "vitest";
import { render } from "../../test/render.js";
import { autoInit } from "../menu/menu.js";

const radios =
    '<div role="menuitemradio" aria-checked="false" tabindex="-1">English</div><div role="menuitemradio" aria-checked="true" tabindex="-1">Cymraeg</div><div role="menuitemradio" aria-checked="false" tabindex="-1">Français</div>';
const plain =
    '<div role="menuitem" tabindex="-1">Edit</div><div role="menuitem" tabindex="-1">Delete</div>';

let cleanups = [];
beforeEach(() => {
    cleanups.forEach((c) => c());
    cleanups = [];
});

// jsdom has no Popover API: showPopover is stood in for by one that fires the toggle event the browser would. The real
// opening is tested in a browser in the HTML catalog, whose script does the same.
function setup(html) {
    document.body.innerHTML =
        '<button type="button" class="dropdown-menu-trigger" command="toggle-popover" commandfor="lang" popovertarget="lang">Language</button>' +
        render("dropdown-menu", { id: "lang", label: "Language", html }).html;
    const menu = document.getElementById("lang");
    menu.showPopover = () => {
        const event = new Event("toggle");
        event.newState = "open";
        menu.dispatchEvent(event);
    };
    menu.hidePopover = () => {};
    cleanups = autoInit();
    // jsdom will not focus into a closed popover, and the stand-in cannot open it: once wired, the attribute goes.
    menu.removeAttribute("popover");
    return { button: document.querySelector("button"), menu };
}
const key = (el, k) =>
    el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

test("the menu can take focus but is not a tab stop", () => {
    const { menu } = setup(plain);
    expect(menu.getAttribute("tabindex")).toBe("-1");
});

test("ArrowDown opens on the checked item", () => {
    const { button } = setup(radios);
    key(button, "ArrowDown");
    expect(document.activeElement.textContent).toBe("Cymraeg");
});

test("ArrowUp opens on the last item", () => {
    const { button } = setup(radios);
    key(button, "ArrowUp");
    expect(document.activeElement.textContent).toBe("Français");
});

test("Enter opens on the first item when none is checked", () => {
    const { button, menu } = setup(plain);
    key(button, "Enter");
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    menu.showPopover();
    expect(document.activeElement.textContent).toBe("Edit");
});

test("a pointer opening focuses the menu", () => {
    const { button, menu } = setup(plain);
    button.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
    menu.showPopover();
    expect(document.activeElement).toBe(menu);
});
