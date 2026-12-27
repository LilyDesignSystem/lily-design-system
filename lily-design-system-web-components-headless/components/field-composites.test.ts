// lily-field links a composite it wraps: the field's id goes to the composite's `input-id`, so to its inner control.

import { afterEach, describe, expect, test } from "vitest";

import { Field } from "./field.js";
import { Autosuggest } from "./autosuggest.js";
import { Cascader } from "./cascader.js";
import { Combobox } from "./combobox.js";
import { Editable } from "./editable.js";
import { InputWithMask } from "./input-with-mask.js";
import { MentionsInput } from "./mentions-input.js";
import { MultiSelectWithExtras } from "./multi-select-with-extras.js";
import { PasswordInputOrTextInputDiv } from "./password-input-or-text-input-div.js";
import { SelectWithExtras } from "./select-with-extras.js";
import { TextAreaInputWithCharacterCounter } from "./text-area-input-with-character-counter.js";
import { TreeSelect } from "./tree-select.js";

if (!customElements.get("lily-field")) customElements.define("lily-field", Field);
const composites = [
    ["lily-autosuggest", Autosuggest],
    ["lily-cascader", Cascader],
    ["lily-combobox", Combobox],
    ["lily-editable", Editable],
    ["lily-input-with-mask", InputWithMask],
    ["lily-mentions-input", MentionsInput],
    ["lily-multi-select-with-extras", MultiSelectWithExtras],
    ["lily-password-input-or-text-input-div", PasswordInputOrTextInputDiv],
    ["lily-select-with-extras", SelectWithExtras],
    ["lily-text-area-input-with-character-counter", TextAreaInputWithCharacterCounter],
    ["lily-tree-select", TreeSelect],
] as const;
for (const [tag, element] of composites) {
    if (!customElements.get(tag)) customElements.define(tag, element);
}

afterEach(() => {
    document.body.innerHTML = "";
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

async function field(tag: string, fieldId = "", compositeId = "") {
    document.body.innerHTML = `<lily-field label="Field" description="Help" error="Wrong" ${fieldId && `input-id="${fieldId}"`}>
        <${tag} ${compositeId && `input-id="${compositeId}"`} max-length="5" mask="99" toggle-label="Show"></${tag}>
    </lily-field>`;
    await tick();
    return document.querySelector(tag)!;
}

function expectLinked(host: Element) {
    const control = host.querySelector("input, textarea, select, button")!;
    const label = document.querySelector("label")!;
    expect(label.htmlFor).toBeTruthy();
    expect(control.id).toBe(label.htmlFor);
    const ids = control.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent).slice(0, 2)).toEqual([
        "Help",
        "Wrong",
    ]);
    expect(control.getAttribute("aria-invalid")).toBe("true");
    const all = [...document.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(all).size).toBe(all.length);
}

describe("lily-field around a composite", () => {
    test.each(composites.map(([tag]) => tag))(
        "%s is labelled, described and invalid",
        async (tag) => {
            const host = await field(tag);
            expectLinked(host);
            // A later change re-syncs the composite; the link stays.
            host.setAttribute("placeholder", "Choose");
            host.setAttribute("label", "");
            await tick();
            expectLinked(host);
        },
    );

    test("the composite's own input-id is the one the label points at", async () => {
        const host = await field("lily-combobox", "", "medicine");
        expect(document.querySelector("label")!.htmlFor).toBe("medicine");
        expectLinked(host);
    });

    test("the field's input-id is handed to a composite that has none", async () => {
        const host = await field("lily-select-with-extras", "country");
        expect(host.getAttribute("input-id")).toBe("country");
        expectLinked(host);
    });

    test("a composite defined after the field connects is linked once it is", async () => {
        const host = await field("late-combobox");
        customElements.define("late-combobox", class extends Combobox {});
        await tick();
        expectLinked(host);
        expect(host.id).not.toBe(document.querySelector("label")!.htmlFor);
    });

    test("a composite beside the control the field points at is left alone", async () => {
        document.body.innerHTML = `<lily-field label="Field" input-id="own">
            <lily-combobox></lily-combobox><input id="own">
        </lily-field>`;
        await tick();
        expect(document.querySelector("lily-combobox")!.hasAttribute("input-id")).toBe(false);
    });
});
