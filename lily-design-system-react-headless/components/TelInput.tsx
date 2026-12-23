// TelInput component
//
// A headless telephone input using the native HTML <input type="tel"> element.
// Provides accessible labeling via aria-label and browser autofill support via
// autocomplete="tel". Commonly used in contact forms, registration flows, and
// profile editors. Supports two-way data binding through a bindable value prop.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name for the input via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   required — boolean, default false. Whether the field is required for form submission.
//   disabled — boolean, default false. Whether the field is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <TelInput label="Phone number" value={value} onChange={setValue} />
//
// Examples:
//
//   <TelInput label="Mobile" value={value} onChange={setValue} required />
//
// Keyboard:
//   - Native <input type="tel"> keyboard behavior (Tab to focus, type to enter digits)
//
// Accessibility:
//   - aria-label provides the accessible name for the input
//   - autocomplete="tel" enables browser and password manager autofill
//   - required and disabled states are conveyed to assistive technology
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on value
//   - Consumer can add placeholder, pattern, maxlength via restProps
//
// References:
//   - HTML tel input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/tel

import { resolveLabel } from "./resolve-label";
import React from "react";

export interface TelInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    /** Whether the input is required */
    required?: boolean;
    /** Whether the input is disabled */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function TelInput({
    className = "",
    label,
    value,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: TelInputProps) {
    return (
        <input
            className={`tel-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            autoComplete="tel"
            required={required}
            disabled={disabled}
            {...restProps}
            type="tel"
            aria-label={resolveLabel(label, restProps["aria-label"])}
        />
    );
}
