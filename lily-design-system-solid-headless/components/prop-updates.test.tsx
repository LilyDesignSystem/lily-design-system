// Replacing one prop must not undo what a person did, or leave other props stale (tasks.md P96-T58).
//
// Solid 2 writes `value`, `checked` and `open` back on an element with spread attributes, and runs an effect's callback
// again whenever its compute runs, so both need the components to say what really changed.
import { render, cleanup, fireEvent } from "./test-utils";
import { createSignal, flush, type Component } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";
import TextInput from "./TextInput";
import NumberInput from "./NumberInput";
import Details from "./Details";
import CheckboxInput from "./CheckboxInput";
import DateField from "./DateField";
import QuantityInputDiv from "./QuantityInputDiv";
import CurrencyInput from "./CurrencyInput";
import Dial from "./Dial";
import MultiSelect from "./MultiSelect";
import NumericRatingScalePicker from "./NumericRatingScalePicker";
import PinInputDiv from "./PinInputDiv";
import Popover from "./Popover";
import MedicationView from "./MedicationView";
import Tag from "./Tag";
import ColorInput from "./ColorInput";
import DateRange from "./DateRange";
import DateTimeNowInput from "./DateTimeNowInput";
import Command from "./Command";
import DateInput from "./DateInput";
import DateTimeLocalInput from "./DateTimeLocalInput";
import IbanInput from "./IbanInput";
import Input from "./Input";
import MeasurementInstanceInput from "./MeasurementInstanceInput";
import MeasurementSystemInput from "./MeasurementSystemInput";
import MeasurementUnitInput from "./MeasurementUnitInput";
import MonthInput from "./MonthInput";
import PostalCodeInput from "./PostalCodeInput";
import TelInput from "./TelInput";
import TimeInput from "./TimeInput";
import TimePickerInput from "./TimePickerInput";
import UrlInput from "./UrlInput";
import WeekInput from "./WeekInput";

const tick = () => new Promise((resolve) => setTimeout(resolve));

/** Renders `C` with props that can all be replaced at once, as a spread object or a store does. */
async function mount(C: Component<any>, initial: object, children?: () => any) {
    const [props, setProps] = createSignal<object>(initial);
    const view = render(() => <C {...props()}>{children?.()}</C>);
    await tick();
    return {
        view,
        async update(next: object) {
            setProps(() => ({ ...initial, ...next }));
            flush();
            await tick();
        },
    };
}

const first = <T extends Element>(root: Element, selector: string) =>
    root.querySelector(selector) as unknown as T;

afterEach(cleanup);

describe("typed or chosen, then another prop changes", () => {
    test.each([
        ["TextInput", TextInput, { label: "l" }],
        ["NumberInput", NumberInput, { label: "l" }],
        ["CurrencyInput", CurrencyInput, { label: "l", value: 1 }],
        [
            "QuantityInputDiv",
            QuantityInputDiv,
            { label: "l", magnitude: 1, units: [{ value: "g", label: "g" }] },
        ],
        ["DateField", DateField, { label: "l", dayLabel: "d", monthLabel: "m", yearLabel: "y" }],
    ] as const)("%s keeps the text", async (_, C, props) => {
        const { view, update } = await mount(C as Component<any>, props);
        const input = first<HTMLInputElement>(view.container, "input");
        fireEvent.input(input, { target: { value: "5" } });
        await tick();
        await update({ class: "changed" });
        expect(first<HTMLInputElement>(view.container, "input")).toBe(input);
        expect(input.value).toBe("5");
    });

    test("a Dial keeps its position", async () => {
        const { view, update } = await mount(Dial, { label: "l", value: 1 });
        const dial = view.container.querySelector('[role="slider"]')!;
        fireEvent.keyDown(dial, { key: "End" });
        await update({ class: "changed" });
        expect(dial.getAttribute("aria-valuenow")).toBe("100");
    });

    test("only the class of a TextInput changes, as an error style does", async () => {
        const [style, setStyle] = createSignal("");
        const view = render(() => (
            <TextInput
                label="l"
                class={style()}
            />
        ));
        const input = view.container.querySelector("input")!;
        fireEvent.input(input, { target: { value: "5" } });
        setStyle("invalid");
        flush();
        await tick();
        expect(input.value).toBe("5");
    });

    test("a Details stays open when another field of the same object changes", async () => {
        const [state, setState] = createSignal({ open: false, count: 1 });
        const view = render(() => (
            <Details
                summary="s"
                open={state().open}
            >
                x
            </Details>
        ));
        const details = view.container.querySelector("details")!;
        fireEvent.click(details.querySelector("summary")!);
        await tick();
        flush();
        setState({ open: false, count: 2 });
        flush();
        await tick();
        expect(details.open).toBe(true);
    });

    test("a CheckboxInput stays ticked", async () => {
        const { view, update } = await mount(CheckboxInput, { label: "l" });
        const box = first<HTMLInputElement>(view.container, "input");
        fireEvent.click(box);
        await update({ class: "changed" });
        expect(box.checked).toBe(true);
    });

    test("a MultiSelect keeps the choices", async () => {
        const value = ["a"];
        const { view, update } = await mount(MultiSelect, { label: "l", value }, () => [
            <option value="a">a</option>,
            <option value="b">b</option>,
        ]);
        const select = view.container.querySelector("select")!;
        select.options[1]!.selected = true;
        fireEvent.change(select);
        await update({ class: "changed" });
        expect(Array.from(select.selectedOptions, (option) => option.value)).toEqual(["a", "b"]);
    });

    test.each([
        ["NumericRatingScalePicker", NumericRatingScalePicker, { label: "l", min: 0, max: 3 }],
        ["PinInputDiv", PinInputDiv, { label: "l", length: 4 }],
    ] as const)("%s keeps its inputs and the focus", async (_, C, props) => {
        const { view, update } = await mount(C as Component<any>, props);
        const input = first<HTMLInputElement>(view.container, "input");
        input.focus();
        await update({ class: "changed" });
        expect(document.activeElement).toBe(input);
    });

    test("an open Popover is not closed", async () => {
        const hide = vi.fn();
        const proto = HTMLElement.prototype as unknown as Record<string, unknown>;
        proto["showPopover"] = vi.fn();
        proto["hidePopover"] = hide;
        try {
            const { update } = await mount(Popover as Component<any>, { label: "l" });
            hide.mockClear();
            await update({ class: "changed" });
            expect(hide).not.toHaveBeenCalled();
        } finally {
            delete proto["showPopover"];
            delete proto["hidePopover"];
        }
    });
});

