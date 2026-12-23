import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, describe, expect, test, vi } from "vitest";

import DataFilterForm from "./DataFilterForm/DataFilterForm.svelte";
import Form from "./Form/Form.svelte";
import HiddenInput from "./HiddenInput/HiddenInput.svelte";
import Label from "./Label/Label.svelte";
import MultiSelect from "./MultiSelect/MultiSelect.svelte";
import PasswordInput from "./PasswordInput/PasswordInput.svelte";
import Select from "./Select/Select.svelte";

const options = createRawSnippet(() => ({
    render: () =>
        '<optgroup label="Options"><option value="a">Alpha</option><option value="b">Beta</option></optgroup>',
}));

function mountForm() {
    const form = document.createElement("form");
    document.body.append(form);
    return form;
}

afterEach(() => {
    document.body.replaceChildren();
});

describe.each([
    ["Form", Form],
    ["DataFilterForm", DataFilterForm],
] as const)("%s", (_, Subject) => {
    test("a capture listener can cancel submission without blocking the next attempt", () => {
        const onsubmit = vi.fn();
        const { container } = render(Subject, {
            props: {
                label: "  ",
                onsubmit,
                children: createRawSnippet(() => ({ render: () => "<button>Apply</button>" })),
            },
        });
        const form = container.querySelector("form")!;
        form.addEventListener("submit", (event) => event.preventDefault(), {
            capture: true,
            once: true,
        });
        form.requestSubmit();
        expect(onsubmit).not.toHaveBeenCalled();
        form.requestSubmit();
        expect(onsubmit).toHaveBeenCalledOnce();
        expect(onsubmit.mock.calls[0][0].defaultPrevented).toBe(true);
        expect(form.hasAttribute("aria-label")).toBe(false);
    });
});

test("an empty for allows a wrapping label to activate its checkbox", async () => {
    const { container, rerender } = render(Label, {
        props: {
            for: " ",
            children: createRawSnippet(() => ({
                render: () => '<input type="checkbox" id="copy">',
            })),
        },
    });
    const label = container.querySelector("label")!;
    const box = container.querySelector("input")!;
    label.click();
    expect(box.checked).toBe(true);
    await rerender({ for: "copy" });
    expect(label.control).toBe(box);
    await rerender({ for: "" });
    expect(label.control).toBe(box);
});

test("forwarded type attributes cannot expose hidden fields or unmask passwords", () => {
    const target = mountForm();
    render(HiddenInput, { target, props: { name: "edition", value: "v2", type: "text" } });
    render(PasswordInput, { target, props: { label: "Password", type: "text" } });
    expect(Array.from(target.querySelectorAll("input"), (input) => input.type)).toEqual([
        "hidden",
        "password",
    ]);
    expect(new FormData(target).get("edition")).toBe("v2");
});

test("a forwarded multiple flag cannot change a single choice to an array", () => {
    const target = mountForm();
    render(Select, {
        target,
        props: { name: "item", label: "Item", value: "b", multiple: true, children: options },
    });
    expect(target.querySelector("select")!.multiple).toBe(false);
    expect(new FormData(target).getAll("item")).toEqual(["b"]);
});

test("a forwarded multiple flag cannot drop selected values on submit or reset", () => {
    const target = mountForm();
    render(MultiSelect, {
        target,
        props: {
            name: "items",
            label: "Items",
            value: ["a", "b"],
            multiple: false,
            children: options,
        },
    });
    const select = target.querySelector("select")!;
    expect(select.multiple).toBe(true);
    expect(new FormData(target).getAll("items")).toEqual(["a", "b"]);
    select.options[0].selected = false;
    expect(new FormData(target).getAll("items")).toEqual(["b"]);
    target.reset();
    expect(new FormData(target).getAll("items")).toEqual(["a", "b"]);
});

const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const load = async (name: string) => (await modules[`./${name}/${name}.svelte`]()).default;

test.each([
    "CheckboxInput",
    "ColorRadioInput",
    "EmojiCharacterRadioInput",
    "FiveFaceRatingRadioInput",
    "FiveStarRatingRadioInput",
    "NetPromoterScoreRadioInput",
    "RadioInput",
    "RedAmberGreenRadioInput",
    "RedOrangeYellowGreenBlueRadioInput",
])("%s submits only checked choices even with a forwarded type", async (name) => {
    const Input = await load(name);
    const target = mountForm();
    const props = {
        name: "choice",
        type: "text",
        ...(name === "ColorRadioInput" ? { color: "blue" } : {}),
    };
    render(Input, { target, props: { ...props, label: "First", value: "a", checked: true } });
    render(Input, { target, props: { ...props, label: "Second", value: "b" } });
    expect(new FormData(target).getAll("choice")).toEqual(["a"]);
    target.querySelectorAll("input")[1].click();
    expect(new FormData(target).getAll("choice")).toEqual(
        name === "CheckboxInput" ? ["a", "b"] : ["b"],
    );
    target.reset();
    expect(new FormData(target).getAll("choice")).toEqual(["a"]);
});

test.each([
    "MeasurementInstanceInput",
    "MeasurementSystemInput",
    "MeasurementUnitInput",
    "IbanInput",
    "PostalCodeInput",
])(
    "%s preserves letters and leading zeroes when attributes include a numeric type",
    async (name) => {
        const Input = await load(name);
        const target = mountForm();
        render(Input, {
            target,
            props: { name: "setting", label: "Value", type: "number", value: "01-A" },
        });
        expect(target.querySelector("input")!.type).toBe("text");
        expect(new FormData(target).get("setting")).toBe("01-A");
    },
);
