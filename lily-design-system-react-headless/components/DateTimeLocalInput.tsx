// DateTimeLocalInput component
//
// A headless native datetime-local input wrapping <input type="datetime-local">
// with accessible labelling via aria-label and a bindable value. The value follows
// the format YYYY-MM-DDThh:mm, and the browser provides the native date-time picker
// UI. Useful for scheduling interfaces, event creation forms, appointment booking,
// and any scenario where both date and time must be captured in a single field.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   min — string, default undefined. Minimum allowed datetime.
//   max — string, default undefined. Maximum allowed datetime.
//   required — boolean, default false. Whether the input is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <DateTimeLocalInput label="Event start" value={value} onChange={setValue} />
//
// Examples:
//
//   <DateTimeLocalInput label="Appointment" value={value} onChange={setValue} min="2024-01-01T08:00" max="2024-12-31T18:00" />
//
//   <DateTimeLocalInput label="Departure time" value={value} onChange={setValue} required disabled={isLocked} />
//
// Keyboard:
//   - Tab: Move focus to and from the datetime input (native browser behavior)
//   - Arrow keys: Navigate within the datetime picker fields (native browser behavior)
//   - Enter: Open or confirm the datetime picker (native browser behavior)
//
// Accessibility:
//   - aria-label provides an accessible name since there is no visible <label> element
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Renders a bare <input type="datetime-local"> with no wrapper element
//   - Uses controlled for two-way binding on the value prop
//
// References:
//   - MDN datetime-local input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local

import React from "react";
import { resolveLabel } from "./resolve-label";
import { useNameWarning } from "./name-warning";

export interface DateTimeLocalInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    /** Minimum datetime. */
    min?: string;
    /** Maximum datetime. */
    max?: string;
    /** Whether the input is required. */
    required?: boolean;
    /** Whether the input is disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function DateTimeLocalInput({
    className = "",
    label,
    value,
    min = undefined,
    max = undefined,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: DateTimeLocalInputProps) {
    const setField = useNameWarning<HTMLInputElement>("DateTimeLocalInput", label, restProps);
    return (
        <input
            className={`date-time-local-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            min={min}
            max={max}
            required={required}
            disabled={disabled}
            {...restProps}
            type="datetime-local"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
