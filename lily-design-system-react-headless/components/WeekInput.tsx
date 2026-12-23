// WeekInput component
//
// A headless week input using the native HTML <input type="week"> element.
// Renders a week picker control for selecting a specific week of the year,
// with values in ISO 8601 YYYY-Www format (e.g., "2024-W01"). Useful for
// scheduling applications, time tracking systems, reporting tools, and any
// scenario where data is organized by week rather than by specific date.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   required — boolean, default false. Whether the field is required.
//   disabled — boolean, default false. Whether the field is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <WeekInput label="Select week" value={value} onChange={setValue} />
//
// Examples:
//
//   <WeekInput label="Report week" value={selectedWeek} onChange={setSelectedWeek} required />
//
// Keyboard:
//   - ArrowUp/ArrowDown: adjust the focused segment (year or week number)
//   - ArrowLeft/ArrowRight: move between year and week segments
//   - Enter: confirm selection (native behavior, varies by browser)
//
// Accessibility:
//   - aria-label={label} provides the accessible name since no visible label is associated
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on value
//   - Browser support varies; some render native picker, others fall back to text input
//
// References:
//   - MDN input type="week": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/week

import React from "react";
import { resolveLabel } from "./resolve-label";
import { useNameWarning } from "./name-warning";

export interface WeekInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function WeekInput({
    className = "",
    label,
    value,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: WeekInputProps) {
    const setField = useNameWarning<HTMLInputElement>("WeekInput", label, restProps);
    return (
        <input
            className={`week-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            required={required}
            disabled={disabled}
            {...restProps}
            type="week"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
