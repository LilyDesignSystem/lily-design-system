// A composite input given name (and form) puts it on the control that holds the value, so a form submits what was typed
// (tasks.md P96-T58).
import { render, cleanup } from "@testing-library/svelte";
import { afterEach, expect, test } from "vitest";

import InputWithMask from "./InputWithMask/InputWithMask.svelte";
import MentionsInput from "./MentionsInput/MentionsInput.svelte";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv/PasswordInputOrTextInputDiv.svelte";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter/TextAreaInputWithCharacterCounter.svelte";
import TextInputWithSearch from "./TextInputWithSearch/TextInputWithSearch.svelte";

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
    render(component as never, {
        props: { ...props, value: "abc", name: "n", form: "owner" } as never,
    });
    expect([...new FormData(form).entries()]).toEqual([["n", "abc"]]);
});
