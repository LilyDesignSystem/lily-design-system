// DropdownMenu's opening focus policy and trigger content, from the Roadmaps integration (tasks.md P85-T8, findings 26
// and 32), after the APG menu button: Enter, Space and ArrowDown open on the checked item or the first, ArrowUp on the
// last, and a pointer opening focuses the menu itself.
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import DropdownMenu from "./DropdownMenu";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const radios = () => (
    <>
        <div
            role="menuitemradio"
            aria-checked="false"
            tabIndex={-1}
        >
            English
        </div>
        <div
            role="menuitemradio"
            aria-checked="true"
            tabIndex={-1}
        >
            Cymraeg
        </div>
        <div
            role="menuitemradio"
            aria-checked="false"
            tabIndex={-1}
        >
            Français
        </div>
    </>
);
const plain = () => (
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

function setup(items = radios) {
    render(<DropdownMenu label="Language">{items()}</DropdownMenu>);
    return screen.getByRole("button", { name: "Language" });
}

test("ArrowDown opens on the checked item", async () => {
    const button = setup();
    fireEvent.keyDown(button, { key: "ArrowDown" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Cymraeg");
});

test("Enter opens on the first item when none is checked", async () => {
    const button = setup(plain);
    fireEvent.keyDown(button, { key: "Enter" });
    fireEvent.click(button, { detail: 0 });
    await tick();
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("ArrowUp opens on the last item", async () => {
    const button = setup();
    fireEvent.keyDown(button, { key: "ArrowUp" });
    await tick();
    expect(document.activeElement?.textContent).toBe("Français");
});

test("a pointer opening focuses the menu, and ArrowDown then reaches the first item", async () => {
    const button = setup(plain);
    fireEvent.click(button, { detail: 1 });
    await tick();
    const menu = screen.getByRole("menu", { hidden: true });
    expect(document.activeElement).toBe(menu);
    fireEvent.keyDown(menu, { key: "ArrowDown" });
    expect(document.activeElement?.textContent).toBe("Edit");
});

test("the trigger replaces the button's text, and label still names it", () => {
    render(
        <DropdownMenu
            label="Language"
            trigger={<span lang="cy">Cymraeg</span>}
        >
            {plain()}
        </DropdownMenu>,
    );
    const button = screen.getByRole("button", { name: "Language" });
    expect(button.querySelector('span[lang="cy"]')!.textContent).toBe("Cymraeg");
    expect(button.classList.contains("dropdown-menu-trigger")).toBe(true);
    expect(
        screen.getByRole("menu", { hidden: true }).classList.contains("dropdown-menu-popup"),
    ).toBe(true);
});

test("trigger handlers can veto both pointer and keyboard opening", async () => {
    const cancel = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
    render(
        <DropdownMenu
            label="Language"
            triggerAttributes={{ onClick: cancel, onKeyDown: cancel }}
        >
            {radios()}
        </DropdownMenu>,
    );
    const button = screen.getByRole("button");
    fireEvent.click(button);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
    expect(cancel).toHaveBeenCalledTimes(2);
});

test("an aria-disabled trigger prevents the native command and fallback opening", async () => {
    render(
        <DropdownMenu
            label="Language"
            triggerAttributes={{ "aria-disabled": "true" }}
        >
            {radios()}
        </DropdownMenu>,
    );
    const button = screen.getByRole("button");
    expect(fireEvent.click(button)).toBe(false);
    fireEvent.keyDown(button, { key: "ArrowDown" });
    expect(screen.queryByRole("menu")).toBeNull();
});

test.each([{ isComposing: true }, { keyCode: 229 }])(
    "does not take arrow keys from an input method (%o)",
    async (init) => {
        const button = setup();
        expect(fireEvent.keyDown(button, { key: "ArrowDown", ...init })).toBe(true);
        expect(screen.queryByRole("menu")).toBeNull();
    },
);

test("ArrowUp from the trigger returns to the last action in an open menu", async () => {
    const button = setup();
    fireEvent.keyDown(button, { key: "ArrowDown" });
    button.focus();
    fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(document.activeElement?.textContent).toBe("Français");
});
test("the popup's own handlers can veto navigation and selection", () => {
    const cancel = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
    render(
        <DropdownMenu
            open
            label="Language"
            popupAttributes={{ onClick: cancel, onKeyDown: cancel }}
        >
            {radios()}
        </DropdownMenu>,
    );
    const current = screen.getByText("Cymraeg");
    fireEvent.keyDown(current, { key: "ArrowDown" });
    expect(document.activeElement).toBe(current);
    fireEvent.click(current);
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(cancel).toHaveBeenCalledTimes(2);
});
