import { useLayoutEffect } from "react";
import { render, fireEvent, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Field from "./Field";
import QuantityInputDiv from "./QuantityInputDiv";
import MeasurementInstanceInput from "./MeasurementInstanceInput";
import MeasurementSystemInput from "./MeasurementSystemInput";
import MeasurementUnitInput from "./MeasurementUnitInput";
import IbanInput from "./IbanInput";
import PostalCodeInput from "./PostalCodeInput";

for (const [name, Input] of Object.entries({
    MeasurementInstanceInput,
    MeasurementSystemInput,
    MeasurementUnitInput,
    IbanInput,
    PostalCodeInput,
})) {
    test(name + " accepts text and ignores a blank name from shared attributes", () => {
        render(
            <Input
                label="Value"
                type="number"
                aria-label=" "
                defaultValue="01-A"
            />,
        );
        const field = screen.getByRole("textbox", { name: "Value" }) as HTMLInputElement;
        expect(field.value).toBe("01-A");
    });
}
for (const [name, Input] of Object.entries({
    MeasurementInstanceInput,
    MeasurementUnitInput,
    MeasurementSystemInput,
})) {
    test(name + " keeps edits through a render and restores its initial text on reset", () => {
        const view = (label: string) => (
            <form>
                <Input
                    name="entry"
                    label={label}
                    defaultValue="m"
                />
            </form>
        );
        const { rerender } = render(view("Unit"));
        const field = screen.getByRole("textbox") as HTMLInputElement;
        fireEvent.change(field, { target: { value: "cm" } });
        rerender(view("Revised unit"));
        expect(new FormData(field.form!).get("entry")).toBe("cm");
        field.form!.reset();
        expect(field.value).toBe("m");
    });
}

const units = [
    { label: "Centimetres", value: "cm", max: 200 },
    { label: "Metres", value: "m", max: 2 },
];
const props = {
    label: "Length",
    magnitudeLabel: "Amount",
    unitLabel: "Unit",
    magnitude: "1",
    unit: "m",
    name: "length",
    units,
};

test("an external form resets both parts without firing either change callback", async () => {
    const onMagnitudeChange = vi.fn(),
        onUnitChange = vi.fn();
    render(
        <>
            <form
                aria-label="Order"
                id="order"
            />
            <QuantityInputDiv
                {...props}
                form="order"
                onMagnitudeChange={onMagnitudeChange}
                onUnitChange={onUnitChange}
            />
        </>,
    );
    const form = screen.getByRole("form") as HTMLFormElement;
    const amount = screen.getByRole("spinbutton") as HTMLInputElement;
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "cm" } });
    fireEvent.change(amount, { target: { value: "35" } });
    const data = () => Object.fromEntries(new FormData(form));
    form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
    form.reset();
    await Promise.resolve();
    expect(data()).toEqual({ "length-unit": "cm", "length-magnitude": "35" });
    form.reset();
    await waitFor(() => expect(data()).toEqual({ "length-unit": "m", "length-magnitude": "1" }));
    expect(amount.max).toBe("2");
    expect(onMagnitudeChange).toHaveBeenCalledExactlyOnceWith("35");
    expect(onUnitChange).toHaveBeenCalledExactlyOnceWith("cm");
});
test("a single remaining unit supplies the limits and hidden form value after reset", async () => {
    const view = (options: typeof units) => (
        <>
            <form
                id="order"
                aria-label="Order"
            />
            <QuantityInputDiv
                {...props}
                form="order"
                units={options}
            />
        </>
    );
    const { rerender } = render(view(units));
    const amount = screen.getByRole("spinbutton") as HTMLInputElement;
    fireEvent.change(amount, { target: { value: "2" } });
    rerender(view([units[0]]));
    const form = screen.getByRole("form") as HTMLFormElement;
    form.reset();
    await waitFor(() => expect(amount.value).toBe("1"));
    expect(amount.max).toBe("200");
    expect(new FormData(form).get("length-unit")).toBe("cm");
    expect(document.getElementById(amount.getAttribute("aria-describedby")!)?.textContent).toBe(
        "Centimetres",
    );
});
test("field descriptions and errors are linked before the parent reads the layout", () => {
    const observed = vi.fn();
    function Parent() {
        useLayoutEffect(() => {
            const field = screen.getByRole("textbox");
            observed(field.getAttribute("aria-describedby"), field.getAttribute("aria-invalid"));
        }, []);
        return (
            <Field
                label="Name"
                inputId="name"
                description="As printed"
                error="Required"
            >
                <input id="name" />
            </Field>
        );
    }
    render(<Parent />);
    expect(observed).toHaveBeenCalledWith("name-desc name-error", "true");
});
