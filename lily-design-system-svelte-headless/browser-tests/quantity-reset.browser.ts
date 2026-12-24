import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import QuantityInputDiv from "../components/QuantityInputDiv/QuantityInputDiv.svelte";

test("a quantity follows a shadow form through a cancelled reset and an immediate unit change", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const root = host.attachShadow({ mode: "open" });
    const form = root.appendChild(document.createElement("form"));
    form.id = "outside";
    const target = root.appendChild(document.createElement("div"));
    const app = mount(QuantityInputDiv, {
        target,
        props: {
            label: "Weight",
            magnitudeLabel: "Amount",
            unitLabel: "Unit",
            form: form.id,
            name: "weight",
            units: [
                { value: "kg", label: "kilograms", max: 300 },
                { value: "g", label: "grams", max: 1000 },
            ],
            unit: "g",
            magnitude: "400",
        },
    });
    try {
        flushSync();
        const amount = target.querySelector("input")!;
        const unit = target.querySelector("select")!;
        const choose = (value: string) => {
            unit.value = value;
            unit.dispatchEvent(new Event("change", { bubbles: true }));
            flushSync();
        };
        const read = () => [
            new FormData(form).get("weight-unit"),
            amount.value,
            amount.max,
            form.checkValidity(),
        ];
        const settled = () => new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toEqual(["g", "400", "1000", true]);
        amount.value = "420";
        amount.dispatchEvent(new Event("input", { bubbles: true }));
        choose("kg");
        form.addEventListener("reset", (e) => e.preventDefault(), { once: true });
        form.reset();
        await settled();
        expect(read()).toEqual(["kg", "420", "300", false]);
        form.reset();
        choose("kg");
        await settled();
        expect(read()).toEqual(["kg", "400", "300", false]);
        form.reset();
        await settled();
        expect(read()).toEqual(["g", "400", "1000", true]);
    } finally {
        await unmount(app);
        host.remove();
    }
});
