// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it (the items are role="menuitem"
// elements, not buttons, so the key did nothing before) and closes the menu; a click on an item closes it too.
import { afterEach, describe, expect, test, vi } from "vitest";

import { ContextMenu } from "./context-menu.js";
import { DropdownMenu } from "./dropdown-menu.js";

if (!customElements.get("lily-dropdown-menu"))
    customElements.define("lily-dropdown-menu", DropdownMenu);
if (!customElements.get("lily-context-menu"))
    customElements.define("lily-context-menu", ContextMenu);

afterEach(() => document.body.replaceChildren());

function setup(tag: string) {
    document.body.innerHTML = `<${tag} label="Actions" open><div role="menuitem" tabindex="-1">Print</div><div role="menuitem" tabindex="-1">Export</div></${tag}>`;
    const host = document.body.firstElementChild as HTMLElement;
    const item = (name: string) =>
        [...host.querySelectorAll<HTMLElement>("[role=menuitem]")].find(
            (i) => i.textContent === name,
        )!;
    const spies = { Print: vi.fn(), Export: vi.fn() };
    item("Print").addEventListener("click", spies.Print);
    item("Export").addEventListener("click", spies.Export);
    return { host, item, spies };
}

for (const tag of ["lily-dropdown-menu", "lily-context-menu"]) {
    describe(`${tag}: choosing an item`, () => {
        for (const key of ["Enter", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item and closes the menu`, () => {
                const { host, item, spies } = setup(tag);
                item("Print").focus();
                item("Print").dispatchEvent(
                    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
                );
                expect(spies.Print).toHaveBeenCalledTimes(1);
                expect(spies.Export).not.toHaveBeenCalled();
                expect(host.hasAttribute("open")).toBe(false);
            });
        }

        test("a click on an item closes the menu", () => {
            const { host, item, spies } = setup(tag);
            item("Print").click();
            expect(spies.Print).toHaveBeenCalledTimes(1);
            expect(host.hasAttribute("open")).toBe(false);
        });
    });
}
