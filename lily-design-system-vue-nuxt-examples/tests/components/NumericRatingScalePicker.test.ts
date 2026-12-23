import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { describe, expect, test } from "vitest";

import Subject from "../../components/NumericRatingScalePicker.vue";

const props = {
    label: "How bad is your pain now?",
    minLabel: "No pain",
    maxLabel: "Worst pain imaginable",
};

describe("NumericRatingScalePicker", () => {
    test("is a fieldset named by its legend, with radios from 0 to 10 and described ends", () => {
        render(Subject, { props });
        expect(screen.getByRole("group", { name: "How bad is your pain now?" }).tagName).toBe(
            "FIELDSET",
        );
        expect(screen.getAllByRole("radio")).toHaveLength(11);
        expect(screen.getByRole("radio", { name: "0", description: "No pain" })).toBeTruthy();
        expect(
            screen.getByRole("radio", { name: "10", description: "Worst pain imaginable" }),
        ).toBeTruthy();
    });

    test("arrow keys move and choose, and v-model follows", async () => {
        const user = userEvent.setup();
        const { emitted } = render(Subject, { props: { ...props, modelValue: "3" } });
        screen.getByRole("radio", { name: "3" }).focus();
        await user.keyboard("{ArrowRight}");
        expect((screen.getByRole("radio", { name: "4" }) as HTMLInputElement).checked).toBe(true);
        expect(emitted()["update:modelValue"]?.at(-1)).toEqual(["4"]);
    });
});

test("an external form restores the starting rating but keeps a newer choice", async () => {
    const form = document.createElement("form");
    form.id = "rating-survey";
    document.body.append(form);
    try {
        const { container } = render(Subject, {
            props: { label: "Rating", modelValue: "4", form: form.id, name: "score" },
        });
        const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
        const choose = (i: number) => radios[i].click();
        const read = () => new FormData(form).getAll("score");
        const settle = async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        };
        expect(read()).toEqual(["4"]);
        choose(7);
        await settle();
        expect(read()).toEqual(["7"]);
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await settle();
        expect(read()).toEqual(["7"]);
        form.reset();
        choose(0);
        await settle();
        expect(read()).toEqual(["0"]);

        form.reset();
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await settle();
        expect(read()).toEqual(["4"]);
    } finally {
        form.remove();
    }
});

test("a single radio is described by both endpoint labels in scale order", () => {
    const { container } = render(Subject, {
        props: { label: "Rating", min: 3, max: 3, minLabel: "Minimum", maxLabel: "Maximum" },
    });
    const radio = container.querySelector("input")!;
    const ids = radio.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual([
        "Minimum",
        "Maximum",
    ]);
});
