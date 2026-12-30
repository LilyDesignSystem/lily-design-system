import { render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/Dial.vue";

describe("Dial", () => {
    test("renders as a slider", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider", { name: "Volume" })).toBeTruthy();
    });

    test("has correct ARIA value attributes", () => {
        render(Subject, { props: { label: "Volume", modelValue: 50, min: 0, max: 100 } });
        const slider = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("100");
    });

    test("ArrowRight increases value", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
    });

    test("ArrowLeft decreases value", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("49");
    });

    test("Shift+Arrow uses large step", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50, step: 1 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
        expect(slider.getAttribute("aria-valuenow")).toBe("60");
    });

    test("Home sets to min", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50, min: 0 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{Home}");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("End sets to max", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50, max: 100 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{End}");
        expect(slider.getAttribute("aria-valuenow")).toBe("100");
    });

    test("clamps value at min", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 0, min: 0 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("0");
    });

    test("clamps value at max", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 100, max: 100 } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("100");
    });

    test("disabled dial ignores keys", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50, disabled: true } });
        const slider = screen.getByRole("slider");
        slider.focus();
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "Vol", "data-testid": "dial" } });
        expect(screen.getByTestId("dial")).toBeTruthy();
    });
});

describe("Dial and modifier keys", () => {
    test("leaves Alt, Ctrl and Meta to the browser", async () => {
        render(Subject, { props: { label: "L" } });
        // With Alt, Ctrl or Meta held the key is the browser's (tasks.md P69-T2).
        const el = document.querySelector<HTMLElement>(".dial")!;
        const before = el.getAttribute("aria-valuenow");
        for (const modifier of ["altKey", "ctrlKey", "metaKey"]) {
            const event = new KeyboardEvent("keydown", {
                key: "ArrowUp",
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

describe("Dial in right-to-left", () => {
    // The horizontal arrows swap where the computed direction is rtl, as in the other components (tasks.md P68-T2);
    // up and down do not.
    test("swaps the left and right arrows, not up and down", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, { props: { label: "Vol", modelValue: 50 } });
        const slider = screen.getByRole("slider");
        slider.style.direction = "rtl";
        slider.focus();
        await user.keyboard("{ArrowLeft}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
        await user.keyboard("{ArrowRight}");
        expect(slider.getAttribute("aria-valuenow")).toBe("50");
        await user.keyboard("{ArrowUp}");
        expect(slider.getAttribute("aria-valuenow")).toBe("51");
    });
});

test.each([0.2, 2])(
    "the keyboard starts from the displayed bounded value for %s and preserves fractional precision",
    async (initial) => {
        render(Subject, {
            props: { label: "Gain", modelValue: initial, step: 0.1, min: 0, max: 1 },
        });
        const el = screen.getByRole("slider");
        const press = (key: string, init: KeyboardEventInit = {}) =>
            !el.dispatchEvent(
                new KeyboardEvent("keydown", { bubbles: true, cancelable: true, key, ...init }),
            );
        const start = initial === 2 ? "1" : "0.2";
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press("ArrowDown", { isComposing: true })).toBe(false);
        expect(el.getAttribute("aria-valuenow")).toBe(start);
        expect(press(initial === 2 ? "ArrowDown" : "ArrowUp")).toBe(true);
        await Promise.resolve();
        expect(el.getAttribute("aria-valuenow")).toBe(initial === 2 ? "0.9" : "0.3");
    },
);

test("legacy composition and keys in inactive groups never move the dial", () => {
    render(Subject, { props: { label: "Volume", modelValue: 20 } });
    const dial = screen.getByRole("slider");
    const press = (keyCode: number) => {
        const event = new KeyboardEvent("keydown", {
            key: "End",
            bubbles: true,
            cancelable: true,
            keyCode,
        });
        dial.dispatchEvent(event);
        expect(event.defaultPrevented).toBe(false);
    };
    press(229);
    for (const attribute of ["inert", "hidden"]) {
        dial.setAttribute(attribute, "");
        press(0);
        dial.removeAttribute(attribute);
    }
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("reversed limits expose only the minimum position", () => {
    render(Subject, { props: { label: "Volume", min: 12, max: 5, modelValue: 7 } });
    const dial = screen.getByRole("slider");
    expect(
        ["aria-valuemin", "aria-valuemax", "aria-valuenow"].map((a) => dial.getAttribute(a)),
    ).toEqual(["12", "12", "12"]);
});

test("an aria-disabled dial is outside the tab order and leaves keys alone", () => {
    render(Subject, {
        props: { label: "Volume", modelValue: 20, "aria-disabled": "true", tabindex: 3 },
    });
    const dial = screen.getByRole("slider");
    expect(dial.tabIndex).toBe(-1);
    const event = new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true });
    dial.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(dial.getAttribute("aria-valuenow")).toBe("20");
});

test("--dial-value is the position within the range, and the caller's style is kept", async () => {
    render(Subject, {
        props: { label: "Volume", modelValue: 30, min: 20, max: 60 },
        attrs: { style: "color: red" },
    });
    const dial = screen.getByRole("slider");
    expect(dial.style.getPropertyValue("--dial-value")).toBe("25");
    expect(dial.style.color).toBe("red");
    dial.dispatchEvent(
        new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    await Promise.resolve();
    expect(dial.style.getPropertyValue("--dial-value")).toBe("27.5");
    expect(dial.style.color).toBe("red");
});
