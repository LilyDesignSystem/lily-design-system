import { flushSync, mount, tick, unmount } from "svelte";
import { expect, test } from "vitest";
import Host from "../components/RepeatableFieldset/RepeatableFieldsetTestHost.svelte";

test("a factory filling the last slot keeps its row and the next remove returns focus to Add", async () => {
    const host = document.body.appendChild(document.createElement("div"));
    const target = host.attachShadow({ mode: "open" });
    const app = mount(Host, {
        target,
        props: {
            initial: [{ name: "A" }],
            max: 2,
            duringAdd: (rows: { name: string }[]) => {
                rows.push({ name: "B" });
            },
        },
    });
    try {
        flushSync();
        const add = target.querySelector<HTMLButtonElement>(".repeatable-fieldset-add")!;
        const status = target.querySelector('[role="status"]')!;
        const values = () => [...target.querySelectorAll("input")].map((field) => field.value);
        add.focus();
        add.click();
        await tick();
        expect(values()).toEqual(["A", "B"]);
        expect(add.disabled).toBe(true);
        expect(status.textContent?.trim()).toBe("");
        expect(target.activeElement).not.toBe(target.querySelectorAll("input")[1]);
        const remove = target.querySelector<HTMLButtonElement>(".repeatable-fieldset-remove")!;
        remove.focus();
        expect(target.activeElement).toBe(remove);
        remove.click();
        await tick();
        expect(values()).toEqual(["B"]);
        expect(status.textContent?.trim()).toBe("Medicine 1 removed");
        await expect.poll(() => target.activeElement).toBe(add);
    } finally {
        await unmount(app);
        host.remove();
    }
});
