import { render } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, describe, expect, test } from "vitest";

const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const fields = [
    ["NumberInput", "number", 0, 19.5],
    ["RangeInput", "range", 35, 75],
    ["ColorInput", "color", "#123456", "#654321"],
    ["DateInput", "date", "2024-02-29", "2025-03-01"],
    ["TimePickerInput", "time", "12:00", "18:15"],
    ["TimeInput", "time", "00:00", "20:05"],
    ["DateTimeLocalInput", "datetime-local", "2024-02-29T00:00", "2025-03-01T08:30"],
    ["WeekInput", "week", "2025-W01", "2026-W02"],
    ["MonthInput", "month", "2024-02", "2026-12"],
] as const;

afterEach(() => {
    document.body.replaceChildren();
});

describe.each(fields)("%s", (name, type, initial, changed) => {
    async function mount(attributes: Record<string, unknown> = {}) {
        const target = document.createElement("form");
        document.body.append(target);
        const Subject = (await modules[`./${name}/${name}.svelte`]()).default;
        const result = render(Subject, {
            target,
            props: { name: "setting", label: "Setting", value: initial, ...attributes },
        });
        return { form: target, input: target.querySelector("input")!, rerender: result.rerender };
    }

    test("a shared set of attributes cannot turn a specialized input into a text box", async () => {
        const { input, form } = await mount({ type: "text" });
        expect(input.type).toBe(type);
        expect(new FormData(form).get("setting")).toBe(String(initial));
    });

    test("reset restores the original value after a parent update, and cancellation keeps the update", async () => {
        const { input, form, rerender } = await mount();
        await rerender({ value: changed });
        expect(input.value).toBe(String(changed));
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        expect(input.value).toBe(String(changed));
        form.reset();
        await Promise.resolve();
        expect(new FormData(form).get("setting")).toBe(String(initial));
    });
});

test("range changes keep the submitted value within the updated limits", async () => {
    const { default: RangeInput } = await import("./RangeInput/RangeInput.svelte");
    const target = document.createElement("form");
    document.body.append(target);
    const { rerender } = render(RangeInput, {
        target,
        props: { name: "level", label: "Level", value: 80, min: 0, max: 100 },
    });
    const field = target.querySelector("input")!;
    expect(field.valueAsNumber).toBe(80);
    await rerender({ max: 60 });
    expect(new FormData(target).get("level")).toBe("60");
    await rerender({ min: 70 });
    expect(field.valueAsNumber).toBe(70);
});
