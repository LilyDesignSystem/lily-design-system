// A caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).

import { fireEvent, render } from "@testing-library/vue";
import type { Component } from "vue";
import { describe, expect, test } from "vitest";
import Autosuggest from "./Autosuggest.vue";
import Cascader from "./Cascader.vue";
import Combobox from "./Combobox.vue";
import Editable from "./Editable.vue";
import InputWithMask from "./InputWithMask.vue";
import MentionsInput from "./MentionsInput.vue";
import MultiSelectWithExtras from "./MultiSelectWithExtras.vue";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv.vue";
import SelectWithExtras from "./SelectWithExtras.vue";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter.vue";
import TreeSelect from "./TreeSelect.vue";

const extra = { mask: "99", showLabel: "Show", hideLabel: "Hide" };
const cases: [string, Component, Record<string, unknown>][] = [
    ["Autosuggest", Autosuggest, {}],
    ["Cascader", Cascader, {}],
    ["Combobox", Combobox, {}],
    ["Editable", Editable, {}],
    ["InputWithMask", InputWithMask, extra],
    ["MentionsInput", MentionsInput, {}],
    ["MultiSelectWithExtras", MultiSelectWithExtras, { value: [] }],
    ["PasswordInputOrTextInputDiv", PasswordInputOrTextInputDiv, extra],
    ["SelectWithExtras", SelectWithExtras, {}],
    ["TextAreaInputWithCharacterCounter", TextAreaInputWithCharacterCounter, { maxLength: 10 }],
    ["TreeSelect", TreeSelect, {}],
];

const mount = (
    Subject: Component,
    props: Record<string, unknown>,
    attrs: Record<string, unknown>,
) => {
    const root = render(Subject, { props: { ...props }, attrs }).container.firstElementChild!;
    const control = root.querySelector<HTMLElement>("input, textarea, select, button")!;
    return { root, control };
};
const ids = (el: Element) => (el.getAttribute("aria-describedby") ?? "").split(" ");

describe("a caller's field attributes reach the control", () => {
    test.each(cases)(
        "%s: description, invalid state and error message",
        (_name, Subject, props) => {
            const { root, control } = mount(
                Subject,
                { label: "Field", ...props },
                {
                    "aria-describedby": "hint",
                    "aria-invalid": "true",
                    "aria-errormessage": "err",
                    "data-own": "kept",
                },
            );
            expect(ids(control)).toContain("hint");
            // Editable shows a button until it is edited: the description is read there, the error state on the input.
            if (control.localName !== "button" || _name !== "Editable") {
                expect(control.getAttribute("aria-invalid")).toBe("true");
                expect(control.getAttribute("aria-errormessage")).toBe("err");
            }
            for (const name of [
                "aria-describedby",
                "aria-invalid",
                "aria-errormessage",
                "aria-label",
            ])
                expect(root.hasAttribute(name)).toBe(false);
            expect(root.getAttribute("data-own")).toBe("kept");
        },
    );

    test.each(cases)(
        "%s: a name given as aria-label names the control",
        (_name, Subject, props) => {
            const { root, control } = mount(Subject, props, { "aria-label": "Given" });
            expect(control.getAttribute("aria-label")).toContain("Given");
            expect(root.hasAttribute("aria-label")).toBe(false);
        },
    );

    test("a wrapper given a role keeps its own attributes", () => {
        const { root, control } = mount(
            Combobox,
            { label: "Field" },
            {
                role: "group",
                "aria-label": "Group",
                "aria-describedby": "hint",
            },
        );
        expect(root.getAttribute("aria-label")).toBe("Group");
        expect(root.getAttribute("aria-describedby")).toBe("hint");
        expect(control.getAttribute("aria-label")).toBe("Field");
    });

    test("Editable names and describes its button, then hands the error state to the input", async () => {
        const { control } = mount(
            Editable,
            { modelValue: "Ada" },
            {
                "aria-labelledby": "heading",
                "aria-invalid": "true",
                "aria-describedby": "hint",
            },
        );
        expect(control.getAttribute("aria-labelledby")).toBe(`${control.id} heading`);
        expect(ids(control)).toEqual(["hint"]);
        await fireEvent.click(control);
        const input = document.querySelector("input")!;
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(ids(input)).toEqual(["hint"]);
    });
});
