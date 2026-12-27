// A composite input given name (and form) puts it on the control that holds the value, so a form submits what was typed
// (tasks.md P96-T58).
import { TestBed } from "@angular/core/testing";
import type { Type } from "@angular/core";
import { afterEach, expect, test } from "vitest";

import { InputWithMask } from "./InputWithMask";
import { MentionsInput } from "./MentionsInput";
import { PasswordInputOrTextInputDiv } from "./PasswordInputOrTextInputDiv";
import { TextAreaInputWithCharacterCounter } from "./TextAreaInputWithCharacterCounter";
import { TextInputWithSearch } from "./TextInputWithSearch";

afterEach(() => {
    TestBed.resetTestingModule();
    document.body.innerHTML = "";
});

const owner = () => {
    const form = document.body.appendChild(document.createElement("form"));
    form.id = "owner";
    return form;
};

const CASES = [
    ["InputWithMask", InputWithMask, { label: "Phone", mask: "(___)" }],
    ["MentionsInput", MentionsInput, { label: "Note" }],
    [
        "PasswordInputOrTextInputDiv",
        PasswordInputOrTextInputDiv,
        { label: "Password", toggleLabel: "Show" },
    ],
    [
        "TextAreaInputWithCharacterCounter",
        TextAreaInputWithCharacterCounter,
        { label: "Note", maxLength: 200, counterTemplate: "{count} / {max}" },
    ],
    [
        "TextInputWithSearch",
        TextInputWithSearch,
        { label: "Site", inputLabel: "Terms", searchLabel: "Search" },
    ],
] as const;

test.each(CASES)("%s submits its value under its name", async (_, component, props) => {
    const form = owner();
    const fixture = TestBed.createComponent(component as Type<unknown>);
    for (const [key, value] of Object.entries({ ...props, value: "abc", name: "n", form: "owner" }))
        fixture.componentRef.setInput(key, value);
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
    await fixture.whenStable();
    expect([...new FormData(form).entries()]).toEqual([["n", "abc"]]);
});
