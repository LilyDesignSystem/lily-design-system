// A caller's aria-* attributes belong to the control that takes focus, not to the host element.

import { Component, type Type } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";

import { Autosuggest } from "./Autosuggest";
import { Cascader } from "./Cascader";
import { Combobox } from "./Combobox";
import { Editable } from "./Editable";
import { InputWithMask } from "./InputWithMask";
import { MentionsInput } from "./MentionsInput";
import { MultiSelectWithExtras } from "./MultiSelectWithExtras";
import { PasswordInputOrTextInputDiv } from "./PasswordInputOrTextInputDiv";
import { SelectWithExtras } from "./SelectWithExtras";
import { TextAreaInputWithCharacterCounter } from "./TextAreaInputWithCharacterCounter";
import { TreeSelect } from "./TreeSelect";

const cases: [string, Type<unknown>, string, string?][] = [
    ["Autosuggest", Autosuggest, "lily-autosuggest"],
    ["Cascader", Cascader, "lily-cascader"],
    ["Combobox", Combobox, "lily-combobox"],
    ["Editable", Editable, "lily-editable"],
    ["InputWithMask", InputWithMask, "lily-input-with-mask", ' mask="99"'],
    ["MentionsInput", MentionsInput, "lily-mentions-input"],
    ["MultiSelectWithExtras", MultiSelectWithExtras, "lily-multi-select-with-extras"],
    [
        "PasswordInputOrTextInputDiv",
        PasswordInputOrTextInputDiv,
        "lily-password-input-or-text-input-div",
        ' toggleLabel="Show"',
    ],
    ["SelectWithExtras", SelectWithExtras, "lily-select-with-extras"],
    [
        "TextAreaInputWithCharacterCounter",
        TextAreaInputWithCharacterCounter,
        "lily-text-area-input-with-character-counter",
        ' [maxLength]="10" counterTemplate="{count} of {max}"',
    ],
    ["TreeSelect", TreeSelect, "lily-tree-select"],
];

function render(type: Type<unknown>, template: string) {
    @Component({ standalone: true, imports: [type], template })
    class Caller {}
    const fixture = TestBed.createComponent(Caller);
    fixture.detectChanges();
    const host = fixture.nativeElement.firstElementChild as HTMLElement;
    const control = host.querySelector<HTMLElement>("input, textarea, select, button")!;
    return { fixture, host, control };
}
const ids = (el: Element) => (el.getAttribute("aria-describedby") ?? "").split(" ");

describe("a caller's field attributes reach the control", () => {
    test.each(cases)(
        "%s: description, invalid state and error message",
        (name, type, tag, required = "") => {
            const { host, control } = render(
                type,
                `<${tag} label="Field"${required} aria-describedby="hint" aria-invalid="true" aria-errormessage="err"></${tag}>`,
            );
            expect(ids(control)).toContain("hint");
            // Editable shows a button until it is edited: the description is read there, the error state on the input.
            if (name !== "Editable") {
                expect(control.getAttribute("aria-invalid")).toBe("true");
                expect(control.getAttribute("aria-errormessage")).toBe("err");
            }
            for (const attribute of ["aria-describedby", "aria-invalid", "aria-errormessage"])
                expect(host.hasAttribute(attribute)).toBe(false);
        },
    );

    test("Combobox reads the field's describedBy before the caller's ids", () => {
        const { control } = render(
            Combobox,
            '<lily-combobox label="Field" describedBy="mine" aria-describedby="hint"></lily-combobox>',
        );
        expect(ids(control)).toEqual(["mine", "hint"]);
    });

    test("Editable hands the error state to its input", () => {
        const { fixture, control } = render(
            Editable,
            '<lily-editable label="Field" aria-invalid="true" aria-describedby="hint"></lily-editable>',
        );
        control.click();
        fixture.detectChanges();
        const input = fixture.nativeElement.querySelector("input") as HTMLInputElement;
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(ids(input)).toEqual(["hint"]);
    });
});
