// tasks.md P75-T2a: the APG menu button. Enter or Space on a focused item activates it (the items are role="menuitem"
// elements, not buttons, so the key did nothing before) and closes the menu; a click on an item closes it too.
import { fireEvent, render, screen } from "@testing-library/vue";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { h } from "vue";

import ContextMenu from "./ContextMenu.vue";
import DropdownMenu from "./DropdownMenu.vue";

const items = (print: () => void, other: () => void) => () => [
    h("div", { role: "menuitem", tabindex: -1, onClick: print }, "Print"),
    h("div", { role: "menuitem", tabindex: -1, onClick: other }, "Export"),
];

const closed = (emitted: () => Record<string, unknown[][]>) =>
    (emitted()["update:open"] ?? []).some((args) => args[0] === false);

for (const [name, Subject] of Object.entries({ DropdownMenu, ContextMenu })) {
    describe(`${name}: choosing an item`, () => {
        for (const key of ["{Enter}", " "]) {
            test(`${key === " " ? "Space" : "Enter"} activates the focused item and closes the menu`, async () => {
                const print = vi.fn();
                const other = vi.fn();
                const { emitted } = render(Subject as never, {
                    props: { label: "Actions", open: true },
                    slots: { default: items(print, other) },
                });
                screen.getByText("Print").focus();
                await userEvent.setup().keyboard(key);
                expect(print).toHaveBeenCalledTimes(1);
                expect(other).not.toHaveBeenCalled();
                expect(closed(emitted as never)).toBe(true);
            });
        }

        test("a click on an item closes the menu", async () => {
            const print = vi.fn();
            const { emitted } = render(Subject as never, {
                props: { label: "Actions", open: true },
                slots: { default: items(print, vi.fn()) },
            });
            await userEvent.setup().click(screen.getByText("Print"));
            expect(print).toHaveBeenCalledTimes(1);
            expect(closed(emitted as never)).toBe(true);
        });
    });
}
