// QuantityInputDiv: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). A
// group with a labelled number input and, for more than one unit, a labelled unit <select>; one unit is text linked by
// aria-describedby. Nothing is converted. Props: QuantityInputDiv.md.
import { omit, createEffect, createSignal, createUniqueId, untrack, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { acceptQuantityEdit } from "./quantity-edit";
import { useFormReset } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { liveValue } from "./live-value";

export interface QuantityUnit {
    value: string;
    label: string;
    min?: number;
    max?: number;
    step?: number | "any";
}

export interface QuantityInputDivProps {
    class?: string;
    /** The group's name. */
    label?: string;
    /** The number input's label. */
    magnitudeLabel: string;
    /** The unit select's label; required when there is more than one unit. */
    unitLabel?: string;
    /** The units offered, each with its own limits; the first is the default. */
    units: QuantityUnit[];
    /** The number as typed. */
    magnitude?: string;
    /** The unit chosen. */
    unit?: string;
    onMagnitudeChange?: (magnitude: string) => void;
    onUnitChange?: (unit: string) => void;
    name?: string;
    form?: string;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    [key: string]: unknown;
}

export default function QuantityInputDiv(props: QuantityInputDivProps) {
    const p = withDefaults(
        {
            class: "" as const,
            units: [] as NonNullable<QuantityInputDivProps["units"]>,
            required: false,
            disabled: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "magnitudeLabel",
        "unitLabel",
        "units",
        "magnitude",
        "unit",
        "onMagnitudeChange",
        "onUnitChange",
        "name",
        "form",
        "required",
        "disabled",
        "id",
    );
    warnMissingName("QuantityInputDiv", p.label, p["aria-label"], p["aria-labelledby"]);
    warnMissingProp(
        "QuantityInputDiv",
        "magnitudeLabel",
        p.magnitudeLabel,
        "the number needs a label.",
    );
    if (p.units.length > 1)
        warnMissingProp(
            "QuantityInputDiv",
            "unitLabel",
            p.unitLabel,
            "the unit choice needs a label.",
        );
    const generated = `quantity-input-div-${createUniqueId()}`;
    const baseId = () => p.id ?? generated;
    const [magnitude, setMagnitude] = createSignal(untrack(() => p.magnitude ?? ""));
    const available = (value: string | undefined) =>
        p.units.find((option) => option.value === value)?.value ?? p.units[0]?.value ?? "";
    const [unit, setUnit] = createSignal<string>((previous) =>
        available(previous ?? untrack(() => p.unit)),
    );
    // A memo, because an effect runs again whenever any prop is replaced, even to the value it already had, and that
    // would put the old value over what the person just typed or chose.
    createEffect(
        createMemo(() => p.magnitude),
        () =>
            untrack(() => {
                if (p.magnitude !== undefined) setMagnitude(p.magnitude);
            }),
    );
    createEffect(
        createMemo(() => p.unit),
        () =>
            untrack(() => {
                if (p.unit !== undefined) setUnit(available(p.unit));
            }),
    );
    const chosen = () => p.units.find((u) => u.value === unit()) ?? p.units[0];

    // A form reset puts the native controls back; put the state back with them.
    let number: HTMLInputElement | undefined;
    const live = liveValue(magnitude);
    const initial = untrack(() => ({ magnitude: magnitude(), unit: unit() }));
    // Keep the two resets independent if just one part is edited before the timer.
    const takeMagnitudeReset = useFormReset(
        () => number,
        () => {
            setMagnitude(initial.magnitude);
            if (number) number.value = initial.magnitude;
        },
        () => p.form,
    );
    const takeUnitReset = useFormReset(
        () => number,
        () => {
            setUnit(available(initial.unit));
        },
        () => p.form,
    );
    return (
        <div
            class={`quantity-input-div ${p.class}`}
            role="group"
            aria-label={p.label || undefined}
            {...restProps}
        >
            <label for={`${baseId()}-magnitude`}>{p.magnitudeLabel}</label>
            <input
                ref={(el) => {
                    live(el);
                    number = el;
                }}
                form={p.form}
                class="quantity-input-div-magnitude"
                id={`${baseId()}-magnitude`}
                name={p.name ? `${p.name}-magnitude` : undefined}
                type="number"
                inputmode="decimal"
                min={chosen()?.min}
                max={chosen()?.max}
                step={chosen()?.step}
                defaultValue={magnitude()}
                onInput={(event) => {
                    if (!acceptQuantityEdit(event.currentTarget, magnitude())) return;
                    takeMagnitudeReset();
                    setMagnitude(event.target.value);
                    p.onMagnitudeChange?.(event.target.value);
                }}
                aria-describedby={p.units.length === 1 ? `${baseId()}-unit` : undefined}
                required={p.required}
                disabled={p.disabled}
            />
            {p.units.length > 1 ? (
                <>
                    <label for={`${baseId()}-unit`}>{p.unitLabel}</label>
                    <select
                        form={p.form}
                        class="quantity-input-div-unit"
                        id={`${baseId()}-unit`}
                        name={p.name ? `${p.name}-unit` : undefined}
                        value={chosen()?.value}
                        onChange={(event) => {
                            if (!acceptQuantityEdit(event.currentTarget, unit())) return;
                            takeUnitReset();
                            setUnit(event.target.value);
                            p.onUnitChange?.(event.target.value);
                        }}
                        required={p.required}
                        disabled={p.disabled}
                    >
                        {p.units.map((option) => (
                            <option
                                value={option.value}
                                defaultSelected={option.value === chosen()?.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                </>
            ) : p.units.length === 1 ? (
                <>
                    <span
                        class="quantity-input-div-unit"
                        id={`${baseId()}-unit`}
                    >
                        {p.units[0].label}
                    </span>
                    {p.name ? (
                        <input
                            type="hidden"
                            form={p.form}
                            name={`${p.name}-unit`}
                            value={p.units[0].value}
                            disabled={p.disabled}
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
}
