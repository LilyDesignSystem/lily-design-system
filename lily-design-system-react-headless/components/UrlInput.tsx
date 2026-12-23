// UrlInput component
//
// A headless URL input using the native HTML <input type="url"> element, which
// provides built-in URL validation and may trigger URL-specific keyboard layouts
// on mobile devices. Commonly used in profile forms, link submission pages, and
// any context where users need to enter a valid web address. The browser's
// built-in validation ensures the entered value matches URL format.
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
//   <UrlInput label="Website URL" value={value} onChange={setValue} />
//
// Examples:
//
//   <UrlInput label="Portfolio link" value={portfolioUrl} onChange={setPortfolioUrl} required />
//
// Keyboard:
//   - None beyond native text input behavior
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
//   - Browser validates URL format including protocol on form submission
//
// References:
//   - MDN input type="url": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/url

import { resolveLabel } from "./resolve-label";
import React from "react";

export interface UrlInputProps {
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

export default function UrlInput({
    className = "",
    label,
    value,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: UrlInputProps) {
    return (
        <input
            className={`url-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            required={required}
            disabled={disabled}
            {...restProps}
            type="url"
            aria-label={resolveLabel(label, restProps["aria-label"])}
        />
    );
}
