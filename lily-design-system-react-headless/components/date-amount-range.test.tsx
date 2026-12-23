import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import DateTimeNowInput from "./DateTimeNowInput";
import DateRange from "./DateRange";
import RangeFieldset from "./RangeFieldset";
import NumberInput from "./NumberInput";
import CurrencyInput from "./CurrencyInput";

const nowLabels = { label: "Meeting", dateLabel: "Date", timeLabel: "Time", nowLabel: "Now" };
const prices = {
    legend: "Price",
    minimumLabel: "Low",
    maximumLabel: "High",
    minimumName: "low",
    maximumName: "high",
};
const field = (label: string) => screen.getByLabelText(label) as HTMLInputElement;

test("an uncontrolled date range accepts edits and follows its external form", () => {
    const view = (form: string) => (
        <>
            <form id="a" />
            <form id="b" />
            <DateRange
                form={form}
                label="Period"
                startLabel="Start"
                endLabel="End"
            />
        </>
    );
    const { rerender, container } = render(view("a"));
    const [a, b] = container.querySelectorAll("form");
    const start = field("Start"),
        end = field("End");
    fireEvent.change(start, { target: { value: "2026-01-02" } });
    fireEvent.change(end, { target: { value: "2026-01-03" } });
    rerender(view("b"));
    a.reset();
    expect([start.value, end.value]).toEqual(["2026-01-02", "2026-01-03"]);
    expect([start.form, end.form]).toEqual([b, b]);
    b.reset();
    expect([start.value, end.value]).toEqual(["", ""]);
});

test("controlled dates remain under parent control independently of native edits", () => {
    const onStartChange = vi.fn();
    render(
        <DateRange
            label="Period"
            startLabel="Start"
            endLabel="End"
            start="2026-02-01"
            onStartChange={onStartChange}
        />,
    );
    fireEvent.change(field("Start"), { target: { value: "2026-02-03" } });
    expect(onStartChange).toHaveBeenCalledWith("2026-02-03");
    expect(field("Start").value).toBe("2026-02-01");
    fireEvent.change(field("End"), { target: { value: "2026-02-10" } });
    expect(field("End").value).toBe("2026-02-10");
});

test("Now fills uncontrolled fields in local time and supports reset", () => {
    vi.useFakeTimers();
    try {
        vi.setSystemTime(new Date(2026, 0, 9, 0, 5));
        render(
            <form>
                <DateTimeNowInput {...nowLabels} />
            </form>,
        );
        fireEvent.click(screen.getByRole("button"));
        expect(field("Date").value).toBe("2026-01-09");
        expect(field("Time").value).toBe("00:05");
        field("Date").form!.reset();
        expect([field("Date").value, field("Time").value]).toEqual(["", ""]);
    } finally {
        vi.useRealTimers();
    }
});
test("a cancelled Now action cannot overwrite the form", () => {
    const report = vi.fn();
    render(
        <form onClickCapture={(event) => event.preventDefault()}>
            <DateTimeNowInput
                {...nowLabels}
                onDateChange={report}
                onTimeChange={report}
            />
        </form>,
    );
    fireEvent.click(screen.getByRole("button"));
    expect(report).not.toHaveBeenCalled();
});

test("a cleared numeric field is distinct from zero", () => {
    const onChange = vi.fn();
    render(
        <NumberInput
            label="Quantity"
            onChange={onChange}
        />,
    );
    fireEvent.change(field("Quantity"), { target: { value: "0" } });
    fireEvent.change(field("Quantity"), { target: { value: "" } });
    expect(onChange.mock.calls).toEqual([[0], [undefined]]);
});

test("the number field keeps its native type and accessible name under forwarded attributes", () => {
    render(
        <NumberInput
            label="Quantity"
            type="text"
            aria-label=" "
        />,
    );
    expect(screen.getByRole("spinbutton", { name: "Quantity" })).toBeTruthy();
});

test("amount reset clears invalid text and uses the current locale", async () => {
    const view = (locale: string) => (
        <form>
            <CurrencyInput
                label="Total"
                locale={locale}
                currencyCode="EUR"
                value={7.25}
            />
        </form>
    );
    const { rerender } = render(view("en-GB"));
    const total = field("Total");
    fireEvent.change(total, { target: { value: "abc" } });
    rerender(view("de-DE"));
    expect(total.value).toBe("abc");
    expect(total.hasAttribute("data-amount-invalid")).toBe(true);
    await act(async () => {
        total.form!.reset();
        await new Promise((r) => setTimeout(r, 0));
    });
    expect(total.value).toBe("7,25");
    expect(total.hasAttribute("data-amount-invalid")).toBe(false);
});

test("valid amounts follow a locale change while preserving a partial draft in the same locale", () => {
    const view = (locale: string) => (
        <CurrencyInput
            label="Total"
            locale={locale}
            currencyCode="EUR"
            value={7.25}
        />
    );
    const { rerender } = render(view("en-GB"));
    const total = field("Total");
    fireEvent.change(total, { target: { value: "8.50" } });
    rerender(view("en-GB"));
    expect(total.value).toBe("8.50");
    rerender(view("de-DE"));
    expect(total.value).toBe("8,5");
});

test("range thumbs submit and reset through their external form", () => {
    const { container } = render(
        <>
            <form id="order" />
            <RangeFieldset
                {...prices}
                form="order"
                minimum={20}
                maximum={70}
            />
        </>,
    );
    const form = container.querySelector("form")!;
    fireEvent.input(field("Low"), { target: { value: "35" } });
    expect(Object.fromEntries(new FormData(form))).toEqual({ low: "35", high: "70" });
    form.reset();
    expect(field("Low").value).toBe("20");
});

test("range thumbs cannot cross after a prop change and reset to their initial values", () => {
    const view = (minimum: number, maximum: number) => (
        <form>
            <RangeFieldset
                {...prices}
                minimum={minimum}
                maximum={maximum}
            />
        </form>
    );
    const { rerender } = render(view(15, 80));
    rerender(view(70, 50));
    expect([field("Low").value, field("High").value]).toEqual(["50", "50"]);
    field("Low").form!.reset();
    expect([field("Low").value, field("High").value]).toEqual(["15", "80"]);
});
test("a reversed scale collapses to one finite position", () => {
    render(
        <RangeFieldset
            {...prices}
            min={20}
            max={10}
        />,
    );
    for (const input of [field("Low"), field("High")]) {
        expect(input.max).toBe("20");
        expect(input.value).toBe("20");
    }
});
