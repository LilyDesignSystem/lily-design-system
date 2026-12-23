import { fireEvent, render, within } from "@testing-library/svelte";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import PinInputDiv from "./PinInputDiv/PinInputDiv.svelte";
import DateField from "./DateField/DateField.svelte";
import QuantityInputDiv from "./QuantityInputDiv/QuantityInputDiv.svelte";

let form: HTMLFormElement;
beforeEach(() => {
    vi.useFakeTimers();
    form = document.createElement("form");
    document.body.append(form);
});
afterEach(() => {
    vi.useRealTimers();
    form.remove();
});

async function edit(field: HTMLInputElement, text: string) {
    field.value = text;
    await fireEvent.input(field);
}

test("reset restores untouched date parts and keeps a new edit even if a later reset is canceled", async () => {
    render(DateField, {
        target: form,
        props: {
            label: "Date",
            name: "date",
            value: "2024-05-16",
            dayLabel: "Day",
            monthLabel: "Month",
            yearLabel: "Year",
        },
    });
    const view = within(form);
    await edit(view.getByLabelText("Year") as HTMLInputElement, "2025");
    form.reset();
    await edit(view.getByLabelText("Month") as HTMLInputElement, "10");
    form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(Object.fromEntries(new FormData(form))).toEqual({
        "date-year": "2024",
        "date-month": "10",
        "date-day": "16",
    });
});

test("a change of unit immediately after reset keeps the new unit and restores the number", async () => {
    render(QuantityInputDiv, {
        target: form,
        props: {
            label: "Length",
            name: "length",
            unitLabel: "Unit",
            magnitudeLabel: "Amount",
            units: [
                { value: "m", label: "Metres", step: 1 },
                { value: "cm", label: "Centimetres", step: 5 },
            ],
            magnitude: "3",
            unit: "m",
        },
    });
    const number = form.querySelector("input")!;
    const select = form.querySelector("select")!;
    await edit(number, "20");
    form.reset();
    select.value = "cm";
    await fireEvent.change(select);
    await vi.runOnlyPendingTimersAsync();
    expect(Object.fromEntries(new FormData(form))).toEqual({
        "length-magnitude": "3",
        "length-unit": "cm",
    });
    expect(number.step).toBe("5");
});

test("a new PIN entered by autofill immediately after reset survives the queued restore", async () => {
    render(PinInputDiv, { target: form, props: { label: "PIN", length: 4, value: "1234" } });
    const fields = form.querySelectorAll("input");
    await edit(fields[0], "9");
    form.reset();
    await edit(fields[1], "78");
    await vi.runOnlyPendingTimersAsync();
    expect(Array.from(fields, (f) => f.value)).toEqual(["1", "7", "8", "4"]);
    form.reset();
    await vi.runOnlyPendingTimersAsync();
    expect(Array.from(fields, (f) => f.value)).toEqual(["1", "2", "3", "4"]);
});

test("clearing one PIN box after reset leaves the other digits in their original positions", async () => {
    render(PinInputDiv, { target: form, props: { label: "PIN", length: 3, value: "123" } });
    const fields = form.querySelectorAll("input");
    form.reset();
    await fireEvent.keyDown(fields[1], { key: "Backspace" });
    await vi.runOnlyPendingTimersAsync();
    expect(Array.from(fields, (f) => f.value)).toEqual(["1", "", "3"]);
});
