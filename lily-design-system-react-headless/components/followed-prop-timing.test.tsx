// A changed value prop is applied in the render that changes it (tasks.md P96-T60): no frame, layout effect or ref callback of
// the app ever sees the new prop beside the old value.
import { render } from "@testing-library/react";
import { useLayoutEffect } from "react";
import { describe, expect, it } from "vitest";
import ActionGroup from "./ActionGroup";
import CheckboxInput from "./CheckboxInput";
import ContextualHelp from "./ContextualHelp";
import DateField from "./DateField";
import DropdownMenu from "./DropdownMenu";
import MultiSelect from "./MultiSelect";
import MultiSelectWithExtras from "./MultiSelectWithExtras";
import QuantityInputDiv from "./QuantityInputDiv";
import ShowMore from "./ShowMore";
import SplitButton from "./SplitButton";
import SwitchButton from "./SwitchButton";
import Thinking from "./Thinking";
import ToolCall from "./ToolCall";

const chosen = () =>
    [...document.querySelectorAll<HTMLOptionElement>("option")]
        .filter((option) => option.selected)
        .map((option) => option.value)
        .join();
const attribute = (selector: string, name: string) => () =>
    document.querySelector(selector)?.getAttribute(name) ?? "";
const options = ["a", "b"].map((value) => (
    <option
        key={value}
        value={value}
    >
        {value}
    </option>
));
const units = ["mg", "g"].map((value) => ({ value, label: value }));

/** Each component given an off value then an on value, what to read, and what it should say for each. */
const cases: [string, (on: boolean) => React.ReactNode, () => unknown, unknown, unknown][] = [
    [
        "CheckboxInput",
        (on) => (
            <CheckboxInput
                label="Agree"
                checked={on}
            />
        ),
        () => document.querySelector("input")!.checked,
        false,
        true,
    ],
    [
        "SwitchButton",
        (on) => (
            <SwitchButton
                label="Alerts"
                checked={on}
            />
        ),
        attribute("button", "aria-checked"),
        "false",
        "true",
    ],
    [
        "MultiSelect",
        (on) => (
            <MultiSelect
                label="Wards"
                value={on ? ["a", "b"] : ["a"]}
            >
                {options}
            </MultiSelect>
        ),
        chosen,
        "a",
        "a,b",
    ],
    [
        "MultiSelectWithExtras",
        (on) => (
            <MultiSelectWithExtras
                label="Wards"
                value={on ? ["a", "b"] : ["a"]}
            >
                {options}
            </MultiSelectWithExtras>
        ),
        chosen,
        "a",
        "a,b",
    ],
    [
        "QuantityInputDiv",
        (on) => (
            <QuantityInputDiv
                label="Dose"
                magnitudeLabel="Amount"
                unitLabel="Unit"
                units={units}
                magnitude={on ? "10" : "5"}
                unit={on ? "g" : "mg"}
            />
        ),
        () => document.querySelector("input")!.value + chosen(),
        "5mg",
        "10g",
    ],
    [
        "DateField",
        (on) => (
            <DateField
                label="Date of birth"
                yearLabel="Year"
                precision="year"
                value={on ? "1980" : "1970"}
            />
        ),
        () => document.querySelector("input")!.value,
        "1970",
        "1980",
    ],
    [
        "ShowMore",
        (on) => (
            <ShowMore
                moreLabel="Show more"
                lessLabel="Show less"
                expanded={on}
            >
                Text
            </ShowMore>
        ),
        attribute("button", "aria-expanded"),
        "false",
        "true",
    ],
    [
        "Thinking",
        (on) => (
            <Thinking
                label="Thinking"
                open={on}
            >
                Text
            </Thinking>
        ),
        () => document.querySelector("details")!.open,
        false,
        true,
    ],
    [
        "ToolCall",
        (on) => <ToolCall open={on}>Text</ToolCall>,
        () => document.querySelector("details")!.open,
        false,
        true,
    ],
    [
        "ContextualHelp",
        (on) => (
            <ContextualHelp
                label="Help"
                triggerLabel="?"
                expanded={on}
            >
                Text
            </ContextualHelp>
        ),
        attribute("button", "aria-expanded"),
        "false",
        "true",
    ],
    [
        "DropdownMenu",
        (on) => (
            <DropdownMenu
                label="Actions"
                open={on}
            >
                <button role="menuitem">Edit</button>
            </DropdownMenu>
        ),
        attribute("button", "aria-expanded"),
        "false",
        "true",
    ],
    [
        "SplitButton",
        (on) => (
            <SplitButton
                label="Save"
                primaryLabel="Save"
                menuLabel="More ways to save"
                menuOpen={on}
            >
                <button role="menuitem">Save a copy</button>
            </SplitButton>
        ),
        attribute("button[aria-expanded]", "aria-expanded"),
        "false",
        "true",
    ],
    [
        "ActionGroup",
        (on) => (
            <ActionGroup
                label="Actions"
                overflowLabel="More"
                overflowOpen={on}
                overflow={<button role="menuitem">Archive</button>}
            >
                <button>Edit</button>
            </ActionGroup>
        ),
        attribute("button[aria-expanded]", "aria-expanded"),
        "false",
        "true",
    ],
];

describe.each(cases)("%s", (_name, element, read, off, on) => {
    it("shows a changed prop in the same commit, and back", () => {
        const seen: unknown[] = [];
        function Page({ value }: { value: boolean }) {
            useLayoutEffect(() => {
                seen.push(read());
            }, [value]);
            return element(value);
        }
        const { rerender } = render(<Page value={false} />);
        rerender(<Page value />);
        rerender(<Page value={false} />);
        expect(seen).toEqual([off, on, off]);
    });
});
