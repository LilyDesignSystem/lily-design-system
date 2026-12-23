import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Expander from "./Expander";
import HamburgerMenu from "./HamburgerMenu";

for (const Panel of [Expander, HamburgerMenu]) {
    test(`${Panel.name} respects cancelled activation`, () => {
        const change = vi.fn();
        render(
            <div onClickCapture={(event) => event.preventDefault()}>
                <Panel
                    label="Details"
                    onChange={change}
                >
                    Links
                </Panel>
            </div>,
        );
        const button = screen.getByRole("button");
        fireEvent.click(button);
        expect(change).not.toHaveBeenCalled();
        expect(button.getAttribute("aria-expanded")).toBe("false");
    });
    test(`${Panel.name} keeps an unavailable trigger focusable without opening`, () => {
        const view = (disabled: boolean) => (
            <Panel
                label="Details"
                aria-disabled={disabled}
            >
                Links
            </Panel>
        );
        const { rerender } = render(view(true));
        const button = screen.getByRole("button");
        button.focus();
        fireEvent.click(button);
        expect(document.activeElement).toBe(button);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        rerender(view(false));
        fireEvent.click(button);
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });
}

test("HamburgerMenu follows open changes, referencing only the mounted panel", () => {
    const view = (open: boolean) => (
        <HamburgerMenu
            label="Sections"
            open={open}
        >
            <a href="#intro">Intro</a>
        </HamburgerMenu>
    );
    const { rerender } = render(view(false));
    const trigger = screen.getByRole("button");
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
    rerender(view(true));
    expect(trigger.getAttribute("aria-controls")).toBe(screen.getByRole("navigation").id);
    screen.getByRole("link").focus();
    rerender(view(false));
    expect(document.activeElement).toBe(trigger);
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
});

test("HamburgerMenu waits for an unhandled Escape and returns focus to its trigger", () => {
    const change = vi.fn();
    const cancel = vi.fn((event: { shiftKey: boolean; preventDefault(): void }) => {
        if (event.shiftKey) event.preventDefault();
    });
    render(
        <HamburgerMenu
            label="Sections"
            open
            onChange={change}
            onKeyDown={cancel}
        >
            <a href="#intro">Intro</a>
        </HamburgerMenu>,
    );
    const link = screen.getByRole("link");
    link.focus();
    for (const init of [
        { shiftKey: true },
        { repeat: true },
        { keyCode: 229 },
        { isComposing: true },
    ])
        fireEvent.keyDown(link, { key: "Escape", ...init });
    expect(change).not.toHaveBeenCalled();
    fireEvent.keyDown(link, { key: "Escape" });
    expect(change.mock.calls).toEqual([[false]]);
    expect(cancel).toHaveBeenCalledTimes(5);
    expect(document.activeElement).toBe(screen.getByRole("button"));
});
test("focusOnOpen skips non-interactive controls and hidden or inert sections", () => {
    render(
        <Expander
            label="Details"
            focusOnOpen
        >
            <input type="hidden" />
            <fieldset disabled>
                <input />
            </fieldset>
            <div inert>
                <button>Unavailable</button>
            </div>
            <div hidden>
                <input />
            </div>
            <details>
                <input />
            </details>
            <input aria-label="Ready" />
        </Expander>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Ready" }));
});
