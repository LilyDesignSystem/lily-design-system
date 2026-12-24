import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/RangeInput.vue";

describe("RangeInput", () => {
    test("renders a range input", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByLabelText("Volume")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(Subject, { props: { label: "V", min: 10, max: 200 } });
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("200");
    });

    test("sets step", () => {
        render(Subject, { props: { label: "V", step: 5 } });
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "V", disabled: true } });
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "V", "data-testid": "ri" } });
        expect(screen.getByTestId("ri")).toBeTruthy();
    });
});

test("emits numbers and resets to the position on the current scale", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "range-owner";
    try {
        const { emitted, rerender } = render(Subject, {
            props: {
                label: "Speed",
                modelValue: 150,
                name: "speed",
                min: 100,
                max: 200,
                form: form.id,
            },
        });
        const field = screen.getByRole("slider") as HTMLInputElement;
        const read = () => new FormData(form).get("speed");
        expect(read()).toBe("150");
        await fireEvent.update(field, "175");
        expect(emitted()["update:modelValue"]).toEqual([[175]]);
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toBe("175");
        form.reset();
        await fireEvent.update(field, "185");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toBe("185");
        await rerender({ min: 160 });
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toBe("160");
        expect(emitted()["update:modelValue"]).toEqual([[175], [185], [160]]);
    } finally {
        form.remove();
    }
});

test("normalizes reversed and invalid limits without publishing disabled input", async () => {
    const { emitted, rerender } = render(Subject, { props: { label: "Speed", min: 120, max: 50 } });
    const field = screen.getByRole("slider") as HTMLInputElement;
    expect([field.min, field.max, field.value]).toEqual(["120", "120", "120"]);
    await rerender({ min: NaN, max: Infinity, modelValue: NaN, disabled: true });
    expect([field.min, field.max, field.value]).toEqual(["0", "100", "50"]);
    await fireEvent.update(field, "70");
    expect(emitted()["update:modelValue"]).toBeUndefined();
});

test("a reset before the pending model update wins unless cancelled", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const { emitted } = render(Subject, {
            container: form,
            props: { label: "Speed", modelValue: 35 },
        });
        const field = screen.getByRole("slider") as HTMLInputElement;
        const moveAndReset = async (value: string) => {
            field.value = value;
            field.dispatchEvent(new Event("input", { bubbles: true }));
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
        };
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        await moveAndReset("65");
        expect(field.value).toBe("65");
        await moveAndReset("85");
        expect(field.value).toBe("35");
        expect(emitted()["update:modelValue"]).toEqual([[65], [85], [35]]);
    } finally {
        form.remove();
    }
});
