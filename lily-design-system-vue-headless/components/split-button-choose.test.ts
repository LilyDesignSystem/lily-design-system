// tasks.md P75-T2b: the APG menu button. A chosen item in the split-button's menu closes it and returns focus to the
// trigger; a disabled item, a submenu's parent and a click beside the items leave it open.
import { render, screen } from "@testing-library/vue";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { h, nextTick } from "vue";

import SplitButton from "./SplitButton.vue";

function setup(attrs: Record<string, Record<string, string>> = {}) {
    const print = vi.fn();
    const { emitted } = render(SplitButton as never, {
        props: {
            label: "Save options",
            primaryLabel: "Save",
            menuLabel: "More save options",
            menuOpen: true,
        },
        slots: {
            default: () =>
                h("div", { role: "menu" }, [
                    h(
                        "div",
                        { role: "menuitem", tabindex: -1, onClick: print, ...attrs.Print },
                        "Print",
                    ),
                    h("div", { role: "menuitem", tabindex: -1, ...attrs.Export }, "Export"),
                ]),
        },
    });
    const trigger = screen.getByRole("button", { name: "More save options" });
    const closed = () =>
        ((emitted() as Record<string, unknown[][]>)["update:menuOpen"] ?? []).some(
            (a) => a[0] === false,
        );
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

    test("a click on any other item closes it too", async () => {
        const { closed } = setup();
        await userEvent.setup().click(screen.getByText("Export"));
        await nextTick();
        expect(closed()).toBe(true);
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
