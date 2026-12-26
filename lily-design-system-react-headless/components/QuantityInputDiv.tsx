// QuantityInputDiv: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). A
// group with a labelled number input and, for more than one unit, a labelled unit <select>; one unit is text linked by
// aria-describedby. Nothing is converted. Props: QuantityInputDiv.md.
import React, { useId, useRef } from "react";
import { useFollowedProp } from "./followed-prop";
import { acceptQuantityEdit } from "./quantity-edit";
import { useFormReset } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

export interface QuantityUnit {
    value: string;
    label: string;
    min?: number;
    max?: number;
    step?: number | "any";
}

export interface QuantityInputDivProps {
    className?: string;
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

export default function QuantityInputDiv({
    className = "",
    label,
    magnitudeLabel,
    unitLabel,
    units = [],
    magnitude: magnitudeProp,
    unit: unitProp,
    onMagnitudeChange,
    onUnitChange,
    name,
    form,
    required = false,
    disabled = false,
    id,
    ...restProps
}: QuantityInputDivProps) {
    warnMissingName(
        "QuantityInputDiv",
        label,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    warnMissingProp(
        "QuantityInputDiv",
        "magnitudeLabel",
        magnitudeLabel,
        "the number needs a label.",
    );
    if (units.length > 1)
        warnMissingProp(
            "QuantityInputDiv",
            "unitLabel",
            unitLabel,
            "the unit choice needs a label.",
        );
    const generated = `quantity-input-div-${useId()}`;
    const baseId = id ?? generated;
    const [magnitude, setMagnitude] = useFollowedProp(magnitudeProp, magnitudeProp ?? "");
    const [unit, setUnit] = useFollowedProp(unitProp, unitProp ?? units[0]?.value ?? "");
    const chosen = units.find((u) => u.value === unit) ?? units[0];
    // Once a unit disappears, keep the replacement even if the old option returns.
    const available = chosen?.value ?? "";
    if (unit !== available) setUnit((current) => (current === unit ? available : current));

    const number = useRef<HTMLInputElement>(null);
    const select = useRef<HTMLSelectElement>(null);
    const initial = useRef({ magnitude, unit: available });
    // An edit just after reset supersedes only its own part of the quantity.
    const takeMagnitudeReset = useFormReset(number, () => {
        setMagnitude(initial.current.magnitude);
        if (number.current) number.current.value = initial.current.magnitude;
    });
    const takeUnitReset = useFormReset(number, () => {
        const restored = units.find((option) => option.value === initial.current.unit) ?? units[0];
        setUnit(restored?.value ?? "");
        // Native reset can move the select to the first option even when state is unchanged.
        if (select.current) select.current.value = restored?.value ?? "";
    });

    return (
        <div
            className={`quantity-input-div ${className}`}
            role="group"
            aria-label={label || undefined}
            {...restProps}
        >
            <label htmlFor={`${baseId}-magnitude`}>{magnitudeLabel}</label>
            <input
                ref={number}
                form={form}
                className="quantity-input-div-magnitude"
                id={`${baseId}-magnitude`}
                name={name ? `${name}-magnitude` : undefined}
                type="number"
                inputMode="decimal"
                min={chosen?.min}
                max={chosen?.max}
                step={chosen?.step}
                value={magnitude}
                onChange={(event) => {
                    if (!acceptQuantityEdit(event.currentTarget, magnitude)) return;
                    takeMagnitudeReset();
                    setMagnitude(event.target.value);
                    onMagnitudeChange?.(event.target.value);
                }}
                aria-describedby={units.length === 1 ? `${baseId}-unit` : undefined}
                required={required}
                disabled={disabled}
            />
            {units.length > 1 ? (
                <>
                    <label htmlFor={`${baseId}-unit`}>{unitLabel}</label>
                    <select
                        ref={select}
                        form={form}
                        className="quantity-input-div-unit"
                        id={`${baseId}-unit`}
                        name={name ? `${name}-unit` : undefined}
                        value={chosen?.value}
                        onChange={(event) => {
                            if (!acceptQuantityEdit(event.currentTarget, available)) return;
                            takeUnitReset();
                            setUnit(event.target.value);
                            onUnitChange?.(event.target.value);
                        }}
                        required={required}
                        disabled={disabled}
                    >
                        {units.map((option) => (
                            <option
                                key={option.value}
                                value={option.value}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                </>
            ) : units.length === 1 ? (
                <>
                    <span
                        className="quantity-input-div-unit"
                        id={`${baseId}-unit`}
                    >
                        {units[0].label}
                    </span>
                    {name ? (
                        <input
                            type="hidden"
                            form={form}
                            name={`${name}-unit`}
                            value={units[0].value}
                            disabled={disabled}
                        />
                    ) : null}
                </>
            ) : null}
        </div>
    );
}
