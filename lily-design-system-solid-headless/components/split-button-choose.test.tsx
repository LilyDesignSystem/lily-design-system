// tasks.md P75-T2b: the APG menu button. A chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item, a submenu's parent and a click beside the items leave it open.
import { render, screen } from "@solidjs/testing-library";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import SplitButton from "./SplitButton";

function setup(attrs: Record<string, Record<string, string>> = {}) {
    const print = vi.fn();
    const onChange = vi.fn();
    render(() => (
        <SplitButton
            label="Save options"
            primaryLabel="Save"
            menuLabel="More save options"
            menuOpen
            onChange={onChange}
        >
            <div role="menu">
                <div
                    role="menuitem"
                    tabindex={-1}
                    onClick={print}
                    {...attrs.Print}
                >
                    Print
                </div>
                <div
                    role="menuitem"
                    tabindex={-1}
                    {...attrs.Export}
                >
                    Export
                </div>
            </div>
        </SplitButton>
    ));
    const trigger = screen.getByRole("button", { name: "More save options" });
    const closed = () => onChange.mock.calls.some(([v]) => v === false);
    return { print, trigger, closed };
}

describe("SplitButton: choosing an item", () => {
    test("a click on an item closes the menu and returns focus to the trigger", async () => {
        const { print, trigger, closed } = setup();
        await userEvent.setup().click(screen.getByText("Print"));
        expect(print).toHaveBeenCalledTimes(1);
        expect(closed()).toBe(true);
        expect(document.activeElement).toBe(trigger);
    });

    test("an item chosen with focus elsewhere leaves focus where it was", () => {
        const { closed } = setup();
        const primary = screen.getByRole("button", { name: "Save" });
        primary.focus();
        screen.getByText("Print").click();
        expect(closed()).toBe(true);
        expect(document.activeElement).toBe(primary);
    });

    test("a disabled item, a submenu's parent and the menu itself leave it open", async () => {
        const { closed } = setup({
            Print: { "aria-disabled": "true" },
            Export: { "aria-controls": "more" },
        });
        const user = userEvent.setup();
        await user.click(screen.getByText("Print"));
        await user.click(screen.getByText("Export"));
        await user.click(screen.getByRole("menu", { hidden: true }));
        expect(closed()).toBe(false);
    });
});
