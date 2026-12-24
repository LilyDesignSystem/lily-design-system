import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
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
