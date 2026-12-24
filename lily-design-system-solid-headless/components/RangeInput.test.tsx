import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, test, vi } from "vitest";

import Subject from "./RangeInput";

describe("RangeInput", () => {
    test("renders a range input", () => {
        render(() => <Subject label="Volume" />);
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Volume" />);
        expect(screen.getByLabelText("Volume")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(() => (
            <Subject
                label="V"
                min={10}
                max={200}
            />
        ));
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("200");
    });

    test("sets step", () => {
        render(() => (
            <Subject
                label="V"
                step={5}
            />
        ));
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(() => (
            <Subject
                label="V"
                disabled
            />
        ));
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="V"
                data-testid="ri"
            />
        ));
        expect(screen.getByTestId("ri")).toBeTruthy();
    });
});

test("submits high values to the external form and ignores edits inside a disabled fieldset", () => {
    const onChange = vi.fn();
    render(() => (
        <>
            <form id="range-owner" />
            <fieldset disabled>
                <Subject
                    label="Speed"
                    min={100}
                    max={200}
                    value={150}
                    name="speed"
                    form="range-owner"
                    onChange={onChange}
                />
            </fieldset>
        </>
    ));
    const field = screen.getByRole("slider") as HTMLInputElement;
    expect(field.value).toBe("150");
    const entries = () => [...new FormData(field.form!).entries()];
    expect(entries()).toEqual([]);
    fireEvent.input(field, { target: { value: "175" } });
    expect(onChange).not.toHaveBeenCalled();
    field.closest("fieldset")!.disabled = false;
    fireEvent.input(field, { target: { value: "180" } });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(180);
    expect(entries()).toEqual([["speed", "180"]]);
    field.form!.reset();
    expect(entries()).toEqual([["speed", "150"]]);
});

test("normalizes reversed and nonfinite scales", () => {
    render(() => (
        <>
            <Subject
                label="Reversed"
                min={120}
                max={50}
            />
            <Subject
                label="Invalid"
                min={NaN}
                max={Infinity}
                value={NaN}
            />
        </>
    ));
    const fields = screen.getAllByRole("slider") as HTMLInputElement[];
    expect(fields.map((f) => [f.min, f.max, f.value])).toEqual([
        ["120", "120", "120"],
        ["0", "100", "50"],
    ]);
});
