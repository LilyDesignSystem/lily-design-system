import { act, fireEvent, render, screen } from "@testing-library/react";
import { startTransition, Suspense, useState } from "react";
import { describe, expect, test, vi } from "vitest";

import Subject from "./WheelPicker";

const months = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April", disabled: true },
    { value: "5", label: "May" },
];

// The component is controlled: a small host holds the value, as a consumer would.
function Host({
    initial = "2",
    onChange,
    ...rest
}: {
    initial?: string;
    onChange?: (v: string) => void;
    [key: string]: unknown;
}) {
    const [value, setValue] = useState(initial);
    return (
        <Subject
            label="Month"
            options={months}
            value={value}
            onChange={(v) => {
                setValue(v);
                onChange?.(v);
            }}
            {...rest}
        />
    );
}
const list = () => screen.getByRole("listbox");
const selected = () => document.querySelector('[role="option"][aria-selected="true"]')?.textContent;

describe("WheelPicker", () => {
    test("renders a div with the base class first, then the consumer class, and a vertical listbox inside", () => {
        const { container } = render(<Host className="mine" />);
        expect(container.querySelector("div.wheel-picker")!.getAttribute("class")).toBe(
            "wheel-picker mine",
        );
        expect(list().getAttribute("aria-orientation")).toBe("vertical");
        expect(list().getAttribute("aria-label")).toBe("Month");
        expect(list().className).toBe("wheel-picker-list");
    });

    test("renders one option per entry and marks only the selected one", () => {
        render(<Host />);
        expect(screen.getAllByRole("option")).toHaveLength(5);
        expect(selected()).toBe("February");
        expect(document.querySelectorAll('[aria-selected="true"]')).toHaveLength(1);
    });

    test("points aria-activedescendant at the selected option and keeps focus on the list", () => {
        render(<Host />);
        const id = list().getAttribute("aria-activedescendant")!;
        expect(document.getElementById(id)!.textContent).toBe("February");
        expect(list().getAttribute("tabindex")).toBe("0");
    });

    test("selects nothing, and has no activedescendant, for an unknown value", () => {
        render(<Host initial="" />);
        expect(selected()).toBeUndefined();
        expect(list().hasAttribute("aria-activedescendant")).toBe(false);
    });

    test("ArrowDown selects the next enabled option, skipping a disabled one, and calls onChange once", () => {
        const onChange = vi.fn();
        render(
            <Host
                initial="3"
                onChange={onChange}
            />,
        );
        fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("May");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("5");
    });

    test("ArrowUp, Home and End move the selection", () => {
        render(<Host />);
        fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("January");
        fireEvent.keyDown(list(), { key: "End" });
        expect(selected()).toBe("May");
        fireEvent.keyDown(list(), { key: "Home" });
        expect(selected()).toBe("January");
    });

    test("stops at the ends unless loop is set", () => {
        const first = render(<Host initial="1" />);
        fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("January");
        first.unmount();
        render(
            <Host
                initial="1"
                loop
            />,
        );
        fireEvent.keyDown(list(), { key: "ArrowUp" });
        expect(selected()).toBe("May");
    });

    test("PageDown moves by pageSize", () => {
        render(
            <Host
                initial="1"
                pageSize={2}
            />,
        );
        fireEvent.keyDown(list(), { key: "PageDown" });
        expect(selected()).toBe("March");
    });

    test("type-ahead selects the option starting with the typed letter", () => {
        render(<Host initial="1" />);
        fireEvent.keyDown(list(), { key: "m" });
        expect(selected()).toBe("March");
    });

    test("prevents the page scroll for the keys it handles", () => {
        render(<Host />);
        expect(fireEvent.keyDown(list(), { key: "ArrowDown" })).toBe(false);
    });

    test("clicking an enabled option selects it and a disabled one does nothing", () => {
        const onChange = vi.fn();
        render(<Host onChange={onChange} />);
        fireEvent.click(screen.getByText("May"));
        expect(selected()).toBe("May");
        fireEvent.click(screen.getByText("April"));
        expect(selected()).toBe("May");
        expect(onChange).toHaveBeenCalledTimes(1);
    });

    test("selecting the value already held is a no-op (no onChange)", () => {
        const onChange = vi.fn();
        render(
            <Host
                initial="5"
                onChange={onChange}
            />,
        );
        fireEvent.keyDown(list(), { key: "End" });
        fireEvent.click(screen.getByText("May"));
        expect(onChange).not.toHaveBeenCalled();
    });

    test("marks disabled options with aria-disabled", () => {
        render(<Host />);
        expect(screen.getByText("April").getAttribute("aria-disabled")).toBe("true");
        expect(screen.getByText("March").hasAttribute("aria-disabled")).toBe(false);
    });

    test("when disabled: not focusable, ignores keys and clicks", () => {
        const onChange = vi.fn();
        render(
            <Host
                disabled
                onChange={onChange}
            />,
        );
        expect(list().getAttribute("tabindex")).toBe("-1");
        expect(list().getAttribute("aria-disabled")).toBe("true");
        fireEvent.keyDown(list(), { key: "ArrowDown" });
        fireEvent.click(screen.getByText("May"));
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
    });

    test("renders a hidden input only when a name is given, carrying the value", () => {
        const { container, unmount } = render(<Host />);
        expect(container.querySelector("input")).toBeNull();
        unmount();
        const named = render(<Host name="month" />);
        const input = named.container.querySelector("input[type=hidden]") as HTMLInputElement;
        expect(input.name).toBe("month");
        expect(input.value).toBe("2");
    });

    test("a disabled picker's hidden input is disabled, so it is not submitted", () => {
        const { container } = render(
            <form>
                <Host
                    name="month"
                    disabled
                />
            </form>,
        );
        const form = container.querySelector("form")!;
        expect((form.querySelector("input[type=hidden]") as HTMLInputElement).disabled).toBe(true);
        expect(new FormData(form).has("month")).toBe(false);
    });

    test("passes form to the hidden input", () => {
        const { container } = render(
            <Host
                name="month"
                form="elsewhere"
            />,
        );
        expect(container.querySelector("input[type=hidden]")!.getAttribute("form")).toBe(
            "elsewhere",
        );
    });

    test("a repeated click wins over reset while a disabled click leaves the reset intact", async () => {
        const { container } = render(
            <form>
                <Host name="month" />
            </form>,
        );
        const form = container.querySelector("form")!;
        fireEvent.keyDown(list(), { key: "End" });
        for (const [label, expected] of [
            ["May", "May"],
            ["April", "February"],
        ]) {
            await act(async () => {
                form.reset();
                fireEvent.click(
                    Array.from(list().querySelectorAll('[role="option"]')).find(
                        (o) => o.textContent === label,
                    )!,
                );
                await new Promise((resolve) => setTimeout(resolve, 5));
            });
            expect(selected()).toBe(expected);
        }
    });

    test("an arrow after reset moves from the initial value and survives deferred restoration", async () => {
        const onChange = vi.fn();
        const { container } = render(
            <form>
                <Host
                    name="month"
                    onChange={onChange}
                />
            </form>,
        );
        fireEvent.keyDown(list(), { key: "Home" });
        await act(async () => {
            container.querySelector("form")!.reset();
            fireEvent.keyDown(list(), { key: "ArrowDown" });
            await new Promise((resolve) => setTimeout(resolve, 5));
        });
        expect(selected()).toBe("March");
    });

    test("form reset puts the picker back to its first value and reports it", async () => {
        const onChange = vi.fn();
        const { container } = render(
            <form>
                <Host
                    name="month"
                    onChange={onChange}
                />
            </form>,
        );
        fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("March");
        await act(async () => {
            container.querySelector("form")!.reset();
            await new Promise((resolve) => setTimeout(resolve, 5));
        });
        expect(selected()).toBe("February");
        expect((container.querySelector("input[type=hidden]") as HTMLInputElement).value).toBe("2");
        expect(onChange).toHaveBeenLastCalledWith("2");
    });

    test("horizontal: aria-orientation, ArrowRight and ArrowLeft move, ArrowDown does not", () => {
        render(<Host orientation="horizontal" />);
        expect(list().getAttribute("aria-orientation")).toBe("horizontal");
        fireEvent.keyDown(list(), { key: "ArrowRight" });
        expect(selected()).toBe("March");
        fireEvent.keyDown(list(), { key: "ArrowLeft" });
        expect(selected()).toBe("February");
        fireEvent.keyDown(list(), { key: "ArrowDown" });
        expect(selected()).toBe("February");
    });

    test("horizontal, right-to-left: the arrows swap", () => {
        render(
            <div dir="rtl">
                <Host orientation="horizontal" />
            </div>,
        );
        fireEvent.keyDown(list(), { key: "ArrowLeft" });
        expect(selected()).toBe("March");
        fireEvent.keyDown(list(), { key: "ArrowRight" });
        expect(selected()).toBe("February");
    });

    // jsdom lays nothing out, so each option's box is set by hand: 40px rows, the list's middle at 100.
    function layOut(scrolledBy: number) {
        list().getBoundingClientRect = () =>
            ({ top: 0, height: 200, left: 0, width: 100 }) as DOMRect;
        screen.getAllByRole("option").forEach((option, index) => {
            option.getBoundingClientRect = () =>
                ({ top: index * 40 - scrolledBy, height: 40, left: 0, width: 100 }) as DOMRect;
        });
    }

    test("a suspended render cannot disable scrolling on the still-visible picker", async () => {
        const pending = new Promise<void>(() => {});
        const suspend = vi.fn();
        function Pending(): never {
            suspend();
            throw pending;
        }
        const changed = vi.fn();
        const view = (disabled: boolean) => (
            <Suspense fallback={null}>
                <Host
                    disabled={disabled}
                    onChange={changed}
                />
                {disabled && <Pending />}
            </Suspense>
        );
        const { rerender } = render(view(false));
        await act(async () => {
            startTransition(() => rerender(view(true)));
        });
        expect(suspend).toHaveBeenCalled();
        expect(list().hasAttribute("aria-disabled")).toBe(false);
        layOut(0);
        fireEvent.wheel(list());
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 200));
        });
        expect(changed).toHaveBeenCalledWith("3");
    });

    test("scrolling chooses the option the wheel settles on, once", async () => {
        const onChange = vi.fn();
        render(<Host onChange={onChange} />);
        layOut(0); // the middles are 20, 60, 100, 140, 180: March is at the list's middle
        fireEvent.wheel(list());
        fireEvent.scroll(list());
        fireEvent(list(), new Event("scrollend"));
        // Once the wheel has been quiet, not at scrollend itself (Firefox fires it per notch, tasks.md P96-T56).
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 200));
        });
        expect(selected()).toBe("March");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange).toHaveBeenCalledWith("3");
    });

    test("a scroll with no gesture before it chooses nothing", () => {
        const onChange = vi.fn();
        render(<Host onChange={onChange} />);
        layOut(0);
        fireEvent.scroll(list());
        fireEvent(list(), new Event("scrollend"));
        expect(selected()).toBe("February");
        expect(onChange).not.toHaveBeenCalled();
    });

    test("scrolling skips a disabled option, and settles without scrollend too", async () => {
        render(<Host />);
        layOut(30); // the middles are -10, 30, 70, 110, 150: April (disabled) is nearest, then March
        fireEvent.wheel(list());
        fireEvent.scroll(list());
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 200));
        });
        expect(selected()).toBe("March");
    });

    test("a disabled picker ignores scrolling", () => {
        render(<Host disabled />);
        layOut(0);
        fireEvent.wheel(list());
        fireEvent(list(), new Event("scrollend"));
        expect(selected()).toBe("February");
    });

    test("passes rest props to the root", () => {
        const { container } = render(
            <Host
                data-testid="wp"
                id="x"
            />,
        );
        const root = container.querySelector("div.wheel-picker")!;
        expect(root.getAttribute("data-testid")).toBe("wp");
        expect(root.id).toBe("x");
    });
});
