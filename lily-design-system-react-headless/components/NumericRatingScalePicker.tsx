// NumericRatingScalePicker: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12). A fieldset
// named by its legend, one native radio per number, the consumer's anchor words linked to the end radios. Props:
// NumericRatingScalePicker.md.
import React, { useId, useRef, useState } from "react";
import { useFormReset } from "./form-reset";
import { ratingDescription, restoreRating } from "./rating-scale";
import { warnMissingName } from "./dev-warning";

export interface NumericRatingScalePickerProps {
    className?: string;
    /** The question, rendered as the legend. */
    label: string;
    min?: number;
    max?: number;
    /** The words for the lowest value. */
    minLabel?: string;
    /** The words for the highest value. */
    maxLabel?: string;
    /** Controlled value. */
    value?: string;
    /** Uncontrolled starting value. */
    defaultValue?: string;
    onChange?: (value: string) => void;
    name?: string;
    /** Form id for the group and every radio. */
    form?: string;
    required?: boolean;
    [key: string]: unknown;
}

export default function NumericRatingScalePicker({
    className = "",
    label,
    min = 0,
    max = 10,
    minLabel,
    maxLabel,
    value,
    defaultValue = "",
    onChange,
    name = "rating",
    form,
    required = false,
    ...restProps
}: NumericRatingScalePickerProps) {
    warnMissingName("NumericRatingScalePicker", label, restProps["aria-labelledby"]);
    const id = useId();
    const [inner, setInner] = useState(defaultValue);
    const current = value ?? inner;
    const initial = useRef(defaultValue);
    const root = useRef<HTMLFieldSetElement>(null);
    const takeReset = useFormReset(
        root,
        () => {
            setInner(initial.current);
            restoreRating(root.current, value ?? initial.current);
        },
        form,
    );
    const steps = Array.from({ length: Math.max(0, max - min + 1) }, (_, i) => min + i);
    return (
        <fieldset
            ref={root}
            form={form}
            className={`numeric-rating-scale-picker ${className}`}
            {...restProps}
        >
            <legend className="numeric-rating-scale-picker-legend">{label}</legend>
            {minLabel ? (
                <span
                    className="numeric-rating-scale-picker-min-label"
                    id={`${id}-min`}
                >
                    {minLabel}
                </span>
            ) : null}
            <span className="numeric-rating-scale-picker-options">
                {steps.map((step, i) => (
                    <label
                        key={step}
                        className="numeric-rating-scale-picker-option"
                    >
                        <input
                            type="radio"
                            name={name}
                            form={form}
                            value={String(step)}
                            checked={current === String(step)}
                            required={required && i === 0}
                            aria-describedby={ratingDescription(
                                id,
                                i === 0,
                                i === steps.length - 1,
                                minLabel,
                                maxLabel,
                            )}
                            onChange={() => {
                                takeReset();
                                setInner(String(step));
                                onChange?.(String(step));
                            }}
                        />{" "}
                        {step}
                    </label>
                ))}
            </span>
            {maxLabel ? (
                <span
                    className="numeric-rating-scale-picker-max-label"
                    id={`${id}-max`}
                >
                    {maxLabel}
                </span>
            ) : null}
        </fieldset>
    );
}
