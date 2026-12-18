// DropdownMenu's unavailable items, type-ahead, Tab, names and part attributes, as Svelte's (tasks.md P85-T8, P85-T17,
// P87-T16).
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import DropdownMenu, { type DropdownMenuProps } from "./DropdownMenu";

type Item = { name: string; role?: string } & React.HTMLAttributes<HTMLDivElement>;
const item = ({ name, role = "menuitem", ...rest }: Item) => (
    <div
        key={name}
        role={role}
        tabIndex={-1}
        {...rest}
    >
        {name}
    </div>
);

function setup(children: React.ReactNode, props: Partial<DropdownMenuProps> = {}) {
    render(
        <DropdownMenu
            label="More"
            {...props}
        >
            {children}
        </DropdownMenu>,
    );
    const button = document.querySelector<HTMLButtonElement>(".dropdown-menu-trigger")!;
    return { button, menu: document.querySelector<HTMLElement>(".dropdown-menu-popup")! };
}
const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
const focused = () => document.activeElement?.textContent;

describe("unavailable items and type-ahead", () => {
    test("Enter and Space on an aria-disabled item never run its action", () => {
        const act = vi.fn();
        const { button, menu } = setup([
            item({ name: "Edit" }),
            item({ name: "Delete", "aria-disabled": true, onClick: act }),
        ]);
        fireEvent.keyDown(button, { key: "ArrowDown" });
        const disabled = menu.querySelector<HTMLElement>("[aria-disabled]")!;
        disabled.focus();
        // Handled, so Space does not scroll the page either.
        expect(press("Enter")).toBe(false);
        expect(press(" ")).toBe(false);
        expect(act).not.toHaveBeenCalled();
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    test("arrows skip disabled, hidden and nested-submenu items", () => {
        const { button } = setup([
            item({ name: "Edit" }),
            item({ name: "Delete", "aria-disabled": true }),
            <div
                key="hidden"
                hidden
            >
                {item({ name: "Hidden" })}
            </div>,
            <div
                key="nested"
                role="menu"
            >
                {item({ name: "Nested" })}
            </div>,
            item({ name: "Share" }),
        ]);
        fireEvent.keyDown(button, { key: "ArrowDown" });
        expect(focused()).toBe("Edit");
        press("ArrowDown");
        expect(focused()).toBe("Share");
        press("ArrowDown");
        expect(focused()).toBe("Edit");
    });

    test("a printable character moves to the next item that starts with it, and any other leaves focus", () => {
        const { button } = setup(["Edit", "Share", "Save"].map((name) => item({ name })));
        fireEvent.keyDown(button, { key: "ArrowDown" });
        press("s");
        expect(focused()).toBe("Share");
        press("S");
        expect(focused()).toBe("Save");
        expect(press("z")).toBe(true);
        expect(focused()).toBe("Save");
    });

    test("with every item disabled, opening focuses the menu and Escape still closes it", () => {
        const { button, menu } = setup(item({ name: "Delete", "aria-disabled": true }));
        fireEvent.keyDown(button, { key: "ArrowDown" });
        expect(document.activeElement).toBe(menu);
        press("ArrowDown");
        expect(document.activeElement).toBe(menu);
        press("Escape");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(button);
    });
});

test('initialFocus "first" opens on the first action though a later radio is checked', () => {
    const items = [
        item({ name: "Rename" }),
        item({ name: "Public", role: "menuitemradio", "aria-checked": true }),
    ];
    const { button } = setup(items, { initialFocus: "first" });
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(focused()).toBe("Rename");
});

test("menuLabel names the menu apart from the button; without it the menu takes the button's label", () => {
    const { menu } = setup(item({ name: "English" }), {
        label: "Language: English",
        menuLabel: "Language",
    });
    expect(screen.getByRole("button", { name: "Language: English" })).toBeTruthy();
    expect(menu.getAttribute("aria-label")).toBe("Language");
});

test("triggerAttributes and popupAttributes reach their elements; the component keeps its own ARIA", () => {
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    const { button, menu } = setup(item({ name: "Edit" }), {
        triggerAttributes: {
            className: "compact",
            "data-size": "small",
            "aria-expanded": true,
            onClick,
            onKeyDown,
        },
        popupAttributes: { className: "below", "data-side": "below", role: "list" },
    });
    expect(button.className).toBe("dropdown-menu-trigger compact");
    expect(button.dataset.size).toBe("small");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(menu.className).toBe("dropdown-menu-popup below");
    expect(menu.dataset.side).toBe("below");
    expect(menu.getAttribute("role")).toBe("menu");
    fireEvent.click(button, { detail: 1 });
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    fireEvent.keyDown(button, { key: "a" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("a disabled trigger does not open the menu", () => {
    const { button } = setup(item({ name: "Edit" }), { triggerAttributes: { disabled: true } });
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("false");
});

test("Tab on an item closes the menu, hands focus to the trigger and is not prevented", () => {
    const onChange = vi.fn();
    const { button } = setup(item({ name: "Edit" }), { onChange });
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(focused()).toBe("Edit");
    expect(press("Tab")).toBe(true);
    expect(document.activeElement).toBe(button);
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(onChange.mock.calls).toEqual([[true], [false]]);
});

test("where the browser has the Popover API, Tab hides the popover", () => {
    const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
    const hidePopover = vi.fn();
    Object.assign(proto, { showPopover: vi.fn(), hidePopover, togglePopover: vi.fn() });
    try {
        const { button, menu } = setup(item({ name: "Edit" }));
        fireEvent.keyDown(button, { key: "ArrowDown" });
        expect(proto.showPopover).toHaveBeenLastCalledWith({ source: button });
        const edit = menu.querySelector<HTMLElement>("[role=menuitem]")!;
        edit.focus();
        hidePopover.mockClear();
        fireEvent.keyDown(edit, { key: "Tab" });
        expect(hidePopover).toHaveBeenCalledTimes(1);
        expect(document.activeElement).toBe(button);
    } finally {
        delete proto.showPopover;
        delete proto.hidePopover;
        delete proto.togglePopover;
    }
});
