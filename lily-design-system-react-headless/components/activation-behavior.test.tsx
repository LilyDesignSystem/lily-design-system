import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import SwitchButton from "./SwitchButton";
import TimerButton from "./TimerButton";
import WheelPicker from "./WheelPicker";

test("switch clicks, Space and Enter share the caller's cancellable action", async () => {
    const user = userEvent.setup();
    const click = vi.fn().mockImplementationOnce((event) => event.preventDefault());
    const change = vi.fn();
    render(
        <SwitchButton
            label="Updates"
            onClick={click}
            onChange={change}
        />,
    );
    const control = screen.getByRole("switch");
    control.focus();
    await user.keyboard(" ");
    expect(change).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    await user.click(control);
    expect(click).toHaveBeenCalledTimes(3);
    expect(change.mock.calls).toEqual([[true], [false]]);
});
test("held and composing keys do not toggle a switch", () => {
    const onChange = vi.fn();
    render(
        <SwitchButton
            label="Updates"
            onChange={onChange}
        />,
    );
    const control = screen.getByRole("switch");
    for (const extra of [{ repeat: true }, { isComposing: true }, { keyCode: 229 }])
        fireEvent.keyDown(control, { key: " ", ...extra });
    expect(onChange).not.toHaveBeenCalled();
});
test("an aria-disabled switch cannot toggle or submit", () => {
    const change = vi.fn();
    const { container } = render(
        <form>
            <SwitchButton
                label="Updates"
                name="updates"
                aria-disabled="true"
                checked
                onChange={change}
            />
        </form>,
    );
    expect(new FormData(container.querySelector("form")!).has("updates")).toBe(false);
    fireEvent.click(screen.getByRole("switch"));
    expect(change).not.toHaveBeenCalled();
});
test("a named switch follows a changed form owner on reset", async () => {
    const view = (form: string) => (
        <>
            <form id="old" />
            <form id="new" />
            <SwitchButton
                label="Notify"
                form={form}
                name="notify"
            />
        </>
    );
    const { rerender } = render(view("old"));
    const control = screen.getByRole("switch");
    fireEvent.click(control);
    rerender(view("new"));
    (document.getElementById("old") as HTMLFormElement).reset();
    await Promise.resolve();
    expect(control.getAttribute("aria-checked")).toBe("true");
    (document.getElementById("new") as HTMLFormElement).reset();
    await waitFor(() => expect(control.getAttribute("aria-checked")).toBe("false"));
});
test("a fractional timer uses the latest callback without restarting the deadline", () => {
    vi.useFakeTimers();
    try {
        const first = vi.fn(),
            second = vi.fn();
        const view = (fn: () => void) => (
            <TimerButton
                label="Next"
                duration={1.25}
                onClick={fn}
            >
                Next
            </TimerButton>
        );
        const { rerender } = render(view(first));
        const button = screen.getByRole("button");
        expect(button.getAttribute("data-remaining-seconds")).toBe("2");
        act(() => {
            vi.advanceTimersByTime(250);
        });
        rerender(view(second));
        expect(button.getAttribute("data-remaining-seconds")).toBe("1");
        act(() => {
            vi.advanceTimersByTime(1000);
        });
        fireEvent.click(button);
        expect(first).not.toHaveBeenCalled();
        expect(second).toHaveBeenCalledTimes(1);
    } finally {
        vi.useRealTimers();
    }
});
test("an aria-disabled timer cannot activate by click or expiry", () => {
    vi.useFakeTimers();
    try {
        const onClick = vi.fn();
        render(
            <TimerButton
                aria-disabled="true"
                label="Next"
                duration={1}
                onClick={onClick}
            >
                Next
            </TimerButton>,
        );
        fireEvent.click(screen.getByRole("button"));
        act(() => {
            vi.advanceTimersByTime(1500);
        });
        expect(onClick).not.toHaveBeenCalled();
    } finally {
        vi.useRealTimers();
    }
});
test("a wheel picker leaves navigation keys to an active text composition", () => {
    const onChange = vi.fn();
    render(
        <WheelPicker
            label="Day"
            options={[
                { value: "1", label: "Monday" },
                { value: "2", label: "Tuesday" },
            ]}
            value="1"
            onChange={onChange}
        />,
    );
    const list = screen.getByRole("listbox");
    fireEvent.keyDown(list, { key: "ArrowDown", isComposing: true });
    fireEvent.keyDown(list, { key: "ArrowDown", keyCode: 229 });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.keyDown(list, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledExactlyOnceWith("2");
});
