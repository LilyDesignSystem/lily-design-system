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
        expect(emitted()["update:modelValue"]).toHaveLength(1);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(field.value).toBe("20");
    } finally {
        unmount();
        form.remove();
    }
});
