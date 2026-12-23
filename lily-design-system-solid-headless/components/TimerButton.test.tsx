import { render, screen } from "@solidjs/testing-library";
import { act } from "./test-act";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi, beforeEach, afterEach } from "vitest";

import Subject from "./TimerButton";

describe("TimerButton", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test("renders a button with class timer-button", () => {
        const { container } = render(() => (
            <Subject
                label="Auto"
                duration={5}
            >
                Auto
            </Subject>
        ));
        const btn = container.querySelector(".timer-button");
        expect(btn).toBeTruthy();
        expect(btn?.tagName).toBe("BUTTON");
    });

    test("type defaults to button", () => {
        render(() => (
            <Subject
                label="Auto"
                duration={5}
            >
                Auto
            </Subject>
        ));
        expect(screen.getByRole("button").getAttribute("type")).toBe("button");
    });

    test("applies aria-label and aria-live=polite", () => {
        render(() => (
            <Subject
                label="Continue"
                duration={5}
            >
                x
            </Subject>
        ));
        const btn = screen.getByRole("button", { name: "Continue" });
        expect(btn.getAttribute("aria-live")).toBe("polite");
    });

    test("renders children content", () => {
        render(() => (
            <Subject
                label="x"
                duration={5}
            >
                Click me
            </Subject>
        ));
        expect(screen.getByRole("button").textContent).toContain("Click me");
    });

    test("fires onClick automatically when countdown reaches zero", () => {
        const onClick = vi.fn();
        render(() => (
            <Subject
                label="x"
                duration={1}
                onClick={onClick}
            >
                x
            </Subject>
        ));
        act(() => {
            vi.advanceTimersByTime(1500);
        });
        expect(onClick).toHaveBeenCalledOnce();
    });

    test("fires onClick when the button is clicked manually", async () => {
        vi.useRealTimers();
        const user: UserEvent = userEvent.setup();
        const onClick = vi.fn();
        render(() => (
            <Subject
                label="x"
                duration={60}
                onClick={onClick}
            >
                x
            </Subject>
        ));
        await user.click(screen.getByRole("button"));
        expect(onClick).toHaveBeenCalledOnce();
    });

    test("does not fire onClick twice if clicked after auto-activation", () => {
        const onClick = vi.fn();
        const { container } = render(() => (
            <Subject
                label="x"
                duration={1}
                onClick={onClick}
            >
                x
            </Subject>
        ));
        act(() => {
            vi.advanceTimersByTime(1500);
        });
        const btn = container.querySelector("button") as HTMLButtonElement;
        btn.click();
        expect(onClick).toHaveBeenCalledOnce();
    });

    test("does not start the timer when disabled", () => {
        const onClick = vi.fn();
        render(() => (
            <Subject
                label="x"
                duration={1}
                disabled
                onClick={onClick}
            >
                x
            </Subject>
        ));
        act(() => {
            vi.advanceTimersByTime(2000);
        });
        expect(onClick).not.toHaveBeenCalled();
    });
    test("a fractional duration fires on its deadline without rounding the delay up", () => {
        const fired = vi.fn();
        render(() => (
            <Subject
                label="Confirm"
                duration={1.25}
                onClick={fired}
            >
                Confirm
            </Subject>
        ));
        const button = screen.getByRole("button");
        expect(button.getAttribute("data-remaining-seconds")).toBe("2");
        act(() => {
            vi.advanceTimersByTime(250);
        });
        expect(button.getAttribute("data-remaining-seconds")).toBe("1");
        act(() => {
            vi.advanceTimersByTime(999);
        });
        expect(fired).not.toHaveBeenCalled();
        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(fired).toHaveBeenCalledOnce();
        expect(button.getAttribute("data-remaining-seconds")).toBe("0");
    });
    test("a disabled fieldset cancels the timer and re-enabling starts a full countdown", async () => {
        const fired = vi.fn();
        const { container } = render(() => (
            <fieldset>
                <Subject
                    label="Continue"
                    duration={1}
                    onClick={fired}
                >
                    Continue
                </Subject>
            </fieldset>
        ));
        const fieldset = container.querySelector("fieldset")!;
        const button = screen.getByRole("button");
        await vi.advanceTimersByTimeAsync(500);
        fieldset.disabled = true;
        await Promise.resolve();
        button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
        await vi.advanceTimersByTimeAsync(1500);
        expect(fired).not.toHaveBeenCalled();
        fieldset.disabled = false;
        await Promise.resolve();
        await vi.advanceTimersByTimeAsync(999);
        expect(fired).not.toHaveBeenCalled();
        await vi.advanceTimersByTimeAsync(1);
        expect(fired).toHaveBeenCalledOnce();
    });
});
