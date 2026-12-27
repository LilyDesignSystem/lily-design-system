// A composite input given name (and form) puts it on the control that holds the value, so a form submits what was typed
// (tasks.md P96-T58).
import { render, cleanup } from "@testing-library/react";
import * as React from "react";
import { afterEach, expect, test } from "vitest";

import InputWithMask from "./InputWithMask";
import MentionsInput from "./MentionsInput";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter";
import TextInputWithSearch from "./TextInputWithSearch";

afterEach(() => {
    cleanup();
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

test.each(CASES)("%s submits its value under its name", (_, component, props) => {
    const form = owner();
    const Component = component as React.ElementType;
    render(
        <Component
            {...props}
            value="abc"
            name="n"
            form="owner"
            onChange={() => {}}
        />,
    );
    expect([...new FormData(form).entries()]).toEqual([["n", "abc"]]);
});