describe("a changed prop is shown", () => {
    test("a value given again replaces what was typed", async () => {
        const { view, update } = await mount(CurrencyInput as Component<any>, {
            label: "l",
            value: 1,
        });
        await update({ value: 2 });
        expect(view.container.querySelector("input")!.value).toBe("2");
    });

    test.each(["strength", "form", "route", "frequency", "dosageText"])(
        "MedicationView %s",
        async (prop) => {
            const { view, update } = await mount(MedicationView, { name: "Morphine" });
            await update({ [prop]: "first" });
            await update({ [prop]: "second" });
            expect(view.container.textContent).toContain("second");
            expect(view.container.textContent).not.toContain("first");
        },
    );

    test("Tag becomes a live region and stops being one", async () => {
        const { view, update } = await mount(Tag, { label: "Status" });
        await update({ live: true });
        expect(view.container.querySelector('[role="status"]')).not.toBeNull();
        await update({ live: false });
        expect(view.container.querySelector('[role="status"]')).toBeNull();
    });
});

describe("a given value is written, and a changed one follows", () => {
    test.each([
        ["ColorInput", ColorInput, "#112233", "#445566"],
        ["Command", Command, "ab", "cd"],
        ["DateInput", DateInput, "2026-01-02", "2027-03-04"],
        ["DateTimeLocalInput", DateTimeLocalInput, "2026-01-02T03:04", "2027-03-04T05:06"],
        ["IbanInput", IbanInput, "ab", "cd"],
        ["Input", Input, "ab", "cd"],
        ["MeasurementInstanceInput", MeasurementInstanceInput, "ab", "cd"],
        ["MeasurementSystemInput", MeasurementSystemInput, "ab", "cd"],
        ["MeasurementUnitInput", MeasurementUnitInput, "ab", "cd"],
        ["MonthInput", MonthInput, "2026-01", "2027-03"],
        ["PostalCodeInput", PostalCodeInput, "ab", "cd"],
        ["TelInput", TelInput, "ab", "cd"],
        ["TimeInput", TimeInput, "03:04", "05:06"],
        ["TimePickerInput", TimePickerInput, "03:04", "05:06"],
        ["UrlInput", UrlInput, "ab", "cd"],
        ["WeekInput", WeekInput, "2026-W01", "2027-W03"],
    ] as const)("%s", async (_, C, from, to) => {
        const { view, update } = await mount(C as Component<any>, { label: "l", value: from });
        const input = view.container.querySelector("input")!;
        expect(input.value).toBe(from);
        await update({ value: to });
        expect(input.value).toBe(to);
        const onChange = vi.fn();
        await update({ value: to, onChange });
        fireEvent.input(input, { target: { value: from } });
        expect(onChange).toHaveBeenCalledWith(from);
    });

    test.each([
        ["DateRange", DateRange, "start", "end"],
        ["DateTimeNowInput", DateTimeNowInput, "dateValue", "timeValue"],
    ] as const)("%s", async (name, C, first, second) => {
        const values =
            name === "DateRange" ? ["2026-01-02", "2027-03-04"] : ["2026-01-02", "03:04"];
        const { view } = await mount(C as Component<any>, {
            label: "l",
            [first]: values[0],
            [second]: values[1],
        });
        expect(Array.from(view.container.querySelectorAll("input"), (i) => i.value)).toEqual(
            values,
        );
    });
});
