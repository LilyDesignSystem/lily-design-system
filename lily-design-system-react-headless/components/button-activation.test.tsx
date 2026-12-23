import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, vi } from "vitest";
import Button from "./Button";
import IconButton from "./IconButton";
import ToggleButton from "./ToggleButton";

for (const Control of [Button, IconButton, ToggleButton]) {
    test(`${Control === Button ? "Button" : Control === IconButton ? "IconButton" : "ToggleButton"} blocks nested clicks while unavailable and keeps focus`, () => {
        const outer = vi.fn(),
            inner = vi.fn();
        const props =
            Control === Button
                ? { disabled: true, disabledFocusable: true }
                : { "aria-disabled": true };
        render(
            <div onClick={outer}>
                <Control
                    label="Save"
                    {...props}
                >
                    <span onClick={inner}>Save</span>
                </Control>
            </div>,
        );
        const button = screen.getByRole("button");
        button.focus();
        expect(fireEvent.click(screen.getByText("Save"))).toBe(false);
        expect(inner).not.toHaveBeenCalled();
        expect(outer).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(button);
    });
}
test("a focusable disabled button keeps aria-disabled even under a conflicting spread", () => {
    render(
        <Button
            disabled
            disabledFocusable
            aria-disabled="false"
        >
            Save
        </Button>,
    );
    expect(screen.getByRole("button").getAttribute("aria-disabled")).toBe("true");
});

test("toggle clicks, Enter and Space run the consumer before changing state", async () => {
    const user = userEvent.setup();
    const order: string[] = [];
    render(
        <ToggleButton
            label="Bold"
            onClick={() => order.push("click")}
            onChange={(pressed) => order.push(String(pressed))}
        />,
    );
    const button = screen.getByRole("button");
    await user.click(button);
    await user.keyboard("{Enter} ");
    expect(order).toEqual(["click", "true", "click", "false", "click", "true"]);
    expect(button.getAttribute("aria-pressed")).toBe("true");
});

test("a cancelled toggle click also vetoes activation by Space", async () => {
    const user = userEvent.setup();
    const change = vi.fn();
    render(
        <ToggleButton
            label="Bold"
            onClick={(event: { preventDefault(): void }) => event.preventDefault()}
            onChange={change}
        />,
    );
    const button = screen.getByRole("button");
    button.focus();
    await user.keyboard(" ");
    expect(change).not.toHaveBeenCalled();
    expect(button.getAttribute("aria-pressed")).toBe("false");
});

test("repeat and composition do not toggle while a later prop update is reflected", () => {
    const change = vi.fn();
    const view = (pressed: boolean) => (
        <ToggleButton
            label="Bold"
            pressed={pressed}
            onChange={change}
        />
    );
    const { rerender } = render(view(false));
    const button = screen.getByRole("button");
    fireEvent.keyDown(button, { key: " ", repeat: true });
    fireEvent.keyDown(button, { key: " ", isComposing: true });
    expect(change).not.toHaveBeenCalled();
    rerender(view(true));
    expect(button.getAttribute("aria-pressed")).toBe("true");
});

test("toggling never submits a form or lets a forwarded pressed state override its value", () => {
    const submit = vi.fn((event: { preventDefault(): void }) => event.preventDefault());
    render(
        <form onSubmit={submit}>
            <ToggleButton
                label="Bold"
                type="submit"
                aria-pressed="true"
            />
        </form>,
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(submit).not.toHaveBeenCalled();
});
