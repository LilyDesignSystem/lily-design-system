// DateInput component
//
// A headless native date input wrapping <input type="date"> with accessible
// labelling via aria-label and a bindable value. The value is stored in ISO 8601
// YYYY-MM-DD format. It supports min and max constraints to restrict the allowable
// date range. Useful in forms where users need to enter a calendar date with the
// browser's built-in date picker.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   min — string, default undefined. Minimum allowed date in YYYY-MM-DD format.
//   max — string, default undefined. Maximum allowed date in YYYY-MM-DD format.
//   required — boolean, default false. Whether the input is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <DateInput label="Birth date" value={value} onChange={setValue} />
//
// Examples:
//
//   <DateInput label="Deadline" value={value} onChange={setValue} min="2024-01-01" max="2024-12-31" />
//
//   <DateInput label="Start date" value={value} onChange={setValue} required disabled={isLocked} />
//
// Keyboard:
//   - Tab: Move focus to and from the date input (native browser behavior)
//   - Arrow keys: Navigate within the date picker fields (native browser behavior)
//   - Enter: Open or confirm the date picker (native browser behavior)
//
// Accessibility:
//   - aria-label provides an accessible name since there is no visible <label> element
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Renders a bare <input type="date"> with no wrapper element
//   - Uses controlled for two-way binding on the value prop
//
// References:
//   - MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date

import React from "react";
import { resolveLabel } from "./resolve-label";
import { useNameWarning } from "./name-warning";

export interface DateInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    /** Minimum date. */
    min?: string;
    /** Maximum date. */
    max?: string;
    /** Whether the input is required. */
    required?: boolean;
    /** Whether the input is disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function DateInput({
    className = "",
    label,
    value,
    min = undefined,
    max = undefined,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: DateInputProps) {
    const setField = useNameWarning<HTMLInputElement>("DateInput", label, restProps);
    return (
        <input
            className={`date-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            min={min}
            max={max}
            required={required}
            disabled={disabled}
            {...restProps}
            type="date"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
