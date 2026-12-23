import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";

import Subject from "./NumericRatingScalePicker";

const props = {
    label: "How bad is your pain now?",
    minLabel: "No pain",
    maxLabel: "Worst pain imaginable",
};

describe("NumericRatingScalePicker", () => {
    test("is a fieldset named by its legend, with radios from 0 to 10 and described ends", () => {
        render(<Subject {...props} />);
        expect(screen.getByRole("group", { name: "How bad is your pain now?" }).tagName).toBe(
            "FIELDSET",
        );
        expect(screen.getAllByRole("radio")).toHaveLength(11);
        expect(screen.getByRole("radio", { name: "0", description: "No pain" })).toBeTruthy();
        expect(
            screen.getByRole("radio", { name: "10", description: "Worst pain imaginable" }),
        ).toBeTruthy();
    });

    test("arrow keys move and choose, and onChange reports it", async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(
            <Subject
                {...props}
                defaultValue="3"
                onChange={onChange}
            />,
        );
        screen.getByRole("radio", { name: "3" }).focus();
        await user.keyboard("{ArrowRight}");
        expect((screen.getByRole("radio", { name: "4" }) as HTMLInputElement).checked).toBe(true);
        expect(onChange).toHaveBeenLastCalledWith("4");
    });

    test("min and max change the range", () => {
        render(
            <Subject
                label="Rate it"
                min={1}
                max={5}
            />,
        );
        expect(screen.getAllByRole("radio").map((r) => (r as HTMLInputElement).value)).toEqual([
            "1",
            "2",
            "3",
            "4",
            "5",
        ]);
    });
});

test("an external form restores the starting rating but keeps a newer choice", async () => {
    const form = document.createElement("form");
    form.id = "rating-survey";
    document.body.append(form);
    try {
        const { container } = render(
            <Subject {...{ label: "Rating", defaultValue: "4", form: form.id, name: "score" }} />,
        );
        const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"]');
        const choose = (i: number) => fireEvent.click(radios[i]);
        const read = () => new FormData(form).getAll("score");
        const settle = async () => {
            await act(async () => {
                await new Promise((resolve) => setTimeout(resolve, 0));
            });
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
    const { container } = render(
        <Subject
            {...{ label: "Rating", min: 3, max: 3, minLabel: "Minimum", maxLabel: "Maximum" }}
        />,
    );
    const radio = container.querySelector("input")!;
    const ids = radio.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent?.trim())).toEqual([
        "Minimum",
        "Maximum",
    ]);
});

test("reset follows a changed controlled rating without reporting a user edit", async () => {
    const form = document.createElement("form");
    form.id = "controlled-score";
    document.body.append(form);
    const changed = vi.fn();
    try {
        const view = (value: string) => (
            <Subject
                label="Rating"
                form={form.id}
                value={value}
                onChange={changed}
            />
        );
        const { rerender } = render(view("3"));
        rerender(view("7"));
        form.reset();
        await act(async () => {
            await new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(new FormData(form).get("rating")).toBe("7");
        expect(changed).not.toHaveBeenCalled();
    } finally {
        form.remove();
    }
});
