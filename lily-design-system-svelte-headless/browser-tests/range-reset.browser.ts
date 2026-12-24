import { flushSync, mount, unmount } from "svelte";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import AngleSliderRangeInput from "../components/AngleSliderRangeInput/AngleSliderRangeInput.svelte";
import Slider from "../components/Slider/Slider.svelte";
import RangeInput from "../components/RangeInput/RangeInput.svelte";
import RangeFieldset from "../components/RangeFieldset/RangeFieldset.svelte";

test("two thumbs in a shadow tree use the external form's restored pair for an immediate move", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    const form = root.appendChild(document.createElement("form"));
    form.id = "range";
    const changes: number[][] = [];
    const app = mount(RangeFieldset, {
        target: root,
        props: {
            legend: "Price",
            minimumLabel: "From",
            maximumLabel: "To",
            minimumName: "from",
            maximumName: "to",
            minimum: 20,
            maximum: 80,
            step: 5,
            form: form.id,
            onchange: (low: number, high: number) => changes.push([low, high]),
        },
    });
    try {
        flushSync();
        const [low, high] = root.querySelectorAll("input");
        const move = (input: HTMLInputElement, value: string) => {
            input.value = value;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            flushSync();
        };
        const read = () => [...new FormData(form).values()];
        const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
        move(low, "46");
        move(high, "61");
        form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
        form.reset();
        await settled();
        expect(read()).toEqual(["45", "60"]);
        form.reset();
        move(low, "95");
        await settled();
        expect(read()).toEqual(["80", "80"]);
        form.reset();
        move(high, "5");
        await settled();
        expect(read()).toEqual(["20", "20"]);
        expect(changes).toEqual([
            [45, 80],
            [45, 60],
            [80, 80],
            [20, 20],
        ]);
    } finally {
        await unmount(app);
        host.remove();
    }
});

for (const [name, Subject] of Object.entries({ RangeInput, Slider, AngleSliderRangeInput })) {
    test(
        name + " follows native steps, disabled fieldsets and resets in a shadow tree",
        async () => {
            const host = document.body.appendChild(document.createElement("div"));
            const root = host.attachShadow({ mode: "open" });
            const form = root.appendChild(document.createElement("form"));
            const group = root.appendChild(document.createElement("fieldset"));
            form.id = "settings";
            let position = 150;
            const app = mount(Subject, {
                target: group,
                props: {
                    label: "Speed",
                    name: "speed",
                    form: form.id,
                    min: 100,
                    max: 200,
                    step: 5,
                    get value() {
                        return position;
                    },
                    set value(next: number) {
                        position = next;
                    },
                },
            });
            try {
                flushSync();
                const field = group.querySelector("input")!;
                const move = (value: string) => {
                    field.value = value;
                    field.dispatchEvent(new Event("input", { bubbles: true }));
                    flushSync();
                };
                const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
                const read = () => new FormData(form).get("speed");
                expect(read()).toBe("150");
                move("176");
                expect(position).toBe(175);
                form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
                form.reset();
                await settled();
                expect(read()).toBe("175");
                form.reset();
                move("189");
                await settled();
                expect(position).toBe(190);
                group.disabled = true;
                move("165");
                expect(read()).toBeNull();
                expect(position).toBe(190);
                form.reset();
                await settled();
                group.disabled = false;
                expect(position).toBe(150);
                expect(read()).toBe("150");
            } finally {
                await unmount(app);
                host.remove();
            }
        },
    );
}

test("an angle announces the native step before and after a keyboard edit and reset", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const app = mount(AngleSliderRangeInput, {
        target: form,
        props: {
            label: "Rotation",
            name: "angle",
            step: 15,
            value: 187.5,
            valueTextSuffix: " degrees",
        },
    });
    try {
        flushSync();
        const field = form.querySelector("input")!;
        const read = () => [
            new FormData(form).get("angle"),
            field.getAttribute("aria-valuenow"),
            field.getAttribute("aria-valuetext"),
        ];
        expect(read()).toEqual(["195", "195", "195 degrees"]);
        field.focus();
        await userEvent.keyboard("{ArrowUp}");
        expect(read()).toEqual(["210", "210", "210 degrees"]);
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toEqual(["195", "195", "195 degrees"]);
    } finally {
        await unmount(app);
        form.remove();
    }
});
