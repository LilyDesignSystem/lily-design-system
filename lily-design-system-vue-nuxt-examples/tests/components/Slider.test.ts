import { render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";

import Subject from "../../components/Slider.vue";

describe("Slider", () => {
    test("renders a range input (slider role)", () => {
        render(Subject, { props: { label: "Volume" } });
        expect(screen.getByRole("slider")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Brightness" } });
        expect(screen.getByLabelText("Brightness")).toBeTruthy();
    });

    test("sets min and max", () => {
        render(Subject, { props: { label: "S", min: 10, max: 200 } });
        const input = screen.getByRole("slider") as HTMLInputElement;
        expect(input.min).toBe("10");
        expect(input.max).toBe("200");
    });

    test("sets step", () => {
        render(Subject, { props: { label: "S", step: 5 } });
        expect((screen.getByRole("slider") as HTMLInputElement).step).toBe("5");
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "S", disabled: true } });
        expect((screen.getByRole("slider") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "S", "data-testid": "sl" } });
        expect(screen.getByTestId("sl")).toBeTruthy();
    });

    test("passes aria-valuetext through to the range input", () => {
        render(Subject, { props: { label: "S", "aria-valuetext": "20 percent" } });
        expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toBe("20 percent");
    });
});

test("a new slider edit survives a pending external form reset", async () => {
    const form = document.createElement("form");
    form.id = "sound";
    document.body.append(form);
    const { emitted, unmount } = render(Subject, {
        props: { label: "Volume", modelValue: 20 },
        attrs: { form: "sound" },
    });
    const field = screen.getByRole("slider") as HTMLInputElement;
    try {
        expect(field.form).toBe(form);
        form.reset();
        field.value = "75";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("75");
        expect(emitted()["update:modelValue"]).toEqual([[75]]);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("20");
    } finally {
        unmount();
        form.remove();
    }
});

test("a reset queued behind a fractional edit uses the original value on the new scale", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    try {
        const { emitted, rerender } = render(Subject, {
            container: form,
            props: {
                label: "Speed",
                name: "speed",
                min: 100,
                max: 200,
                step: 0.25,
                modelValue: 150.25,
            },
        });
        const field = screen.getByRole("slider") as HTMLInputElement;
        expect(field.valueAsNumber).toBe(150.25);
        await rerender({ min: 160 });
        field.value = "175.5";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(new FormData(form).get("speed")).toBe("160");
        await rerender({ disabled: true });
        field.value = "190";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        expect(emitted()["update:modelValue"]).toEqual([[175.5], [160]]);
    } finally {
        form.remove();
    }
});
