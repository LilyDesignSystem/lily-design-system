// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it (the items are role="menuitem"
// elements, not buttons, so the key did nothing before) and closes the menu; a click on an item closes it too.
import { fireEvent, render, screen } from "@solidjs/testing-library";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import ContextMenu from "./ContextMenu";
import DropdownMenu from "./DropdownMenu";

const items = (print: () => void, other: () => void) => (
    <>
        <div
            role="menuitem"
            tabindex={-1}
            onClick={print}
        >
            Print
        </div>
        <div
            role="menuitem"
            tabindex={-1}
            onClick={other}
        >
            Export
        </div>
    </>
);

const menus = [
    [
        "DropdownMenu",
        (cb: (o: boolean) => void, print: () => void, other: () => void) => (
            <DropdownMenu
                label="Actions"
                open
                onChange={cb}
            >
                {items(print, other)}
            </DropdownMenu>
        ),
    ],
    [
        "ContextMenu",
        (cb: (o: boolean) => void, print: () => void, other: () => void) => (
            <ContextMenu
                label="Actions"
                open
                onChange={cb}
            >
                {items(print, other)}
            </ContextMenu>
        ),
    ],
] as const;

for (const [name, view] of menus) {
    describe(`${name}: choosing an item`, () => {
        for (const key of ["{Enter}", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item and closes the menu`, async () => {
                const cb = vi.fn();
                const print = vi.fn();
                const other = vi.fn();
                render(() => view(cb, print, other));
                screen.getByText("Print").focus();
                await userEvent.setup().keyboard(key);
                expect(print).toHaveBeenCalledTimes(1);
                expect(other).not.toHaveBeenCalled();
                expect(cb).toHaveBeenCalledWith(false);
            });
        }

        test("a click on an item closes the menu", () => {
            const cb = vi.fn();
            const print = vi.fn();
            render(() => view(cb, print, vi.fn()));
            fireEvent.click(screen.getByText("Print"));
            expect(print).toHaveBeenCalledTimes(1);
            expect(cb).toHaveBeenCalledWith(false);
        });
    });
}
