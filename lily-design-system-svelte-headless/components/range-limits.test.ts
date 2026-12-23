import { render, fireEvent } from "@testing-library/svelte";
import { expect, test, vi } from "vitest";
import Slider from "./Slider/Slider.svelte";
import RangeInput from "./RangeInput/RangeInput.svelte";
import AngleSliderRangeInput from "./AngleSliderRangeInput/AngleSliderRangeInput.svelte";
import RangeFieldset from "./RangeFieldset/RangeFieldset.svelte";

test.each([
    ["RangeInput", RangeInput, 100],
    ["Slider", Slider, 100],
    ["AngleSliderRangeInput", AngleSliderRangeInput, 360],
] as const)("%s keeps its native and accessible limits aligned", async (_, Subject, maximum) => {
    const { container, rerender } = render(Subject, {
        props: { label: "Setting", min: 70, max: 60, value: 50 },
    });
    const input = container.querySelector("input")!;
    expect([input.min, input.max, input.value]).toEqual(["70", "70", "70"]);
    if (input.hasAttribute("aria-valuenow")) {
        expect(input.getAttribute("aria-valuemax")).toBe("70");
        expect(input.getAttribute("aria-valuenow")).toBe("70");
    }
    await rerender({ min: NaN, max: Infinity, value: NaN });
    expect(input.min).toBe("0");
    expect(input.max).toBe(String(maximum));
    expect(input.valueAsNumber).toBe(maximum / 2);
});

const labels = { legend: "Price", minimumLabel: "From", maximumLabel: "To" };
test("both thumbs share one range after the minimum moves past the maximum", async () => {
    const { container, rerender } = render(RangeFieldset, {
        props: { ...labels, minimum: 10, maximum: 40, max: 50 },
    });
    await rerender({ min: 70 });
    const fields = container.querySelectorAll("input");
    expect(fields).toHaveLength(2);
    for (const field of fields) {
        expect([field.min, field.max, field.value]).toEqual(["70", "70", "70"]);
    }
});

test("a thumb moved immediately after reset takes precedence over the old value", async () => {
    vi.useFakeTimers();
    const form = document.createElement("form");
    document.body.append(form);
    try {
        const onchange = vi.fn();
        render(RangeFieldset, {
            target: form,
            props: { ...labels, minimum: 10, maximum: 90, onchange },
        });
        const [low, high] = form.querySelectorAll("input");
        high.value = "60";
        await fireEvent.input(high);
        form.reset();
        low.value = "25";
        await fireEvent.input(low);
        expect(onchange).toHaveBeenLastCalledWith(25, 90);
        await vi.runOnlyPendingTimersAsync();
        expect([low.value, high.value]).toEqual(["25", "90"]);
    } finally {
        vi.useRealTimers();
        form.remove();
    }
});

test.each([RangeInput, AngleSliderRangeInput])(
    "a post-reset edit stays in the native range and its spoken value",
    async (Subject) => {
        const form = document.createElement("form");
        document.body.append(form);
        try {
            const { container } = render(Subject, {
                target: form,
                props: { label: "Setting", value: 20 },
            });
            const input = container.querySelector("input")!;
            form.reset();
            input.value = "75";
            await fireEvent.input(input);
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(input.valueAsNumber).toBe(75);
            if (Subject === AngleSliderRangeInput) {
                expect(input.getAttribute("aria-valuenow")).toBe("75");
                expect(input.getAttribute("aria-valuetext")).toBe("75°");
            }
            form.reset();
            await new Promise((resolve) => setTimeout(resolve, 0));
            expect(input.valueAsNumber).toBe(20);
        } finally {
            form.remove();
        }
    },
);
