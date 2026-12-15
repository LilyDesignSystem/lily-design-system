import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import ContextMenu from "./ContextMenu";
import DropdownMenu from "./DropdownMenu";

// WAI-ARIA menu pattern, and components/dropdown-menu and context-menu AGENTS.md: when the menu opens, focus moves to
// its first menuitem, so the arrow keys work at once.

const items = (
    <>
        <div
            role="menuitem"
            tabIndex={-1}
        >
            Edit
        </div>
        <div
            role="menuitem"
            tabIndex={-1}
        >
            Delete
        </div>
    </>
);

describe("menus focus their first item on open", () => {
    test("DropdownMenu: opening from the keyboard focuses the first item (a pointer focuses the menu, tasks.md P85-T8)", async () => {
        const user = userEvent.setup();
        render(<DropdownMenu label="Options">{items}</DropdownMenu>);
        screen.getByRole("button", { name: "Options" }).focus();
        await user.keyboard("{Enter}");
        expect(document.activeElement?.textContent?.trim()).toBe("Edit");
    });

    test("ContextMenu: open becoming true focuses the first item", async () => {
        const { rerender } = render(
            <ContextMenu
                label="Actions"
                open={false}
            >
                {items}
            </ContextMenu>,
        );
        await act(async () =>
            rerender(
                <ContextMenu
                    label="Actions"
                    open
                >
                    {items}
                </ContextMenu>,
            ),
        );
        expect(document.activeElement?.textContent?.trim()).toBe("Edit");
    });
});
