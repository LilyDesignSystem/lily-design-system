import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import DateField from "./DateField";
import TimePickerInput from "./TimePickerInput";

const labels = { label: "Start date", dayLabel: "Day", monthLabel: "Month", yearLabel: "Year" };
const values = () =>
    (screen.getAllByRole("textbox") as HTMLInputElement[]).map((input) => input.value);
test("a separate form owns each date part in display order", () => {
    render(
        <>
            <form
                id="travel"
                aria-label="Trip"
            />
            <DateField
                {...labels}
                name="start"
                form="travel"
                order="dmy"
                value="2026-09-18"
            />
        </>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    expect(Array.from(new FormData(form))).toEqual([
        ["start-day", "18"],
        ["start-month", "09"],
        ["start-year", "2026"],
    ]);
});
test("cancelling reset keeps a partial date and a later reset restores all parts silently", async () => {
    const onChange = vi.fn();
    render(
        <form aria-label="Trip">
            <DateField
                {...labels}
                value="2025-09-13"
                onChange={onChange}
            />
        </form>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    fireEvent.change(screen.getByLabelText("Year"), { target: { value: "" } });
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    await Promise.resolve();
    expect(values()).toEqual(["", "09", "13"]);
    form.reset();
    await waitFor(() => expect(values()).toEqual(["2025", "09", "13"]));
    expect(onChange).toHaveBeenCalledExactlyOnceWith("");
});
test("changing precision discards parts from the previous date format", () => {
    const { rerender } = render(
        <DateField
            {...labels}
            value="2026-09-18"
        />,
    );
    rerender(
        <DateField
            {...labels}
            value="2026-09-18"
            precision="month"
        />,
    );
    expect(values()).toEqual(["", ""]);
    rerender(
        <DateField
            {...labels}
            value="2026-12"
            order="mdy"
            precision="month"
        />,
    );
    expect(values()).toEqual(["12", "2026"]);
});
test("an uncontrolled time picker submits edits and resets to its default", () => {
    render(
        <form aria-label="Trip">
            <TimePickerInput
                label="Arrival"
                name="time"
                defaultValue="12:30"
            />
        </form>,
    );
    const input = screen.getByLabelText("Arrival") as HTMLInputElement;
    expect(input.value).toBe("12:30");
    fireEvent.change(input, { target: { value: "14:00" } });
    expect(new FormData(input.form!).get("time")).toBe("14:00");
    input.form!.reset();
    expect(input.value).toBe("12:30");
});
