// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty label renders no aria-label,
// so a <label for>, a heading (aria-labelledby) or a caption names the element.
import { afterEach, describe, expect, test } from "vitest";
import { CheckboxInput } from "./checkbox-input.js";
import { Form } from "./form.js";
import { RadioInput } from "./radio-input.js";
import { Table } from "./table.js";
import { TextInput } from "./text-input.js";

for (const [tag, ctor] of [
    ["lily-checkbox-input", CheckboxInput],
    ["lily-form", Form],
    ["lily-radio-input", RadioInput],
    ["lily-table", Table],
    ["lily-text-input", TextInput],
] as const) {
    if (!customElements.get(tag)) customElements.define(tag, ctor);
}

afterEach(() => {
    document.body.innerHTML = "";
});

describe("visible names (P85-T6)", () => {
    for (const tag of [
        "lily-checkbox-input",
        "lily-form",
        "lily-radio-input",
        "lily-table",
        "lily-text-input",
    ]) {
        test(`${tag}: an empty label renders no aria-label`, () => {
            document.body.innerHTML = `<${tag} label=""></${tag}>`;
            expect(document.body.querySelectorAll("[aria-label]")).toHaveLength(0);
        });
    }
});
