import { waitFor, fireEvent, render, screen } from "@solidjs/testing-library";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./AngleSliderRangeInput";

describe("AngleSliderRangeInput", () => {
    test("renders as a slider", () => {
        render(() => <Subject label="Rotation" />);

        const slider: HTMLElement = screen.getByRole("slider", { name: "Rotation" });
        expect(slider).toBeTruthy();
    });

    test("defaults to value 0 with range 0-360", () => {
        render(() => <Subject label="Angle" />);

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.value).toBe("0");
        expect(slider.getAttribute("min")).toBe("0");
        expect(slider.getAttribute("max")).toBe("360");
    });

    test("accepts custom value", () => {
        render(() => (
            <Subject
                label="Angle"
                value={90}
            />
        ));

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.value).toBe("90");
    });

    test("accepts custom min, max, and step", () => {
        render(() => (
            <Subject
                label="Angle"
                min={0}
                max={180}
                step={15}
            />
        ));

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.getAttribute("min")).toBe("0");
        expect(slider.getAttribute("max")).toBe("180");
        expect(slider.getAttribute("step")).toBe("15");
    });

    test("has correct ARIA value attributes", () => {
        render(() => (
            <Subject
                label="Direction"
                value={45}
                min={0}
                max={360}
            />
        ));

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("360");
        expect(slider.getAttribute("aria-valuenow")).toBe("45");
        expect(slider.getAttribute("aria-valuetext")).toBe("45°");
    });

    test("supports custom valueTextSuffix", () => {
        render(() => (
            <Subject
                label="Rotation"
                value={180}
                valueTextSuffix=" degrees"
            />
        ));

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuetext")).toBe("180 degrees");
    });

    test("applies aria-label from label prop", () => {
        render(() => <Subject label="Rotation angle" />);

        const slider: HTMLElement = screen.getByRole("slider", { name: "Rotation angle" });
        expect(slider).toBeTruthy();
    });

    test("can be disabled", () => {
        render(() => (
            <Subject
                label="Angle"
                disabled
            />
        ));

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.disabled).toBe(true);
    });

    test("applies name and id attributes", () => {
        render(() => (
            <Subject
                label="Angle"
                name="rotation"
                id="angle-input"
            />
        ));

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("name")).toBe("rotation");
        expect(slider.getAttribute("id")).toBe("angle-input");
    });

    test("passes through additional HTML attributes", () => {
        render(() => (
            <Subject
                label="Angle"
                data-testid="custom-slider"
            />
        ));

        const slider: HTMLElement = screen.getByTestId("custom-slider");
        expect(slider).toBeTruthy();
    });

    test("is focusable via keyboard", async () => {
        const user: UserEvent = userEvent.setup();
        render(() => <Subject label="Angle" />);

        const slider: HTMLElement = screen.getByRole("slider");
        await user.tab();
        expect(document.activeElement).toBe(slider);
    });
});

test("keeps submitted and spoken angles together through edits and an external reset", async () => {
    const onChange = vi.fn();
    render(() => (
        <>
            <form id="rotation" />
            <fieldset>
                <Subject
                    label="Rotation"
                    form="rotation"
                    name="angle"
                    value={187.5}
                    step={15}
                    valueTextSuffix=" degrees"
                    onChange={onChange}
                />
            </fieldset>
        </>
    ));
    const field = screen.getByRole("slider") as HTMLInputElement;
    const read = () => [
        new FormData(field.form!).get("angle"),
        field.getAttribute("aria-valuenow"),
        field.getAttribute("aria-valuetext"),
    ];
    expect(read()).toEqual(["195", "195", "195 degrees"]);
    fireEvent.input(field, { target: { value: "225" } });
    await waitFor(() => expect(read()).toEqual(["225", "225", "225 degrees"]));
    field.form!.reset();
    fireEvent.input(field, { target: { value: "240" } });
    await waitFor(() => expect(read()).toEqual(["240", "240", "240 degrees"]));
    field.form!.reset();
    await waitFor(() => expect(read()).toEqual(["195", "195", "195 degrees"]));
    field.closest("fieldset")!.disabled = true;
    fireEvent.input(field, { target: { value: "60" } });
    expect(onChange.mock.calls).toEqual([[225], [240]]);
});

test("a negative minimum preserves angles just below a decimal midpoint", () => {
    render(() => (
        <Subject
            label="Rotation"
            min={-90}
            step={0.1}
            value={0.14999999999999997}
        />
    ));
    const field = screen.getByRole("slider") as HTMLInputElement;
    expect(field.value).toBe("0.1");
    expect(field.getAttribute("aria-valuenow")).toBe("0.1");
    expect(field.getAttribute("aria-valuetext")).toBe("0.1°");
});
