// A caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).

import { cleanup, fireEvent, render } from "@solidjs/testing-library";
import { Dynamic } from "@solidjs/web";
import { createSignal, flush, type Component } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";
import Autosuggest from "./Autosuggest";
import Cascader from "./Cascader";
import Combobox from "./Combobox";
import Editable from "./Editable";
import InputWithMask from "./InputWithMask";
import MentionsInput from "./MentionsInput";
import MultiSelectWithExtras from "./MultiSelectWithExtras";
import PasswordInputOrTextInputDiv from "./PasswordInputOrTextInputDiv";
import SelectWithExtras from "./SelectWithExtras";
import TextAreaInputWithCharacterCounter from "./TextAreaInputWithCharacterCounter";
import TreeSelect from "./TreeSelect";

afterEach(cleanup);

const extra = { mask: "99", showLabel: "Show", hideLabel: "Hide" };
const cases: [string, unknown, Record<string, unknown>][] = [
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

const mount = (Subject: unknown, props: Record<string, unknown>) => {
    const { container } = render(() => (
        <Dynamic
            component={Subject as Component<Record<string, unknown>>}
            {...props}
        />
    ));
    const root = container.firstElementChild!;
    const control = root.querySelector<HTMLElement>("input, textarea, select, button")!;
    return { root, control };
};
const ids = (el: Element) => (el.getAttribute("aria-describedby") ?? "").split(" ");

describe("a caller's field attributes reach the control", () => {
    test.each(cases)("%s: description, invalid state and error message", (name, Subject, props) => {
        const { root, control } = mount(Subject, {
            label: "Field",
            ...props,
            "aria-describedby": "hint",
            "aria-invalid": "true",
            "aria-errormessage": "err",
            "data-own": "kept",
        });
        expect(ids(control)).toContain("hint");
        // Editable shows a button until it is edited: the description is read there, the error state on the input.
        if (name !== "Editable") {
            expect(control.getAttribute("aria-invalid")).toBe("true");
            expect(control.getAttribute("aria-errormessage")).toBe("err");
        }
        for (const attribute of [
            "aria-describedby",
            "aria-invalid",
            "aria-errormessage",
            "aria-label",
        ])
            expect(root.hasAttribute(attribute)).toBe(false);
        expect(root.getAttribute("data-own")).toBe("kept");
    });

    test.each(cases)(
        "%s: a name given as aria-label names the control",
        (_name, Subject, props) => {
            const { root, control } = mount(Subject, { ...props, "aria-label": "Given" });
            expect(control.getAttribute("aria-label")).toContain("Given");
            expect(root.hasAttribute("aria-label")).toBe(false);
        },
    );

    test("an error that appears later reaches the control", () => {
        const [invalid, setInvalid] = createSignal<"true" | undefined>(undefined);
        const [hint, setHint] = createSignal<string | undefined>(undefined);
        const { container } = render(() => (
            <SelectWithExtras
                label="Field"
                aria-invalid={invalid()}
                aria-describedby={hint()}
            >
                <option>One</option>
            </SelectWithExtras>
        ));
        const select = container.querySelector("select")!;
        expect(select.hasAttribute("aria-invalid")).toBe(false);
        setInvalid("true");
        setHint("problem");
        flush();
        expect(select.getAttribute("aria-invalid")).toBe("true");
        expect(select.getAttribute("aria-describedby")).toBe("problem");
        expect(container.firstElementChild!.hasAttribute("aria-invalid")).toBe(false);
    });

    test("a boolean invalid is written as true, not as an empty attribute", () => {
        const { control } = mount(Combobox, { label: "Field", invalid: true });
        expect(control.getAttribute("aria-invalid")).toBe("true");
    });

    test("a wrapper given a role keeps its own attributes", () => {
        const { root, control } = mount(Combobox, {
            label: "Field",
            role: "group",
            "aria-label": "Group",
            "aria-describedby": "hint",
        });
        expect(root.getAttribute("aria-label")).toBe("Group");
        expect(root.getAttribute("aria-describedby")).toBe("hint");
        expect(control.getAttribute("aria-label")).toBe("Field");
    });

    test("Editable names and describes its button, then hands the error state to the input", () => {
        const { control } = mount(Editable, {
            value: "Ada",
            "aria-labelledby": "heading",
            "aria-invalid": "true",
            "aria-describedby": "hint",
        });
        expect(control.getAttribute("aria-labelledby")).toBe(`${control.id} heading`);
        expect(ids(control)).toEqual(["hint"]);
        fireEvent.click(control);
        flush();
        const input = document.querySelector("input")!;
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(ids(input)).toEqual(["hint"]);
    });

    test("the forwarded attributes do not replace the typing handlers", () => {
        const typed = [vi.fn(), vi.fn(), vi.fn()];
        const password = mount(PasswordInputOrTextInputDiv, {
            label: "Field",
            ...extra,
            onChange: typed[0],
        });
        fireEvent.input(password.control, { target: { value: "ab" } });
        const { container } = render(() => (
            <SelectWithExtras
                label="Field"
                onChange={typed[1]}
            >
                <option value="a">A</option>
                <option value="b">B</option>
            </SelectWithExtras>
        ));
        fireEvent.change(container.querySelector("select")!, { target: { value: "b" } });
        const area = mount(TextAreaInputWithCharacterCounter, {
            label: "Field",
            maxLength: 5,
            onChange: typed[2],
        });
        fireEvent.input(area.control, { target: { value: "ab" } });
        expect(typed.map((callback) => callback.mock.calls[0]?.[0])).toEqual(["ab", "b", "ab"]);
    });
});
