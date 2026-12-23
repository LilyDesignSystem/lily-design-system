import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import InputWithMask from "./InputWithMask";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv";
import SelectWithExtras from "./SelectWithExtras";
import MultiSelectWithExtras from "./MultiSelectWithExtras";
import Autosuggest from "./Autosuggest";
import Cascader from "./Cascader";
import Combobox from "./Combobox";
import MentionsInput from "./MentionsInput";
import TreeSelect from "./TreeSelect";

const fieldProps = {
    "aria-labelledby": "name",
    "aria-describedby": "hint  hint",
    "aria-invalid": "spelling",
    "aria-errormessage": "error",
    "data-testid": "wrapper",
} as const;

test.each([
    [
        "masked input",
        <InputWithMask
            mask="###"
            {...fieldProps}
        />,
    ],
    [
        "password",
        <PasswordInputOrTextInputDiv
            toggleLabel="Reveal"
            {...fieldProps}
        />,
    ],
    [
        "select",
        <SelectWithExtras {...fieldProps}>
            <option>One</option>
        </SelectWithExtras>,
    ],
    [
        "multiple select",
        <MultiSelectWithExtras {...fieldProps}>
            <option>One</option>
        </MultiSelectWithExtras>,
    ],
    ["autosuggest", <Autosuggest {...fieldProps} />],
    ["Cascader", <Cascader {...fieldProps}>{null}</Cascader>],
    ["Combobox", <Combobox {...fieldProps}>{null}</Combobox>],
    ["MentionsInput", <MentionsInput {...fieldProps}>{null}</MentionsInput>],
    ["TreeSelect", <TreeSelect {...fieldProps}>{null}</TreeSelect>],
] as const)("%s forwards name, guidance and errors to the control", (_, element) => {
    const { getByLabelText, getByTestId } = render(
        <>
            <span id="name">Choice</span>
            <p id="hint">Help</p>
            <p id="error">Check</p>
            {element}
        </>,
    );
    const wrapper = getByTestId("wrapper");
    const field = getByLabelText("Choice", {
        selector: "input, textarea, select, [role=combobox]",
    });
    expect(wrapper.contains(field)).toBe(true);
    expect(field.getAttribute("aria-describedby")).toBe("hint");
    expect(field.getAttribute("aria-errormessage")).toBe("error");
    expect(field.getAttribute("aria-invalid")).toBe("spelling");
    for (const name of Object.keys(fieldProps))
        if (name.startsWith("aria-")) expect(wrapper.hasAttribute(name)).toBe(false);
});
test("the combobox merges help in order and gives the field's validation priority", () => {
    const { getByRole } = render(
        <Combobox
            {...fieldProps}
            label="Choice"
            describedBy="context hint context"
            invalid
            aria-invalid={false}
        >
            {null}
        </Combobox>,
    );
    const control = getByRole("combobox", { name: "Choice" });
    expect(control.getAttribute("aria-describedby")).toBe("context hint");
    expect(control.getAttribute("aria-invalid")).toBe("true");
    expect(control.hasAttribute("aria-labelledby")).toBe(false);
});
