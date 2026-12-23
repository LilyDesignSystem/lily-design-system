import { it, expect } from "vitest";
import { mount, snippet } from "../test/mount.js";

it("add and remove submit the edited values and just the chosen action without requiring other rows", async () => {
    const slug = "repeatable-fieldset";
    await mount(slug, "<form>" + snippet(slug) + "</form>");
    const form = document.querySelector("form");
    const [first, second] = form.querySelectorAll("input");
    first.value = "Edited";
    second.required = true;
    const [remove, , add] = form.querySelectorAll("button");
    for (const control of [remove, add]) {
        expect(control.hasAttribute("formnovalidate")).toBe(true);
        const data = new FormData(form, control);
        expect([...data]).toHaveLength(3);
        expect(Object.fromEntries(data)).toEqual({
            "medicine-0": "Edited",
            "medicine-1": "",
            ...(control === remove ? { "medicines-remove": "0" } : { "medicines-add": "1" }),
        });
    }
});
