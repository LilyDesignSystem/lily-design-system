import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import Autosuggest from "../components/Autosuggest/Autosuggest.svelte";

test("a reset between keys discards the old choice, then lets the next choice submit", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const chosen: string[] = [];
    const app = mount(Autosuggest, {
        target: form,
        props: {
            label: "City",
            name: "city",
            value: "東京",
            suggestions: [
                { label: "Kyoto", value: "京都" },
                { label: "Osaka", value: "大阪" },
            ],
            onSelect: (value: string) => chosen.push(value),
        },
    });
    try {
        flushSync();
        const input = form.querySelector("input")!;
        const press = (key: string) =>
            input.dispatchEvent(
                new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
            );
        input.value = "discard";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        press("ArrowUp");
        flushSync();
        form.reset();
        expect(press("Enter")).toBe(true);
        expect(chosen).toEqual([]);
        expect(new FormData(form).get("city")).toBe("東京");
        form.reset();
        expect(press("ArrowDown")).toBe(false);
        expect(press("Enter")).toBe(false);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(new FormData(form).get("city")).toBe("京都");
        expect(chosen).toEqual(["京都"]);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    } finally {
        await unmount(app);
        form.remove();
    }
});
