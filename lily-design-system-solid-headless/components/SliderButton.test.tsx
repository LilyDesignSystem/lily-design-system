import { createSignal, flush } from "solid-js";
import { fireEvent } from "./test-utils";
import { render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SliderButton";

describe("SliderButton", () => {
    test("renders a button with class slider-button", () => {
        const { container } = render(() => <Subject label="Slide to confirm" />);
        const btn = container.querySelector(".slider-button");
        expect(btn).toBeTruthy();
        expect(btn?.tagName).toBe("BUTTON");
    });

    test("type defaults to button", () => {
        render(() => <Subject label="x" />);
        expect(screen.getByRole("slider").getAttribute("type")).toBe("button");
    });

    test("applies role=slider with aria-valuemin, aria-valuemax, aria-valuenow", () => {
        render(() => <Subject label="Slide to confirm" />);
        const slider = screen.getByRole("slider", { name: "Slide to confirm" });
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("100");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("ArrowRight advances aria-valuenow by step", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject label="x" />);
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("20");
    });

    test("ArrowLeft retreats aria-valuenow by step", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject label="x" />);
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
    });

    test("custom step is honored", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => (
            <Subject
                label="x"
                step={25}
            />
        ));
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("25");
    });

    test("End key fires onConfirm and resets to 0", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(() => (
            <Subject
                label="x"
                onConfirm={onConfirm}
            />
        ));
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{End}");
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("Enter activates immediately as accessibility fallback", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(() => (
            <Subject
                label="x"
                onConfirm={onConfirm}
            />
        ));
        screen.getByRole("slider").focus();
        await user.keyboard("{Enter}");
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    test("ArrowRight repeatedly to 100 fires onConfirm", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(() => (
            <Subject
                label="x"
                step={50}
                onConfirm={onConfirm}
            />
        ));
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("does not respond to keys when disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(() => (
            <Subject
                label="x"
                disabled
                onConfirm={onConfirm}
            />
        ));
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}{End}");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
        expect(onConfirm).not.toHaveBeenCalled();
    });
});

describe("SliderButton in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", async () => {
        render(() => <Subject label="Confirm" />);
        const slider = screen.getByRole("slider");
        slider.style.direction = "rtl";
        await fireEvent.keyDown(slider, { key: "ArrowLeft" });
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });
});

describe("SliderButton and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        render(() => <Subject label="L">x</Subject>);
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".slider-button")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowRight",
                bubbles: true,
                cancelable: true,
                [modifier]: true,
            });
            el.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(el.getAttribute("aria-valuenow")).toBe(before);
    });
});

test("repeated, composing and handled keys cannot confirm and Escape cancels partial progress", async () => {
    const confirm = vi.fn();
    render(() => (
        <Subject
            label="Confirm"
            step={-1}
            onConfirm={confirm}
        />
    ));
    const button = screen.getByRole("slider");
    for (const init of [{ repeat: true }, { isComposing: true }, { keyCode: 229 }, {}]) {
        const event = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
            ...init,
        });
        if (!Object.keys(init).length) event.preventDefault();
        button.dispatchEvent(event);
    }
    expect(confirm.mock.calls.length).toBe(0);
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("10");
    await fireEvent.keyDown(button, { key: "Escape" });
    expect(button.getAttribute("aria-valuenow")).toBe("0");
    await fireEvent.keyDown(button, { key: "End" });
    expect(confirm.mock.calls.length).toBe(1);
});

test("consumer cancellation and disabling safely interrupt a keyboard confirmation", async () => {
    const [disabled, setDisabled] = createSignal(false);
    const confirm = vi.fn();
    render(() => (
        <Subject
            label="Confirm"
            step={50}
            disabled={disabled()}
            onConfirm={confirm}
            onKeyDown={(event: KeyboardEvent) => {
                if (event.key === "End") event.preventDefault();
            }}
        />
    ));
    const button = screen.getByRole("slider");
    await fireEvent.keyDown(button, { key: "End" });
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("50");
    setDisabled(true);
    flush();
    setDisabled(false);
    flush();
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("50");
    expect(confirm).not.toHaveBeenCalled();
});
