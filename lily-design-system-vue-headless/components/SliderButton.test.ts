import { describe, expect, test } from "vitest";
import { render, screen, fireEvent } from "@testing-library/vue";

import Subject from "./SliderButton.vue";

describe("SliderButton", () => {
    test("renders a button with class slider-button", () => {
        const { container } = render(Subject, { props: { label: "Slide to confirm" } });
        const btn = container.querySelector(".slider-button");
        expect(btn).toBeTruthy();
        expect(btn?.tagName).toBe("BUTTON");
    });

    test("type defaults to button", () => {
        render(Subject, { props: { label: "x" } });
        expect(screen.getByRole("slider").getAttribute("type")).toBe("button");
    });

    test("applies role=slider with aria-valuemin, aria-valuemax, aria-valuenow", () => {
        render(Subject, { props: { label: "Slide to confirm" } });
        const slider = screen.getByRole("slider", { name: "Slide to confirm" });
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("100");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("ArrowRight advances aria-valuenow by step", async () => {
        render(Subject, { props: { label: "x" } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(slider.getAttribute("aria-valuenow")).toBe("20");
    });

    test("ArrowLeft retreats aria-valuenow by step", async () => {
        render(Subject, { props: { label: "x" } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        await fireEvent.keyDown(slider, { key: "ArrowLeft" });
        expect(slider.getAttribute("aria-valuenow")).toBe("10");
    });

    test("custom step is honored", async () => {
        render(Subject, { props: { label: "x", step: 25 } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(slider.getAttribute("aria-valuenow")).toBe("25");
    });

    test("End key emits confirm and resets to 0", async () => {
        const { emitted } = render(Subject, { props: { label: "x" } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "End" });
        expect(emitted().confirm?.length).toBe(1);
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("Enter activates immediately as accessibility fallback", async () => {
        const { emitted } = render(Subject, { props: { label: "x" } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "Enter" });
        expect(emitted().confirm?.length).toBe(1);
    });

    test("ArrowRight repeatedly to 100 emits confirm", async () => {
        const { emitted } = render(Subject, { props: { label: "x", step: 50 } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        expect(emitted().confirm?.length).toBe(1);
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("does not respond to keys when disabled", async () => {
        const { emitted } = render(Subject, { props: { label: "x", disabled: true } });
        const slider = screen.getByRole("slider");
        await fireEvent.keyDown(slider, { key: "ArrowRight" });
        await fireEvent.keyDown(slider, { key: "End" });
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
        expect(emitted().confirm).toBeUndefined();
    });
});

describe("SliderButton in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl (tasks.md P68-T1).
    test("swaps the left and right arrows", async () => {
        render(Subject, { props: { label: "Confirm" } });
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
        render(Subject, { props: { label: "L" } });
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
    const { emitted } = render(Subject, { props: { label: "Confirm", step: -1 } });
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
    expect(emitted().confirm?.length ?? 0).toBe(0);
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("10");
    await fireEvent.keyDown(button, { key: "Escape" });
    expect(button.getAttribute("aria-valuenow")).toBe("0");
    await fireEvent.keyDown(button, { key: "End" });
    expect(emitted().confirm?.length ?? 0).toBe(1);
});

test("disabling and re-enabling clears a partial keyboard confirmation", async () => {
    const { rerender, emitted } = render(Subject, { props: { label: "Confirm", step: 50 } });
    const button = screen.getByRole("slider");
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("50");
    await rerender({ disabled: true });
    await rerender({ disabled: false });
    await fireEvent.keyDown(button, { key: "ArrowUp" });
    expect(button.getAttribute("aria-valuenow")).toBe("50");
    expect(emitted().confirm).toBeUndefined();
});
