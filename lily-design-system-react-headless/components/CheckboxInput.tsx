// CheckboxInput component
//
// A minimal headless wrapper around the native HTML <input type="checkbox">
// element. Unlike the Checkbox component which includes a wrapping <label>,
// CheckboxInput uses aria-label for accessibility, giving consumers full control
// over label placement and visual presentation. Ideal for custom layouts where
// the label position, custom indicators, or complex form integration requires
// consumer control.
//
// Props:
//   className — string, optional. CSS class name.
//   checked — boolean, default false, bindable. Whether the checkbox is checked.
//   label — string, required. Accessible name applied via aria-label.
//   disabled — boolean, default false. Whether the checkbox is disabled.
//   required — boolean, default false. Whether the checkbox is required for form submission.
//   name — string, optional. Form field name attribute.
//   id — string, optional. Element id attribute.
//   value — string, optional. Value attribute for form submission.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <CheckboxInput label="Accept terms" checked={checked} onChange={setChecked} />
//
// Examples:
//
//   <CheckboxInput label="Subscribe to newsletter" checked={subscribed} onChange={setSubscribed} disabled={!hasEmail} />
//
//
//   <CheckboxInput label="Required field" checked={checked} onChange={setChecked} required name="agree" value="yes" />
//
// Keyboard:
//   - Space: Toggle the checkbox checked state (native browser behavior)
//   - Tab: Move focus to and from the checkbox (native browser behavior)
//
// Accessibility:
//   - aria-label provides an accessible name since there is no visible <label> element
//   - Implicit checkbox role from <input type="checkbox">
//
// Internationalization:
//   - Label text comes through the label prop; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses aria-label instead of <label> — consumer provides their own visible label
//   - Uses controlled for two-way checked state binding
//
// References:
//   - MDN checkbox input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
//   - WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/

import React, { useEffect, useRef, useState } from "react";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface CheckboxInputProps {
    className?: string;
    checked?: boolean;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label; tasks.md P85-T6). */
    label?: string;
    disabled?: boolean;
    required?: boolean;
    name?: string;
    id?: string;
    value?: string;
    /** Callback when checked changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function CheckboxInput({
    className = "",
    checked = false,
    label,
    disabled = false,
    required = false,
    name = undefined,
    id = undefined,
    value = undefined,
    onChange,
    ...restProps
}: CheckboxInputProps) {
    const [internalChecked, setInternalChecked] = useState(checked);
    const inputRef = useRef<HTMLInputElement>(null);
    // After mount, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T6).
    useEffect(() => {
        warnMissingName(
            "CheckboxInput",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
            inputRef.current?.labels?.length,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const initialChecked = useRef(checked);

    // Form reset: restore the initial state and tell the consumer.
    useFormReset(inputRef, () => {
        setInternalChecked(initialChecked.current);
        onChange?.(initialChecked.current);
    });

    useEffect(() => {
        setInternalChecked(checked);
    }, [checked]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newChecked = e.target.checked;
        setInternalChecked(newChecked);
        if (onChange) {
            onChange(newChecked);
        }
    };

    return (
        <input
            ref={inputRef}
            className={`checkbox-input ${className}`}
            type="checkbox"
            checked={internalChecked}
            onChange={handleChange}
            aria-label={label || undefined}
            disabled={disabled}
            required={required}
            name={name}
            id={id}
            value={value}
            {...restProps}
        />
    );
}
