import { render, fireEvent } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { test, expect } from "vitest";
import SelectWithExtras from "./SelectWithExtras/SelectWithExtras.svelte";
import MultiSelectWithExtras from "./MultiSelectWithExtras/MultiSelectWithExtras.svelte";

const choices = createRawSnippet(() => ({
    render: () =>
        '<optgroup label="Days"><option value="mon">Monday</option><option value="tue">Tuesday</option></optgroup>',
}));
test("a select with extras changes its form owner without leaving a duplicate submission name", async () => {
    const first = document.body.appendChild(document.createElement("form"));
    const second = document.body.appendChild(document.createElement("form"));
    first.id = "first";
    second.id = "second";
    try {
        const { container, rerender } = render(SelectWithExtras, {
            props: { label: "Day", form: first.id, name: "day", value: "tue", children: choices },
        });
        const field = container.querySelector("select")!;
        expect(field.form).toBe(first);
        expect(container.querySelectorAll('[name="day"]').length).toBe(1);
        await rerender({ form: second.id });
        expect(new FormData(first).has("day")).toBe(false);
        await fireEvent.change(field, { target: { value: "mon" } });
        expect(new FormData(second).get("day")).toBe("mon");
        second.reset();
        await new Promise((done) => setTimeout(done, 0));
        expect(new FormData(second).get("day")).toBe("tue");
    } finally {
        first.remove();
        second.remove();
    }
});
test("the multiple select submits one entry per choice to a separate form", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "schedule";
    try {
        const { container } = render(MultiSelectWithExtras, {
            props: {
                label: "Days",
                name: "day",
                form: form.id,
                value: ["mon", "tue"],
                children: choices,
            },
        });
        const field = container.querySelector("select")!;
        const read = () => new FormData(form).getAll("day");
        expect(read()).toEqual(["mon", "tue"]);
        field.options[0].selected = false;
        await fireEvent.change(field);
        expect(read()).toEqual(["tue"]);
        form.reset();
        await new Promise((done) => setTimeout(done, 0));
        expect(read()).toEqual(["mon", "tue"]);
    } finally {
        form.remove();
    }
});
