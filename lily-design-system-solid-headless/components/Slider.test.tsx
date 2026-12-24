import { fireEvent, render, screen } from "@solidjs/testing-library";
import { describe, expect, test, vi } from "vitest";

import Subject from "./Slider";

describe("Slider", () => {
    test("renders a range input (slider role)", () => {
        render(() => <Subject label="Volume" />);
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(() => <Subject label="Brightness" />);
        expect(screen.getByLabelText("Brightness")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(() => (
            <Subject
                label="S"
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
                label="S"
                step={5}
            />
        ));
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(() => (
            <Subject
                label="S"
                disabled
            />
        ));
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(() => (
            <Subject
                label="S"
                data-testid="sl"
            />
        ));
        expect(screen.getByTestId("sl")).toBeTruthy();
    });

    test("passes aria-valuetext through to the range input", () => {
        render(() => (
            <Subject
                label="S"
                aria-valuetext="20 percent"
            />
        ));
        expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("20 percent");
    });
});

test("keeps high fractional values and ignores changes in a disabled group", () => {
    const onChange = vi.fn();
    render(() => (
        <fieldset disabled>
            <Subject
                label="Speed"
                name="speed"
                min={100}
                max={200}
                step={0.25}
                value={150.25}
                onChange={onChange}
            />
        </fieldset>
    ));
    const field = screen.getByRole("slider") as HTMLInputElement;
    expect(field.valueAsNumber).toBe(150.25);
    fireEvent.input(field, { target: { value: "160.5" } });
    expect(onChange).not.toHaveBeenCalled();
    field.closest("fieldset")!.disabled = false;
    fireEvent.input(field, { target: { value: "175.75" } });
    expect(onChange).toHaveBeenCalledExactlyOnceWith(175.75);
});
