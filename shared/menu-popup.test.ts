// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";

import { choseItem, currentFocus, returnFocus, watchOutside } from "./menu-popup";

afterEach(() => {
    document.body.replaceChildren();
});

function fixture(root: HTMLElement | ShadowRoot) {
    root.innerHTML = `
        <button id="trigger"><span>Actions</span></button>
        <div role="menu">
            <button role="menuitem"><span>Copy</span></button>
            <button role="menuitemcheckbox" aria-checked="true">Show</button>
            <button role="menuitemradio" aria-checked="false">Sort</button>
            <button role="menuitem" aria-controls="more">More</button>
            <button role="menuitem" aria-disabled="true">Remove</button>
            <fieldset disabled><button role="menuitem">Disabled</button></fieldset>
            <div hidden><button role="menuitem">Hidden</button></div>
            <div inert><button role="menuitem">Inert</button></div>
            <div aria-hidden="true"><button role="menuitem">Unavailable</button></div>
        </div>
        <button role="menuitem" id="other">Outside</button>`;
    const menu = root.querySelector<HTMLElement>('[role="menu"]')!;
    const items = [...menu.querySelectorAll("button")];
    const trigger = root.querySelector<HTMLButtonElement>("#trigger")!;
    const other = root.querySelector<HTMLButtonElement>("#other")!;
    return { menu, items, trigger, other };
}

test("only an enabled leaf choice within the popup can dismiss it", () => {
    const wrapper = document.body.appendChild(document.createElement("div"));
    const { menu, items, other } = fixture(wrapper);
    const chosen: string[] = [];
    wrapper.addEventListener("click", (event) => {
        if (choseItem(event, menu)) chosen.push((event.target as HTMLElement).textContent!);
    });
    menu.click();
    other.click();
    items[0].addEventListener("click", (event) => event.preventDefault(), { once: true });
    items[0].click();
    items[0].querySelector("span")!.click();
    for (const item of items.slice(1))
        item.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(chosen).toEqual(["Copy", "Show", "Sort"]);
});

test("returning focus in a closed shadow tree preserves an action's new destination", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "closed" });
    const { menu, items, trigger, other } = fixture(root);
    items[0].focus();
    expect(document.activeElement).toBe(host);
    expect(currentFocus(menu)).toBe(items[0]);
    returnFocus(menu);
    expect(root.activeElement).toBe(items[0]);
    returnFocus(menu, trigger);
    expect(root.activeElement).toBe(trigger);
    other.focus();
    returnFocus(menu, trigger);
    expect(root.activeElement).toBe(other);
});

const press = (target: Element) =>
    target.dispatchEvent(new Event("pointerdown", { bubbles: true, composed: true }));

test.each(["open", "closed"] as const)(
    "outside presses in a %s shadow root dismiss exactly once and stop after cleanup",
    (mode) => {
        const root = document.body
            .appendChild(document.createElement("div"))
            .attachShadow({ mode });
        const { menu, items, trigger, other } = fixture(root);
        const dismiss = vi.fn();
        const cleanup = watchOutside(menu, dismiss, trigger);
        press(items[0].querySelector("span")!);
        press(trigger.querySelector("span")!);
        expect(dismiss).not.toHaveBeenCalled();
        press(other);
        expect(dismiss).toHaveBeenCalledTimes(1);
        press(document.body);
        expect(dismiss).toHaveBeenCalledTimes(2);
        cleanup();
        press(other);
        press(document.body);
        expect(dismiss).toHaveBeenCalledTimes(2);
    },
);

test("a triggerless popup watches only its own document", () => {
    const frame = document.body.appendChild(document.createElement("iframe"));
    const { menu, items, other } = fixture(frame.contentDocument!.body);
    const dismiss = vi.fn();
    const cleanup = watchOutside(menu, dismiss);
    press(items[0]);
    press(document.body);
    expect(dismiss).not.toHaveBeenCalled();
    press(other);
    expect(dismiss).toHaveBeenCalledTimes(1);
    cleanup();
    press(other);
    expect(dismiss).toHaveBeenCalledTimes(1);
});
