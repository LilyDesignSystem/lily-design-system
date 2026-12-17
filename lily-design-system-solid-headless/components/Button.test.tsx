import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { createSignal, flush } from "solid-js";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Button";

describe("Button", () => {
    test("renders as a button", () => {
        render(() => <Subject>Click me</Subject>);

        const button: HTMLElement = screen.getByRole("button", { name: "Click me" });
        expect(button).toBeTruthy();
    });

    test("defaults to type button", () => {
        render(() => <Subject>Click</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("type")).toBe("button");
    });

    test("accepts submit type", () => {
        render(() => <Subject type="submit">Submit</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("type")).toBe("submit");
    });

    test("can be disabled", () => {
        render(() => <Subject disabled>Disabled</Subject>);

        const button: HTMLButtonElement = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
    });

    test("handles click events", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(() => <Subject onClick={handleClick}>Click</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        await user.click(button);
        expect(handleClick).toHaveBeenCalledOnce();
    });

    test("does not fire click when disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(() => (
            <Subject
                disabled
                onClick={handleClick}
            >
                Disabled
            </Subject>
        ));

        const button: HTMLElement = screen.getByRole("button");
        await user.click(button);
        expect(handleClick).not.toHaveBeenCalled();
    });

    test("supports aria-pressed for toggle buttons", () => {
        render(() => <Subject pressed>Toggle</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("aria-pressed")).toBe("true");
    });

    test("does not have aria-pressed when not a toggle button", () => {
        render(() => <Subject>Normal</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        expect(button.getAttribute("aria-pressed")).toBeNull();
    });

    test("applies aria-label when label prop is provided", () => {
        render(() => <Subject label="Close dialog">X</Subject>);

        const button: HTMLElement = screen.getByRole("button", { name: "Close dialog" });
        expect(button).toBeTruthy();
    });

    test("is focusable via keyboard", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject>Focus me</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        expect(document.activeElement).toBe(button);
    });

    test("activates via Enter key", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(() => <Subject onClick={handleClick}>Press Enter</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        await user.keyboard("{Enter}");
        expect(handleClick).toHaveBeenCalled();
    });

    test("activates via Space key", async () => {
        const user: UserEvent = userEvent.setup();
        const handleClick = vi.fn();
        render(() => <Subject onClick={handleClick}>Press Space</Subject>);

        const button: HTMLElement = screen.getByRole("button");
        await user.tab();
        await user.keyboard(" ");
        expect(handleClick).toHaveBeenCalled();
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                data-testid="my-btn"
                id="btn-1"
            >
                Custom
            </Subject>
        ));

        const button: HTMLElement = screen.getByTestId("my-btn");
        expect(button.getAttribute("id")).toBe("btn-1");
    });

    test("a pending button keeps focus and a consumer guard ignores a second click", async () => {
        const user = userEvent.setup();
        let pending = false;
        const start = vi.fn();
        render(() => (
            <Subject
                aria-busy="true"
                aria-disabled="true"
                onClick={() => {
                    if (pending) return;
                    pending = true;
                    start();
                }}
            >
                Saving
            </Subject>
        ));
        const button = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-busy")).toBe("true");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.focus();
        await user.click(button);
        await user.click(button);
        expect(document.activeElement).toBe(button);
        expect(start).toHaveBeenCalledOnce();
    });

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself.
    test("passes data-density through to the button", () => {
        render(() => <Subject data-density="more">Save</Subject>);
        expect(screen.getByRole("button", { name: "Save" }).getAttribute("data-density")).toBe(
            "more",
        );
    });
});

describe("disabledFocusable (tasks.md P85-T15, P96-T35)", () => {
    test("stays focusable: aria-disabled, never the native disabled", () => {
        render(() => (
            <Subject
                disabled
                disabledFocusable
            >
                Publish
            </Subject>
        ));
        const button = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(false);
        expect(button.getAttribute("aria-disabled")).toBe("true");
        button.focus();
        expect(document.activeElement).toBe(button);
    });

    test("a click, Enter or Space does nothing and focus stays", async () => {
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        render(() => (
            <Subject
                disabled
                disabledFocusable
                onClick={onClick}
            >
                Publish
            </Subject>
        ));
        const button = screen.getByRole("button");
        await user.click(button);
        button.focus();
        await user.keyboard("{Enter}");
        await user.keyboard(" ");
        expect(onClick).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(button);
    });

    test("a submit button does not submit its form", async () => {
        const user: UserEvent = userEvent.setup();
        const submit = vi.fn((event: Event) => event.preventDefault());
        render(() => (
            <form onSubmit={submit}>
                <Subject
                    type="submit"
                    disabled
                    disabledFocusable
                >
                    Send
                </Subject>
            </form>
        ));
        await user.click(screen.getByRole("button"));
        expect(submit).not.toHaveBeenCalled();
    });

    test("it only modifies disabled: without disabled the button is ordinary, and it follows disabled back", async () => {
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        const [disabled, setDisabled] = createSignal(true);
        render(() => (
            <Subject
                disabled={disabled()}
                disabledFocusable
                onClick={onClick}
            >
                Publish
            </Subject>
        ));
        const button = screen.getByRole("button");
        expect(button.getAttribute("aria-disabled")).toBe("true");
        setDisabled(false);
        flush();
        expect(button.hasAttribute("aria-disabled")).toBe(false);
        await user.click(button);
        expect(onClick).toHaveBeenCalledOnce();
    });

    test("without it a disabled button is natively disabled", () => {
        render(() => <Subject disabled>Publish</Subject>);
        const button = screen.getByRole("button") as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        expect(button.hasAttribute("aria-disabled")).toBe(false);
    });
});
