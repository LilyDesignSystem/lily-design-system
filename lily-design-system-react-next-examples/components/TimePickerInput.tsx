// TimePickerInput component
//
// A headless time picker that wraps a native <input type="time"> element,
// allowing users to select a specific time of day. Often used alongside date
// pickers in forms, scheduling tools, or booking systems. The native input
// handles 12-hour/24-hour format based on the browser locale. Supports
// two-way data binding and standard form validation attributes.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current time value in HH:MM format; bindable with value + onChange.
//   required — boolean, default false. Whether a value is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <TimePickerInput label="Appointment time" value={value} onChange={setValue} />
//
// Examples:
//
//   <TimePickerInput label="Departure time" value={value} onChange={setValue} required />
//
// Keyboard:
//   - Tab: move focus to/from the time input
//   - ArrowUp/ArrowDown: increment/decrement the focused time segment
//   - ArrowLeft/ArrowRight: move between time segments
//
// Accessibility:
//   - aria-label={label} provides an accessible name for the time input
//
// Internationalization:
//   - The label prop accepts any translated string
//   - Time format is locale-dependent via native browser behavior
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on value
//
// References:
//   - MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

import React from "react";
import { resolveLabel } from "./resolve-label";
import { useNameWarning } from "./name-warning";

export interface TimePickerInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    value?: string;
    /** Initial value for a native control when value is omitted. */
    defaultValue?: string;
    required?: boolean;
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function TimePickerInput({
    className = "",
    label,
    value,
    defaultValue,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: TimePickerInputProps) {
    const setField = useNameWarning<HTMLInputElement>("TimePickerInput", label, restProps);
    return (
        <input
            className={`time-picker-input ${className}`}
            value={value}
            defaultValue={value === undefined ? defaultValue : undefined}
            onChange={(e) => onChange?.(e.target.value)}
            required={required}
            disabled={disabled}
            {...restProps}
            type="time"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
