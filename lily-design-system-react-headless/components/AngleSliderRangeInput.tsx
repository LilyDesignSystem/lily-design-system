// AngleSliderRangeInput component
//
// A headless slider for selecting an angle value (0–360 degrees). Built on
// the native <input type="range"> with full ARIA slider semantics. Useful
// for rotation controls, compass direction pickers, hue angle selectors,
// or any circular/angular value input.
//
// Props:
//   className — string, optional. CSS class name.
//   value           — number, default 0, bindable. Current angle in degrees.
//   min             — number, default 0. Minimum angle.
//   max             — number, default 360. Maximum angle.
//   step            — number, default 1. Step increment.
//   label           — string, required. Accessible label for the slider.
//   disabled        — boolean, default false. Whether the slider is disabled.
//   name            — string, optional. Form field name for submission.
//   id              — string, optional. Element ID.
//   valueTextSuffix — string, default "°". Suffix for aria-valuetext
//                     (e.g., "°" makes "90°" for screen readers).
//   ...restProps    — additional HTML attributes spread onto <input>.
//
// Syntax:
//   <AngleSliderRangeInput label="Rotation" value={angle} onChange={setAngle} />
//
// Examples:
//
//   <AngleSliderRangeInput label="Rotation" value={angle} onChange={setAngle} />
//
//
//   <AngleSliderRangeInput label="Direction" value={90} step={15} />
//
//
//   <AngleSliderRangeInput label="Hue" min={0} max={360}
//     valueTextSuffix=" degrees" value={hue} onChange={setHue} />
//
//
//   <AngleSliderRangeInput label="Locked angle" value={45} disabled />
//
// Keyboard:
//   - Arrow Right / Arrow Up: Increase value by step
//   - Arrow Left / Arrow Down: Decrease value by step
//   - Home: Set to min value
//   - End: Set to max value
//   (All provided by native <input type="range"> behavior.)
//
// Accessibility:
//   - Implicit slider role from <input type="range">
//   - aria-label provides accessible name
//   - aria-valuemin, aria-valuemax, aria-valuenow for range semantics
//   - aria-valuetext provides human-readable value (e.g., "90°")
//
// Internationalization:
//   - Label text comes through the label prop
//   - Value text suffix (e.g., "°" or " degrees") via valueTextSuffix prop
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Use native <input type="range">, not custom slider markup
//   - Pass value and onChange together to control the angle
//   - aria-valuetext is derived from value + valueTextSuffix
//
// References:
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

import { rangeLimits, steppedRangeValue } from "./range-value";
import { resolveLabel } from "./resolve-label";
import React, { useLayoutEffect, useRef, useState } from "react";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";

export interface AngleSliderRangeInputProps {
    className?: string;
    /** Current angle in degrees */
    value?: number;
    /** Initial value for a native control when value is omitted. */
    defaultValue?: number;
    /** Minimum angle */
    min?: number;
    /** Maximum angle */
    max?: number;
    /** Step increment */
    step?: number;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Whether the slider is disabled */
    disabled?: boolean;
    /** Form field name */
    name?: string;
    /** Element ID */
    id?: string;
    /** Suffix for the value text (default: "°") */
    valueTextSuffix?: string;
    /** Callback when value changes. */
    onChange?: (value: number) => void;
    [key: string]: unknown;
}

export default function AngleSliderRangeInput({
    className = "",
    value,
    defaultValue = 0,
    min: minimum = 0,
    max: maximum = 360,
    step = 1,
    label,
    disabled = false,
    name = undefined,
    id = undefined,
    valueTextSuffix = "°",
    onChange,
    ...restProps
}: AngleSliderRangeInputProps) {
    const { min, max } = rangeLimits(minimum, maximum, 360);
    const snap = (raw: number) => steppedRangeValue(raw, min, max, step);
    const input = useRef<HTMLInputElement>(null);
    const setField = useNameWarning<HTMLInputElement>(
        "AngleSliderRangeInput",
        label,
        restProps,
        input,
    );
    // Leave the native range in charge of its value. Mirror its position
    // for the spoken angle, including after an uncancelled form reset.
    const [angle, setAngle] = useState(defaultValue);
    function readAngle() {
        const node = input.current;
        if (!node || value !== undefined) return;
        const bounded = snap(node.valueAsNumber);
        if (bounded !== node.valueAsNumber) node.valueAsNumber = bounded;
        setAngle(node.valueAsNumber);
    }
    useFormReset(input, readAngle);
    useLayoutEffect(readAngle, [value, defaultValue, min, max, step]);
    const position = snap(value ?? angle);
    const valueText = `${position}${valueTextSuffix}`;

    return (
        <input
            className={`angle-slider-range-input ${className}`}
            min={min}
            max={max}
            step={step}
            value={value === undefined ? undefined : position}
            defaultValue={value === undefined ? snap(defaultValue) : undefined}
            onChange={(event) => {
                if (event.currentTarget.matches(":disabled")) return;
                const next = event.currentTarget.valueAsNumber;
                if (value === undefined) setAngle(next);
                onChange?.(next);
            }}
            disabled={disabled}
            name={name}
            id={id}
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={position}
            aria-valuetext={valueText}
            {...restProps}
            type="range"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
