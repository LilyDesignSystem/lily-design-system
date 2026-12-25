import { fireEvent, render, screen } from "@testing-library/vue";
import { userEvent, type UserEvent } from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/AngleSliderRangeInput.vue";

describe("AngleSliderRangeInput", () => {
    test("renders as a slider", () => {
        render(Subject, {
            props: {
                label: "Rotation",
            },
        });

        const slider: HTMLElement = screen.getByRole("slider", { name: "Rotation" });
        expect(slider).toBeTruthy();
    });

    test("defaults to value 0 with range 0-360", () => {
        render(Subject, {
            props: {
                label: "Angle",
            },
        });

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.value).toBe("0");
        expect(slider.getAttribute("min")).toBe("0");
        expect(slider.getAttribute("max")).toBe("360");
    });

    test("accepts custom value", () => {
        render(Subject, {
            props: {
                label: "Angle",
                modelValue: 90,
            },
        });

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.value).toBe("90");
    });

    test("accepts custom min, max, and step", () => {
        render(Subject, {
            props: {
                label: "Angle",
                min: 0,
                max: 180,
                step: 15,
            },
        });

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.getAttribute("min")).toBe("0");
        expect(slider.getAttribute("max")).toBe("180");
        expect(slider.getAttribute("step")).toBe("15");
    });

    test("has correct ARIA value attributes", () => {
        render(Subject, {
            props: {
                label: "Direction",
                modelValue: 45,
                min: 0,
                max: 360,
            },
        });

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuemin")).toBe("0");
        expect(slider.getAttribute("aria-valuemax")).toBe("360");
        expect(slider.getAttribute("aria-valuenow")).toBe("45");
        expect(slider.getAttribute("aria-valuetext")).toBe("45°");
    });

    test("supports custom valueTextSuffix", () => {
        render(Subject, {
            props: {
                label: "Rotation",
                modelValue: 180,
                valueTextSuffix: " degrees",
            },
        });

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("aria-valuetext")).toBe("180 degrees");
    });

    test("applies aria-label from label prop", () => {
        render(Subject, {
            props: {
                label: "Rotation angle",
            },
        });

        const slider: HTMLElement = screen.getByRole("slider", { name: "Rotation angle" });
        expect(slider).toBeTruthy();
    });

    test("can be disabled", () => {
        render(Subject, {
            props: {
                label: "Angle",
                disabled: true,
            },
        });

        const slider: HTMLInputElement = screen.getByRole("slider") as HTMLInputElement;
        expect(slider.disabled).toBe(true);
    });

    test("applies name and id attributes", () => {
        render(Subject, {
            props: {
                label: "Angle",
                name: "rotation",
                id: "angle-input",
            },
        });

        const slider: HTMLElement = screen.getByRole("slider");
        expect(slider.getAttribute("name")).toBe("rotation");
        expect(slider.getAttribute("id")).toBe("angle-input");
    });

    test("passes through additional HTML attributes", () => {
        render(Subject, {
            props: {
                label: "Angle",
                "data-testid": "custom-slider",
            },
        });

        const slider: HTMLElement = screen.getByTestId("custom-slider");
        expect(slider).toBeTruthy();
    });

    test("is focusable via keyboard", async () => {
        const user: UserEvent = userEvent.setup();
        render(Subject, {
            props: {
                label: "Angle",
            },
        });

        const slider: HTMLElement = screen.getByRole("slider");
        await user.tab();
        expect(document.activeElement).toBe(slider);
    });
});

test("announces numeric edits and restores the original step on the current scale", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "rotation";
    try {
        const { rerender, emitted } = render(Subject, {
            props: { label: "Rotation", name: "angle", form: form.id, modelValue: 187.5, step: 15 },
        });
        const field = screen.getByRole("slider") as HTMLInputElement;
        const read = () => [
            new FormData(form).get("angle"),
            field.getAttribute("aria-valuenow"),
            field.getAttribute("aria-valuetext"),
        ];
        expect(read()).toEqual(["195", "195", "195°"]);
        await fireEvent.update(field, "225");
        expect(emitted()["update:modelValue"]).toEqual([[225]]);
        expect(read()).toEqual(["225", "225", "225°"]);
        form.reset();
        await fireEvent.update(field, "240");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toEqual(["240", "240", "240°"]);
        await rerender({ min: 210, valueTextSuffix: " degrees" });
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toEqual(["210", "210", "210 degrees"]);
        await rerender({ disabled: true });
        await fireEvent.update(field, "300");
        expect(emitted()["update:modelValue"]).toEqual([[225], [240], [210]]);
    } finally {
        form.remove();
    }
});

test("a negative minimum preserves angles just below a decimal midpoint", () => {
    render(Subject, {
        props: { label: "Rotation", min: -90, step: 0.1, modelValue: 0.14999999999999997 },
    });
    const field = screen.getByRole("slider") as HTMLInputElement;
    expect(field.value).toBe("0.1");
    expect(field.getAttribute("aria-valuenow")).toBe("0.1");
    expect(field.getAttribute("aria-valuetext")).toBe("0.1°");
});
