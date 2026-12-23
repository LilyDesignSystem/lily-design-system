import { fireEvent } from "@testing-library/react";
import { render, screen } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./SliderButton";

describe("SliderButton", () => {
    test("renders a button with class slider-button", () => {
        const { container } = render(<Subject label="Slide to confirm" />);
        const btn = container.querySelector(".slider-button");
        expect(btn).toBeTruthy();
        expect(btn?.tagName).toBe("BUTTON");
    });

    test("type defaults to button", () => {
        render(<Subject label="x" />);
        expect(screen.getByRole("slider").getAttribute("type")).toBe("button");
    });

    test("applies role=slider with aria-valuemin, aria-valuemax, aria-valuenow", () => {
        render(<Subject label="Slide to confirm" />);
        const slider = screen.getByRole("slider", { name: "Slide to confirm" });
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("100");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("ArrowRight advances aria-valuenow by step", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="x" />);
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("20");
    });

    test("ArrowLeft retreats aria-valuenow by step", async () => {
        const user: UserEvent = userEvent.setup();
        render(<Subject label="x" />);
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}{ArrowRight}{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
    });

    test("custom step is honored", async () => {
        const user: UserEvent = userEvent.setup();
        render(
            <Subject
                label="x"
                step={25}
            />,
        );
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("25");
    });

    test("End key fires onConfirm and resets to 0", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(
            <Subject
                label="x"
                onConfirm={onConfirm}
            />,
        );
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{End}");
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("Enter activates immediately as accessibility fallback", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(
            <Subject
                label="x"
                onConfirm={onConfirm}
            />,
        );
        screen.getByRole("slider").focus();
        await user.keyboard("{Enter}");
        expect(onConfirm).toHaveBeenCalledOnce();
    });

    test("ArrowRight repeatedly to 100 fires onConfirm", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(
            <Subject
                label="x"
                step={50}
                onConfirm={onConfirm}
            />,
        );
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}{ArrowRight}");
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("does not respond to keys when disabled", async () => {
        const user: UserEvent = userEvent.setup();
        const onConfirm = vi.fn();
        render(
            <Subject
                label="x"
                disabled
                onConfirm={onConfirm}
            />,
        );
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
        render(<Subject label="Confirm" />);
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
        render(<Subject label="L">x</Subject>);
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

describe("Slide confirmation", () => {
    function setup(props: Partial<React.ComponentProps<typeof Subject>> = {}) {
        const onConfirm = vi.fn();
        const view = render(
            <Subject
                label="Confirm"
                onConfirm={onConfirm}
                {...props}
            />,
        );
        const control = view.getByRole("slider");
        vi.spyOn(control, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 100, 20));
        const position = () => control.getAttribute("aria-valuenow");
        return { ...view, control, position, onConfirm };
    }
    const point = (clientX: number, pointerId = 1) => ({
        pointerId,
        button: 0,
        clientX,
        clientY: 10,
        isPrimary: true,
    });
    test("a reused pointer id cannot complete an abandoned drag", () => {
        const { control, position, onConfirm } = setup();
        fireEvent.pointerDown(control, point(5));
        fireEvent.pointerMove(control, point(65));
        fireEvent.pointerDown(control, point(70));
        fireEvent.pointerUp(control, point(95));
        expect(onConfirm).not.toHaveBeenCalled();
        expect(position()).toBe("0");
        fireEvent.pointerDown(control, point(5));
        fireEvent.pointerUp(control, { ...point(95), button: 2 });
        expect(onConfirm).not.toHaveBeenCalled();
        fireEvent.pointerDown(control, point(5));
        fireEvent.pointerUp(control, point(95));
        expect(onConfirm).toHaveBeenCalledOnce();
    });
    test("only the dragging pointer can confirm by releasing on the last tenth", () => {
        const { control, position, onConfirm } = setup();
        fireEvent.pointerDown(control, point(40));
        fireEvent.pointerUp(control, point(99));
        fireEvent.pointerDown(control, point(5));
        fireEvent.pointerMove(control, point(50));
        expect(position()).toBe("50");
        fireEvent.pointerMove(control, point(99));
        expect(position()).toBe("100");
        fireEvent.pointerUp(control, point(95, 2));
        expect(onConfirm).not.toHaveBeenCalled();
        fireEvent.pointerUp(control, point(95));
        expect(onConfirm).toHaveBeenCalledOnce();
        expect(position()).toBe("0");
    });
    test("right-to-left gestures mirror both boundaries and can back out before release", () => {
        const { control, position, onConfirm } = setup({ dir: "rtl" });
        fireEvent.pointerDown(control, point(90));
        fireEvent.pointerMove(control, point(10));
        expect(position()).toBe("100");
        fireEvent.pointerUp(control, point(35));
        expect(onConfirm).not.toHaveBeenCalled();
        fireEvent.pointerDown(control, point(90));
        fireEvent.pointerUp(control, point(10));
        expect(onConfirm).toHaveBeenCalledOnce();
    });
    test("blur, pointer cancellation, an outside release and lost capture discard the gesture", () => {
        const { control, position, onConfirm } = setup();
        for (const cancel of [
            () => fireEvent.blur(control),
            () => fireEvent.pointerCancel(control, point(95)),
            () => fireEvent.pointerUp(control, point(101)),
            () => fireEvent.lostPointerCapture(control, point(95)),
        ]) {
            fireEvent.pointerDown(control, point(10));
            fireEvent.pointerMove(control, point(50));
            expect(position()).toBe("50");
            cancel();
            expect(position()).toBe("0");
            fireEvent.pointerUp(control, point(95));
        }
        expect(onConfirm).not.toHaveBeenCalled();
    });
    test("consumer handlers can cancel either input method without replacing built-in behavior", () => {
        const { control, onConfirm, position } = setup({
            onPointerUp: (e) => e.preventDefault(),
            onKeyDown: (e) => {
                if (e.key === "End") e.preventDefault();
            },
        });
        fireEvent.pointerDown(control, point(5));
        fireEvent.pointerUp(control, point(95));
        fireEvent.keyDown(control, { key: "End" });
        expect(onConfirm).not.toHaveBeenCalled();
        fireEvent.keyDown(control, { key: "ArrowUp" });
        expect(position()).toBe("10");
        fireEvent.keyDown(control, { key: "Enter" });
        expect(onConfirm).toHaveBeenCalledOnce();
    });
    test("composing and repeated keys cannot confirm, Escape cancels a partial step", () => {
        const { control, position, onConfirm } = setup({ step: 50 });
        fireEvent.keyDown(control, { key: "ArrowRight" });
        for (const key of ["ArrowRight", "End", "Enter", " "])
            expect(fireEvent.keyDown(control, { key, repeat: true })).toBe(false);
        fireEvent.keyDown(control, { key: "Enter", isComposing: true });
        fireEvent.keyDown(control, { key: "Enter", keyCode: 229 });
        expect(onConfirm).not.toHaveBeenCalled();
        expect(position()).toBe("50");
        expect(fireEvent.keyDown(control, { key: "Escape" })).toBe(false);
        expect(position()).toBe("0");
        expect(fireEvent.keyDown(control, { key: "Escape" })).toBe(true);
    });
    test("a disabled fieldset or aria-disabled blocks both methods and resets progress", () => {
        const { control, onConfirm, rerender, position } = setup();
        fireEvent.keyDown(control, { key: "ArrowRight" });
        rerender(
            <Subject
                label="Confirm"
                aria-disabled="true"
                onConfirm={onConfirm}
            />,
        );
        expect(position()).toBe("0");
        fireEvent.keyDown(control, { key: "Enter" });
        rerender(
            <fieldset disabled>
                <Subject
                    label="Confirm"
                    onConfirm={onConfirm}
                />
            </fieldset>,
        );
        const field = screen.getByRole("slider");
        fireEvent.keyDown(field, { key: "Enter" });
        fireEvent.pointerDown(field, point(5));
        fireEvent.pointerUp(field, point(95));
        expect(onConfirm).not.toHaveBeenCalled();
    });
    test("invalid steps use the default and conflicting props cannot override semantics", () => {
        const { control, position } = setup({ type: "submit", "aria-valuenow": 100, step: NaN });
        expect(control.getAttribute("type")).toBe("button");
        fireEvent.keyDown(control, { key: "ArrowUp" });
        expect(position()).toBe("10");
        fireEvent.keyDown(control, { key: "ArrowDown" });
        expect(position()).toBe("0");
    });
    test("unmount releases the active pointer without confirming", () => {
        const { control, onConfirm, unmount } = setup();
        const releasePointerCapture = vi.fn();
        Object.assign(control, {
            setPointerCapture: vi.fn(),
            hasPointerCapture: () => true,
            releasePointerCapture,
        });
        fireEvent.pointerDown(control, point(10));
        unmount();
        expect(releasePointerCapture).toHaveBeenCalledWith(1);
        expect(onConfirm).not.toHaveBeenCalled();
    });
});
