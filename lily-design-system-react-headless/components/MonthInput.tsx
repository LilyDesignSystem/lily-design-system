// MonthInput component
//
// A headless month input that wraps a native <input type="month"> element with
// accessible labelling for selecting a month and year. It provides a bindable
// value in YYYY-MM format and supports required and disabled states. Useful for
// credit card expiration dates, report periods, billing cycles, or any date
// selection at month granularity.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   required — boolean, default false. Whether the input is required.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <MonthInput label="Start month" value={value} onChange={setValue} />
//
// Examples:
//
//   <MonthInput label="Start month" value={value} onChange={setValue} />
//
//
//   <MonthInput label="Expiration" value={value} onChange={setValue} required min="2024-01" max="2030-12" />
//
// Keyboard:
//   - Native browser month input keyboard behavior (varies by browser).
//
// Accessibility:
//   - aria-label={label} provides an accessible name describing the input purpose
//   - Supports required and disabled HTML states
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value format is always YYYY-MM per the HTML spec
//
// References:
//   - HTML month input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/month

import React from "react";
import { resolveLabel } from "./resolve-label";

export interface MonthInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    required?: boolean;
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function MonthInput({
    className = "",
    label,
    value,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: MonthInputProps) {
    return (
        <input
            className={`month-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            required={required}
            disabled={disabled}
            {...restProps}
            type="month"
            aria-label={resolveLabel(label, restProps["aria-label"])}
        />
    );
}
