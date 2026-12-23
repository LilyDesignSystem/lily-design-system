import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import ContextMenu from "./ContextMenu";
import DropdownMenu from "./DropdownMenu";

for (const Menu of [ContextMenu, DropdownMenu]) {
    test(`${Menu.name} leaves submenu triggers and cancelled choices open`, () => {
        const change = vi.fn();
        render(
            <Menu
                label="Actions"
                open
                onChange={change}
            >
                <button
                    role="menuitem"
                    aria-controls="more"
                    aria-haspopup="menu"
                >
                    More
                </button>
                <button
                    role="menuitem"
                    onClick={(event) => event.preventDefault()}
                >
                    Preview
                </button>
                <button
                    role="menuitemcheckbox"
                    aria-checked="false"
                >
                    Pin
                </button>
            </Menu>,
        );
        fireEvent.click(screen.getByText("More"));
        fireEvent.click(screen.getByText("Preview"));
        expect(change).not.toHaveBeenCalled();
        fireEvent.click(screen.getByText("Pin"));
        expect(change.mock.calls).toEqual([[false]]);
    });

    test(`${Menu.name} fallback dismisses on outside press and removes listeners when unmounted`, () => {
        const change = vi.fn();
        const { unmount } = render(
            <Menu
                label="Actions"
                open
                onChange={change}
            >
                <button role="menuitem">Edit</button>
            </Menu>,
        );
        fireEvent.pointerDown(screen.getByText("Edit"));
        expect(change).not.toHaveBeenCalled();
        fireEvent.pointerDown(document.body);
        expect(change.mock.calls).toEqual([[false]]);
        unmount();
        fireEvent.pointerDown(document.body);
        expect(change).toHaveBeenCalledOnce();
    });
}

test("the dropdown trigger is excluded from outside dismissal", () => {
    const change = vi.fn();
    render(
        <DropdownMenu
            label="Actions"
            open
            onChange={change}
        >
            <button role="menuitem">Edit</button>
        </DropdownMenu>,
    );
    const trigger = screen.getByRole("button");
    fireEvent.pointerDown(trigger);
    expect(change).not.toHaveBeenCalled();
    fireEvent.click(trigger);
    expect(change.mock.calls).toEqual([[false]]);
});

test("context menu callbacks can observe keys and clicks without replacing navigation or dismissal", () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const change = vi.fn();
    render(
        <ContextMenu
            label="Actions"
            open
            onChange={change}
            onKeyDown={onKeyDown}
            onClick={onClick}
        >
            <button role="menuitem">Edit</button>
            <button role="menuitem">Delete</button>
        </ContextMenu>,
    );
    fireEvent.keyDown(screen.getByText("Edit"), { key: "ArrowDown" });
    expect(onKeyDown).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(screen.getByText("Delete"));
    fireEvent.click(screen.getByText("Delete"));
    expect(onClick).toHaveBeenCalledOnce();
    expect(change).toHaveBeenCalledWith(false);
});

test("an empty context menu can receive Escape and restore the previous focus", () => {
    const change = vi.fn();
    const view = (open: boolean) => (
        <>
            <button>Open</button>
            <ContextMenu
                label="Actions"
                open={open}
                onChange={change}
            >
                <button
                    role="menuitem"
                    disabled
                >
                    Unavailable
                </button>
            </ContextMenu>
        </>
    );
    const { rerender } = render(view(false));
    const trigger = screen.getByText("Open");
    trigger.focus();
    rerender(view(true));
    const menu = screen.getByRole("menu");
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(change).toHaveBeenCalledWith(false);
    expect(document.activeElement).toBe(trigger);
});

test("closing a dropdown in a shadow tree returns focus to its own trigger", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    const container = root.appendChild(document.createElement("div"));
    const { unmount } = render(
        <DropdownMenu
            label="Actions"
            open
        >
            <button role="menuitem">Edit</button>
        </DropdownMenu>,
        { container },
    );
    try {
        const item = container.querySelector("[role=menuitem]")!;
        expect(root.activeElement).toBe(item);
        fireEvent.keyDown(item, { key: "Escape" });
        expect(root.activeElement).toBe(container.querySelector(".dropdown-menu-trigger"));
    } finally {
        unmount();
        host.remove();
    }
});
